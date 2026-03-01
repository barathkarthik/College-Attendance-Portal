import { query } from '../config/database';

export const adminRepository = {
  async getTotalStudents(): Promise<number> {
    const rows = await query<{ count: string }>(
      'SELECT COUNT(*)::text AS count FROM students'
    );
    return parseInt(rows[0]?.count ?? '0', 10);
  },

  async getAttendanceDefaulters(): Promise<number> {
    const rows = await query<{ count: string }>(
      `SELECT COUNT(DISTINCT student_id)::text AS count
       FROM attendance_dashboard
       WHERE status_color = 'red' AND total_conducted > 0`
    );
    return parseInt(rows[0]?.count ?? '0', 10);
  },

  async getPendingFeesCount(): Promise<number> {
    const rows = await query<{ count: string }>(
      `SELECT COUNT(DISTINCT student_id)::text AS count
       FROM student_fees
       WHERE status IN ('pending', 'overdue')`
    );
    return parseInt(rows[0]?.count ?? '0', 10);
  },

  async getReExamRegistrationsCount(): Promise<number> {
    const rows = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM re_exam_registrations
       WHERE status IN ('eligible', 'pending_confirmation', 'payment_pending', 'paid')
         AND window_closes_at >= NOW()`
    );
    return parseInt(rows[0]?.count ?? '0', 10);
  },

  async getCurrentAcademicYearLabel(): Promise<string | null> {
    const rows = await query<{ year_label: string }>(
      `SELECT year_label FROM academic_years WHERE is_current = TRUE LIMIT 1`
    );
    return rows[0]?.year_label ?? null;
  },

  async getCurrentSemesterName(): Promise<string | null> {
    const rows = await query<{ semester_number: number }>(
      `SELECT semester_number FROM semesters
       WHERE CURRENT_DATE BETWEEN start_date AND end_date
       ORDER BY start_date DESC LIMIT 1`
    );
    if (rows.length === 0) return null;
    const names: Record<number, string> = {
      1: 'Semester I', 2: 'Semester II', 3: 'Semester III', 4: 'Semester IV',
      5: 'Semester V', 6: 'Semester VI', 7: 'Semester VII', 8: 'Semester VIII',
    };
    return names[rows[0].semester_number] ?? `Semester ${rows[0].semester_number}`;
  },
};
