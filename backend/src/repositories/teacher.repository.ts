import { query } from '../config/database';

export interface TeacherSubjectRow {
  subject_id: number;
  subject_code: string;
  subject_name: string;
  credits: number;
  semester_id: number;
  semester_number: number;
  year_label: string;
  batch_ids: number[];
  batch_names: string[];
}

export interface TeacherStudentRow {
  student_id: string;
  name: string;
  batch_id: number | null;
  batch_name: string | null;
}

export interface TeacherAttendanceRow {
  attendance_id: number;
  student_id: string;
  student_name: string;
  batch_id: number | null;
  total_conducted: number;
  total_attended: number;
  total_missed: number;
  attendance_percentage: number | string;
  status_color: string;
}

export interface TeacherResultRow {
  result_id: number;
  student_id: string;
  student_name: string;
  component_id: number;
  component_name: string;
  marks_obtained: number;
  maximum_marks: number;
  grade: string | null;
  is_pass: boolean | null;
}

export const teacherRepository = {
  async getMySubjectIds(facultyId: number): Promise<number[]> {
    const rows = await query<{ subject_id: number }>(
      `SELECT DISTINCT subject_id FROM semester_timetable WHERE faculty_id = $1`,
      [facultyId]
    );
    return rows.map((r) => r.subject_id);
  },

  async verifyTeacherOwnsSubject(facultyId: number, subjectId: number): Promise<boolean> {
    const rows = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM semester_timetable WHERE faculty_id = $1 AND subject_id = $2`,
      [facultyId, subjectId]
    );
    return parseInt(rows[0]?.count ?? '0', 10) > 0;
  },

  async getMySubjects(facultyId: number, semesterId?: number): Promise<TeacherSubjectRow[]> {
    let sql = `
      SELECT DISTINCT s.subject_id, s.subject_code, s.subject_name, s.credits, s.semester_id,
             sem.semester_number, ay.year_label
      FROM subjects s
      JOIN semesters sem ON s.semester_id = sem.semester_id
      JOIN academic_years ay ON sem.academic_year_id = ay.academic_year_id
      WHERE EXISTS (SELECT 1 FROM semester_timetable st WHERE st.subject_id = s.subject_id AND st.faculty_id = $1)
    `;
    const params: unknown[] = [facultyId];
    if (semesterId) {
      sql += ` AND s.semester_id = $2`;
      params.push(semesterId);
    }
    sql += ` ORDER BY s.subject_name`;
    const rows = await query<{
      subject_id: number;
      subject_code: string;
      subject_name: string;
      credits: number;
      semester_id: number;
      semester_number: number;
      year_label: string;
    }>(sql, params);

    if (rows.length === 0) return [];
    const subjectIds = rows.map((r) => r.subject_id);
    const batchRows = await query<{ subject_id: number; batch_id: number; batch_name: string }>(
      `SELECT st.subject_id, st.batch_id, sb.batch_name
       FROM semester_timetable st
       JOIN subject_batches sb ON st.batch_id = sb.batch_id
       WHERE st.faculty_id = $1 AND st.subject_id = ANY($2)`,
      [facultyId, subjectIds]
    );
    const batchBySubject: Record<number, { ids: number[]; names: string[] }> = {};
    for (const b of batchRows) {
      if (!batchBySubject[b.subject_id]) batchBySubject[b.subject_id] = { ids: [], names: [] };
      batchBySubject[b.subject_id].ids.push(b.batch_id);
      batchBySubject[b.subject_id].names.push(b.batch_name);
    }
    return rows.map((r) => ({
      subject_id: r.subject_id,
      subject_code: r.subject_code,
      subject_name: r.subject_name,
      credits: r.credits,
      semester_id: r.semester_id,
      semester_number: r.semester_number,
      year_label: r.year_label,
      batch_ids: batchBySubject[r.subject_id]?.ids ?? [],
      batch_names: batchBySubject[r.subject_id]?.names ?? [],
    }));
  },

  async getStudentsForSubject(subjectId: number, batchId?: number | null): Promise<TeacherStudentRow[]> {
    let sql = `
      SELECT se.student_id, st.name, se.batch_id, sb.batch_name
      FROM subject_enrollments se
      JOIN students st ON se.student_id = st.student_id
      LEFT JOIN subject_batches sb ON se.batch_id = sb.batch_id
      WHERE se.subject_id = $1
    `;
    const params: unknown[] = [subjectId];
    if (batchId !== undefined && batchId !== null) {
      sql += ` AND (se.batch_id = $2 OR (se.batch_id IS NULL AND $2::int IS NULL))`;
      params.push(batchId);
    }
    sql += ` ORDER BY st.name`;
    return query<TeacherStudentRow>(sql, params);
  },

  async getAttendanceForSubject(subjectId: number, batchId?: number | null): Promise<TeacherAttendanceRow[]> {
    let sql = `
      SELECT a.attendance_id, a.student_id, s.name AS student_name, a.batch_id,
             a.total_conducted, a.total_attended,
             a.total_conducted - a.total_attended AS total_missed,
             CASE WHEN a.total_conducted = 0 THEN 0
                  ELSE ROUND((a.total_attended::NUMERIC / a.total_conducted) * 100, 2) END AS attendance_percentage,
             CASE WHEN a.total_conducted = 0 THEN 'unknown'
                  WHEN (a.total_attended::NUMERIC / a.total_conducted) * 100 <= 79 THEN 'red'
                  WHEN (a.total_attended::NUMERIC / a.total_conducted) * 100 = 80 THEN 'yellow'
                  ELSE 'green' END AS status_color
      FROM attendance a
      JOIN students s ON a.student_id = s.student_id
      WHERE a.subject_id = $1
    `;
    const params: unknown[] = [subjectId];
    if (batchId !== undefined && batchId !== null) {
      sql += ` AND a.batch_id = $2`;
      params.push(batchId);
    } else if (batchId === null) {
      sql += ` AND a.batch_id IS NULL`;
    }
    sql += ` ORDER BY s.name`;
    return query<TeacherAttendanceRow>(sql, params);
  },

  async getResultsForSubject(subjectId: number): Promise<TeacherResultRow[]> {
    return query<TeacherResultRow>(
      `SELECT r.result_id, r.student_id, s.name AS student_name, r.component_id,
              ec.component_name, r.marks_obtained, r.maximum_marks, r.grade, r.is_pass
       FROM results r
       JOIN students s ON r.student_id = s.student_id
       JOIN exam_components ec ON r.component_id = ec.component_id
       WHERE r.subject_id = $1
       ORDER BY s.name, r.component_id`,
      [subjectId]
    );
  },
};
