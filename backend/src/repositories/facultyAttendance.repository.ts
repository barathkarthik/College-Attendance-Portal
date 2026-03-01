import { getClient, query } from '../config/database';

export interface SubjectAttendanceSummaryRow {
  subject_id: number;
  subject_name: string;
  semester_id: number;
  semester_number: number;
  year_label: string;
  total_students: number;
  average_attendance: number;
  below75_count: number;
}

export interface SubjectAttendanceDetailRow {
  student_id: string;
  student_name: string;
  total_conducted: number;
  total_attended: number;
  attendance_percentage: number;
  status_color: string;
}

export const facultyAttendanceRepository = {
  async attendanceExists(subjectId: number, date: string): Promise<boolean> {
    const rows = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM attendance_marks
       WHERE subject_id = $1 AND mark_date = $2`,
      [subjectId, date]
    );
    return parseInt(rows[0]?.count ?? '0', 10) > 0;
  },

  async incrementAttendance(
    records: Array<{ studentId: string; present: boolean }>,
    subjectId: number,
    date: string
  ): Promise<void> {
    const client = await getClient();
    try {
      await client.query('BEGIN');

      await client.query(
        `INSERT INTO attendance_marks (subject_id, mark_date) VALUES ($1, $2)`,
        [subjectId, date]
      );

      for (const rec of records) {
        await client.query(
          `UPDATE attendance
           SET total_conducted = total_conducted + 1,
               total_attended = total_attended + $1,
               updated_at = NOW()
           WHERE student_id = $2 AND subject_id = $3`,
          [rec.present ? 1 : 0, rec.studentId, subjectId]
        );
      }

      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async getStudentAttendancePercentage(
    studentId: string,
    subjectId: number
  ): Promise<number> {
    const rows = await query<{ pct: string }>(
      `SELECT CASE WHEN total_conducted = 0 THEN 100
              ELSE ROUND((total_attended::NUMERIC / total_conducted) * 100, 2)
              END::text AS pct
       FROM attendance
       WHERE student_id = $1 AND subject_id = $2`,
      [studentId, subjectId]
    );
    return parseFloat(rows[0]?.pct ?? '100');
  },

  async getSubjectAttendanceSummary(facultyId: number): Promise<SubjectAttendanceSummaryRow[]> {
    return query<SubjectAttendanceSummaryRow>(
      `SELECT
         s.subject_id,
         s.subject_name,
         fs.semester_id,
         sem.semester_number,
         ay.year_label,
         COUNT(a.student_id)::int AS total_students,
         COALESCE(
           ROUND(AVG(
             CASE WHEN a.total_conducted > 0
               THEN (a.total_attended::NUMERIC / a.total_conducted) * 100
               ELSE NULL END
           ), 1), 0
         )::float AS average_attendance,
         COUNT(*) FILTER (
           WHERE a.total_conducted > 0
             AND (a.total_attended::NUMERIC / a.total_conducted) * 100 < 75
         )::int AS below75_count
       FROM faculty_subjects fs
       JOIN subjects s ON fs.subject_id = s.subject_id
       JOIN semesters sem ON fs.semester_id = sem.semester_id
       JOIN academic_years ay ON sem.academic_year_id = ay.academic_year_id
       LEFT JOIN attendance a ON a.subject_id = s.subject_id
       WHERE fs.faculty_id = $1
       GROUP BY s.subject_id, s.subject_name, fs.semester_id, sem.semester_number, ay.year_label
       ORDER BY s.subject_name`,
      [facultyId]
    );
  },

  async getSubjectAttendanceDetails(subjectId: number): Promise<SubjectAttendanceDetailRow[]> {
    return query<SubjectAttendanceDetailRow>(
      `SELECT
         a.student_id,
         st.name AS student_name,
         a.total_conducted,
         a.total_attended,
         CASE WHEN a.total_conducted = 0 THEN 0
              ELSE ROUND((a.total_attended::NUMERIC / a.total_conducted) * 100, 2)
         END::float AS attendance_percentage,
         CASE
           WHEN a.total_conducted = 0 THEN 'green'
           WHEN (a.total_attended::NUMERIC / a.total_conducted) * 100 < 75 THEN 'red'
           WHEN (a.total_attended::NUMERIC / a.total_conducted) * 100 < 80 THEN 'yellow'
           ELSE 'green'
         END AS status_color
       FROM attendance a
       JOIN students st ON a.student_id = st.student_id
       WHERE a.subject_id = $1
       ORDER BY st.name`,
      [subjectId]
    );
  },
};
