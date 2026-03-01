import { query } from '../config/database';

export interface AttendanceDistribution {
  below75: number;
  between75and85: number;
  above85: number;
}

export interface FeeSummary {
  paid: number;
  pending: number;
}

export interface ReExamTrend {
  registrations: number;
}

export interface ResultPerformance {
  pass: number;
  fail: number;
  gradeDistribution: Record<string, number>;
}

export const analyticsRepository = {
  async getAttendanceDistribution(semesterId: number): Promise<AttendanceDistribution> {
    const rows = await query<{ below75: string; between75and85: string; above85: string }>(
      `WITH agg AS (
        SELECT a.student_id, a.subject_id,
          SUM(a.total_attended)::numeric / NULLIF(SUM(a.total_conducted), 0) * 100 AS pct
        FROM attendance a
        JOIN subjects s ON a.subject_id = s.subject_id
        WHERE s.semester_id = $1
        GROUP BY a.student_id, a.subject_id
        HAVING SUM(a.total_conducted) > 0
      )
      SELECT
        COALESCE(COUNT(*) FILTER (WHERE pct < 75), 0)::text AS "below75",
        COALESCE(COUNT(*) FILTER (WHERE pct >= 75 AND pct <= 85), 0)::text AS "between75and85",
        COALESCE(COUNT(*) FILTER (WHERE pct > 85), 0)::text AS "above85"
      FROM agg`,
      [semesterId]
    );
    const r = rows[0];
    return {
      below75: parseInt(r?.below75 ?? '0', 10),
      between75and85: parseInt(r?.between75and85 ?? '0', 10),
      above85: parseInt(r?.above85 ?? '0', 10),
    };
  },

  async getFeeSummary(semesterId: number): Promise<FeeSummary> {
    const rows = await query<{ paid: string; pending: string }>(
      `SELECT
        COALESCE(COUNT(*) FILTER (WHERE status = 'paid'), 0)::text AS paid,
        COALESCE(COUNT(*) FILTER (WHERE status IN ('pending', 'overdue')), 0)::text AS pending
      FROM student_fees
      WHERE semester_id = $1`,
      [semesterId]
    );
    const r = rows[0];
    return {
      paid: parseInt(r?.paid ?? '0', 10),
      pending: parseInt(r?.pending ?? '0', 10),
    };
  },

  async getReExamTrend(semesterId: number): Promise<ReExamTrend> {
    const rows = await query<{ registrations: string }>(
      `SELECT COUNT(*)::text AS registrations
       FROM re_exam_registrations
       WHERE semester_id = $1`,
      [semesterId]
    );
    return {
      registrations: parseInt(rows[0]?.registrations ?? '0', 10),
    };
  },

  async getResultPerformance(semesterId: number): Promise<ResultPerformance> {
    const gradeOrder = ['O', 'A+', 'A', 'B+', 'B', 'C', 'P', 'F'];
    const defaultDist: Record<string, number> = Object.fromEntries(gradeOrder.map((g) => [g, 0]));

    const rows = await query<{
      pass: string;
      fail: string;
      o: string;
      a_plus: string;
      a: string;
      b_plus: string;
      b: string;
      c: string;
      p: string;
      f: string;
    }>(
      `WITH result_agg AS (
        SELECT r.student_id, r.subject_id,
          MAX(CASE WHEN ec.component_name = 'term_end' THEN r.marks_obtained END) AS tee,
          MAX(CASE WHEN ec.component_name = 'ica' THEN r.marks_obtained END) AS ica
        FROM results r
        JOIN exam_components ec ON r.component_id = ec.component_id
        JOIN subjects s ON r.subject_id = s.subject_id
        WHERE s.semester_id = $1
        GROUP BY r.student_id, r.subject_id
      ),
      computed AS (
        SELECT student_id, subject_id,
          CASE
            WHEN COALESCE(ica, 0) < 20 THEN false
            WHEN COALESCE(tee, 0) < 40 THEN false
            ELSE true
          END AS is_pass,
          CASE
            WHEN COALESCE(ica, 0) < 20 THEN 'F'
            WHEN COALESCE(tee, 0) < 40 THEN 'F'
            ELSE CASE
              WHEN ROUND((COALESCE(tee,0)::numeric * 0.7 + (COALESCE(ica,0)::numeric / 50) * 100 * 0.3)::numeric, 2) >= 90 THEN 'O'
              WHEN ROUND((COALESCE(tee,0)::numeric * 0.7 + (COALESCE(ica,0)::numeric / 50) * 100 * 0.3)::numeric, 2) >= 80 THEN 'A+'
              WHEN ROUND((COALESCE(tee,0)::numeric * 0.7 + (COALESCE(ica,0)::numeric / 50) * 100 * 0.3)::numeric, 2) >= 70 THEN 'A'
              WHEN ROUND((COALESCE(tee,0)::numeric * 0.7 + (COALESCE(ica,0)::numeric / 50) * 100 * 0.3)::numeric, 2) >= 60 THEN 'B+'
              WHEN ROUND((COALESCE(tee,0)::numeric * 0.7 + (COALESCE(ica,0)::numeric / 50) * 100 * 0.3)::numeric, 2) >= 50 THEN 'B'
              WHEN ROUND((COALESCE(tee,0)::numeric * 0.7 + (COALESCE(ica,0)::numeric / 50) * 100 * 0.3)::numeric, 2) >= 45 THEN 'C'
              WHEN ROUND((COALESCE(tee,0)::numeric * 0.7 + (COALESCE(ica,0)::numeric / 50) * 100 * 0.3)::numeric, 2) >= 40 THEN 'P'
              ELSE 'F'
            END
          END AS grade
        FROM result_agg
        WHERE tee IS NOT NULL
      )
      SELECT
        COALESCE(COUNT(*) FILTER (WHERE is_pass), 0)::text AS pass,
        COALESCE(COUNT(*) FILTER (WHERE NOT is_pass), 0)::text AS fail,
        COALESCE(COUNT(*) FILTER (WHERE grade = 'O'), 0)::text AS o,
        COALESCE(COUNT(*) FILTER (WHERE grade = 'A+'), 0)::text AS "a_plus",
        COALESCE(COUNT(*) FILTER (WHERE grade = 'A'), 0)::text AS a,
        COALESCE(COUNT(*) FILTER (WHERE grade = 'B+'), 0)::text AS "b_plus",
        COALESCE(COUNT(*) FILTER (WHERE grade = 'B'), 0)::text AS b,
        COALESCE(COUNT(*) FILTER (WHERE grade = 'C'), 0)::text AS c,
        COALESCE(COUNT(*) FILTER (WHERE grade = 'P'), 0)::text AS p,
        COALESCE(COUNT(*) FILTER (WHERE grade = 'F'), 0)::text AS f
      FROM computed`,
      [semesterId]
    );
    const r = rows[0];
    if (!r) {
      return {
        pass: 0,
        fail: 0,
        gradeDistribution: defaultDist,
      };
    }
    return {
      pass: parseInt(r.pass ?? '0', 10),
      fail: parseInt(r.fail ?? '0', 10),
      gradeDistribution: {
        O: parseInt(r.o ?? '0', 10),
        'A+': parseInt(r.a_plus ?? '0', 10),
        A: parseInt(r.a ?? '0', 10),
        'B+': parseInt(r.b_plus ?? '0', 10),
        B: parseInt(r.b ?? '0', 10),
        C: parseInt(r.c ?? '0', 10),
        P: parseInt(r.p ?? '0', 10),
        F: parseInt(r.f ?? '0', 10),
      },
    };
  },

  // CSV export raw data
  async getAttendanceExportRows(semesterId?: number): Promise<Record<string, unknown>[]> {
    let sql = `
      SELECT ad.student_id, s.name AS student_name, ad.subject_name, ad.semester_id,
             ad.total_conducted, ad.total_attended, ad.total_missed,
             ad.attendance_percentage::text, ad.status_color
      FROM attendance_dashboard ad
      JOIN students s ON ad.student_id = s.student_id
    `;
    const params: unknown[] = [];
    if (semesterId) {
      sql += ` WHERE ad.semester_id = $1`;
      params.push(semesterId);
    }
    sql += ` ORDER BY ad.semester_id, ad.student_id, ad.subject_name`;
    const rows = await query<Record<string, unknown>>(sql, params);
    return rows;
  },

  async getFeesExportRows(semesterId?: number): Promise<Record<string, unknown>[]> {
    let sql = `
      SELECT sf.student_id, st.name AS student_name, ft.fee_name, sf.semester_id,
             s.semester_number, ay.year_label, sf.due_date, sf.amount, sf.status
      FROM student_fees sf
      JOIN students st ON sf.student_id = st.student_id
      JOIN fee_types ft ON sf.fee_type_id = ft.fee_type_id
      JOIN semesters s ON sf.semester_id = s.semester_id
      JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
    `;
    const params: unknown[] = [];
    if (semesterId) {
      sql += ` WHERE sf.semester_id = $1`;
      params.push(semesterId);
    }
    sql += ` ORDER BY sf.semester_id, sf.student_id, ft.fee_name`;
    const rows = await query<Record<string, unknown>>(sql, params);
    return rows;
  },

  async getResultsExportRows(semesterId?: number): Promise<Record<string, unknown>[]> {
    let sql = `
      WITH result_agg AS (
        SELECT r.student_id, r.subject_id, sub.semester_id, sub.subject_name, sub.subject_code,
          MAX(CASE WHEN ec.component_name = 'term_end' THEN r.marks_obtained END) AS tee,
          MAX(CASE WHEN ec.component_name = 'ica' THEN r.marks_obtained END) AS ica
        FROM results r
        JOIN exam_components ec ON r.component_id = ec.component_id
        JOIN subjects sub ON r.subject_id = sub.subject_id
    `;
    const params: unknown[] = [];
    if (semesterId) {
      sql += ` WHERE sub.semester_id = $1`;
      params.push(semesterId);
    }
    sql += `
        GROUP BY r.student_id, r.subject_id, sub.semester_id, sub.subject_name, sub.subject_code
      )
      SELECT ra.student_id, st.name AS student_name, ra.subject_code, ra.subject_name, ra.semester_id,
             ra.tee::text AS term_end, ra.ica::text AS ica,
             ROUND((COALESCE(ra.tee,0)::numeric * 0.7 + (COALESCE(ra.ica,0)::numeric / 50) * 100 * 0.3), 2)::text AS final_marks,
             CASE
               WHEN COALESCE(ra.ica, 0) < 20 THEN 'F'
               WHEN COALESCE(ra.tee, 0) < 40 THEN 'F'
               ELSE CASE
                 WHEN ROUND((COALESCE(ra.tee,0)::numeric * 0.7 + (COALESCE(ra.ica,0)::numeric / 50) * 100 * 0.3)::numeric, 2) >= 90 THEN 'O'
                 WHEN ROUND((COALESCE(ra.tee,0)::numeric * 0.7 + (COALESCE(ra.ica,0)::numeric / 50) * 100 * 0.3)::numeric, 2) >= 80 THEN 'A+'
                 WHEN ROUND((COALESCE(ra.tee,0)::numeric * 0.7 + (COALESCE(ra.ica,0)::numeric / 50) * 100 * 0.3)::numeric, 2) >= 70 THEN 'A'
                 WHEN ROUND((COALESCE(ra.tee,0)::numeric * 0.7 + (COALESCE(ra.ica,0)::numeric / 50) * 100 * 0.3)::numeric, 2) >= 60 THEN 'B+'
                 WHEN ROUND((COALESCE(ra.tee,0)::numeric * 0.7 + (COALESCE(ra.ica,0)::numeric / 50) * 100 * 0.3)::numeric, 2) >= 50 THEN 'B'
                 WHEN ROUND((COALESCE(ra.tee,0)::numeric * 0.7 + (COALESCE(ra.ica,0)::numeric / 50) * 100 * 0.3)::numeric, 2) >= 45 THEN 'C'
                 WHEN ROUND((COALESCE(ra.tee,0)::numeric * 0.7 + (COALESCE(ra.ica,0)::numeric / 50) * 100 * 0.3)::numeric, 2) >= 40 THEN 'P'
                 ELSE 'F'
               END
             END AS grade,
             CASE WHEN COALESCE(ra.ica, 0) < 20 OR COALESCE(ra.tee, 0) < 40 THEN 'FAIL' ELSE 'PASS' END AS status
      FROM result_agg ra
      JOIN students st ON ra.student_id = st.student_id
      WHERE ra.tee IS NOT NULL
      ORDER BY ra.semester_id, ra.student_id, ra.subject_code`;
    const rows = await query<Record<string, unknown>>(sql, params);
    return rows;
  },

  async getReExamExportRows(semesterId?: number): Promise<Record<string, unknown>[]> {
    let sql = `
      SELECT rer.registration_id, rer.student_id, st.name AS student_name,
             sub.subject_code, sub.subject_name, rer.semester_id,
             s.semester_number, ay.year_label, rer.status, rer.registered_at
      FROM re_exam_registrations rer
      JOIN students st ON rer.student_id = st.student_id
      JOIN subjects sub ON rer.subject_id = sub.subject_id
      JOIN semesters s ON rer.semester_id = s.semester_id
      JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
    `;
    const params: unknown[] = [];
    if (semesterId) {
      sql += ` WHERE rer.semester_id = $1`;
      params.push(semesterId);
    }
    sql += ` ORDER BY rer.semester_id, rer.student_id, sub.subject_code`;
    const rows = await query<Record<string, unknown>>(sql, params);
    return rows;
  },
};
