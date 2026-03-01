import { query } from '../config/database';

export interface AttendanceDashboardRow {
  attendance_id: number;
  student_id: string;
  student_name: string;
  subject_id: number;
  subject_name: string;
  semester_id: number;
  total_conducted: number;
  total_attended: number;
  total_missed: number;
  attendance_percentage: number | string;
  can_miss_count: number | null;
  status_color: string;
  attendance_threshold: number;
}

export const attendanceRepository = {
  async getFromDashboard(
    studentId: string,
    semesterId?: number
  ): Promise<AttendanceDashboardRow[]> {
    let sql = `
      SELECT attendance_id, student_id, student_name, subject_id, subject_name,
             semester_id, total_conducted, total_attended, total_missed,
             attendance_percentage, can_miss_count, status_color, attendance_threshold
      FROM attendance_dashboard
      WHERE student_id = $1
    `;
    const params: unknown[] = [studentId];
    if (semesterId) {
      sql += ` AND semester_id = $2`;
      params.push(semesterId);
    }
    sql += ` ORDER BY subject_name`;
    return query<AttendanceDashboardRow>(sql, params);
  },

  async getBySubjectFromDashboard(
    studentId: string,
    subjectId: number
  ): Promise<AttendanceDashboardRow[]> {
    return query<AttendanceDashboardRow>(
      `SELECT attendance_id, student_id, student_name, subject_id, subject_name,
              semester_id, total_conducted, total_attended, total_missed,
              attendance_percentage, can_miss_count, status_color, attendance_threshold
       FROM attendance_dashboard
       WHERE student_id = $1 AND subject_id = $2`,
      [studentId, subjectId]
    );
  },

  async upsertAttendance(
    studentId: string,
    subjectId: number,
    batchId: number | null,
    totalConducted: number,
    totalAttended: number
  ): Promise<void> {
    if (batchId === null) {
      await query(
        `INSERT INTO attendance (student_id, subject_id, batch_id, total_conducted, total_attended)
         VALUES ($1, $2, NULL, $3, $4)
         ON CONFLICT (student_id, subject_id) WHERE (batch_id IS NULL)
         DO UPDATE SET total_conducted = EXCLUDED.total_conducted, total_attended = EXCLUDED.total_attended, updated_at = NOW()`,
        [studentId, subjectId, totalConducted, totalAttended]
      );
    } else {
      await query(
        `INSERT INTO attendance (student_id, subject_id, batch_id, total_conducted, total_attended)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (student_id, subject_id, batch_id) WHERE (batch_id IS NOT NULL)
         DO UPDATE SET total_conducted = EXCLUDED.total_conducted, total_attended = EXCLUDED.total_attended, updated_at = NOW()`,
        [studentId, subjectId, batchId, totalConducted, totalAttended]
      );
    }
  },
};
