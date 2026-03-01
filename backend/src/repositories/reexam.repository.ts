import { query } from '../config/database';
import { NotFoundError } from '../utils/errors';

export interface ReExamWindow {
  windowOpensAt: Date;
  windowClosesAt: Date;
}

export interface ReExamRegistrationRow {
  registration_id: number;
  student_id: string;
  subject_id: number;
  subject_name: string;
  subject_code: string;
  semester_id: number;
  status: string;
  payment_id: number | null;
  registered_at: Date | null;
  window_opens_at: Date;
  window_closes_at: Date;
  created_at: Date;
}

export const reexamRepository = {
  async getSemesterWindow(semesterId: number): Promise<ReExamWindow> {
    const rows = await query<{ end_date: string }>(
      'SELECT end_date FROM semesters WHERE semester_id = $1',
      [semesterId]
    );
    if (rows.length === 0) throw new NotFoundError('Semester not found');
    const endDate = new Date(rows[0].end_date);
    const windowOpensAt = new Date(endDate);
    const windowClosesAt = new Date(endDate);
    windowClosesAt.setDate(windowClosesAt.getDate() + 30);
    return { windowOpensAt, windowClosesAt };
  },

  async getExistingRegistration(
    studentId: string,
    subjectId: number,
    semesterId: number
  ): Promise<{ registration_id: number; status: string } | null> {
    const rows = await query<{ registration_id: number; status: string }>(
      `SELECT registration_id, status FROM re_exam_registrations
       WHERE student_id = $1 AND subject_id = $2 AND semester_id = $3`,
      [studentId, subjectId, semesterId]
    );
    return rows[0] ?? null;
  },

  async createRegistration(
    studentId: string,
    subjectId: number,
    semesterId: number,
    windowOpensAt: Date,
    windowClosesAt: Date
  ): Promise<number> {
    const rows = await query<{ registration_id: number }>(
      `INSERT INTO re_exam_registrations
       (student_id, subject_id, semester_id, status, window_opens_at, window_closes_at)
       VALUES ($1, $2, $3, 'payment_pending', $4, $5)
       RETURNING registration_id`,
      [studentId, subjectId, semesterId, windowOpensAt, windowClosesAt]
    );
    return rows[0].registration_id;
  },

  async getRegistrationsByStudent(
    studentId: string,
    semesterId?: number
  ): Promise<ReExamRegistrationRow[]> {
    let sql = `
      SELECT r.registration_id, r.student_id, r.subject_id, r.semester_id, r.status,
             r.payment_id, r.registered_at, r.window_opens_at, r.window_closes_at, r.created_at,
             s.subject_name, s.subject_code
      FROM re_exam_registrations r
      JOIN subjects s ON r.subject_id = s.subject_id
      WHERE r.student_id = $1
    `;
    const params: unknown[] = [studentId];
    if (semesterId) {
      sql += ` AND r.semester_id = $2`;
      params.push(semesterId);
    }
    sql += ` ORDER BY r.created_at DESC`;
    return query<ReExamRegistrationRow>(sql, params);
  },

  async getRegistrationById(registrationId: number): Promise<ReExamRegistrationRow | null> {
    const rows = await query<ReExamRegistrationRow>(
      `SELECT r.registration_id, r.student_id, r.subject_id, r.semester_id, r.status,
              r.payment_id, r.registered_at, r.window_opens_at, r.window_closes_at, r.created_at,
              s.subject_name, s.subject_code
       FROM re_exam_registrations r
       JOIN subjects s ON r.subject_id = s.subject_id
       WHERE r.registration_id = $1`,
      [registrationId]
    );
    return rows[0] ?? null;
  },

  async getReExamFeeTypeId(): Promise<number> {
    const rows = await query<{ fee_type_id: number }>(
      "SELECT fee_type_id FROM fee_types WHERE fee_name = 're_exam_fee'"
    );
    if (rows.length === 0) throw new NotFoundError('Re-exam fee type not found');
    return rows[0].fee_type_id;
  },

  async createPayment(
    studentId: string,
    semesterId: number,
    feeTypeId: number,
    amount: number,
    razorpayPaymentId: string,
    razorpayOrderId?: string
  ): Promise<number> {
    const rows = await query<{ payment_id: number }>(
      `INSERT INTO payments
       (student_id, semester_id, fee_type_id, amount, payment_status, payment_date, razorpay_payment_id, razorpay_order_id)
       VALUES ($1, $2, $3, $4, 'completed', NOW(), $5, $6)
       RETURNING payment_id`,
      [studentId, semesterId, feeTypeId, amount, razorpayPaymentId, razorpayOrderId ?? null]
    );
    return rows[0].payment_id;
  },

  async updateRegistrationPayment(
    registrationId: number,
    paymentId: number
  ): Promise<void> {
    await query(
      `UPDATE re_exam_registrations
       SET status = 'paid', payment_id = $2, registered_at = NOW(), updated_at = NOW()
       WHERE registration_id = $1`,
      [registrationId, paymentId]
    );
  },

  async updateHallTicketUrl(registrationId: number, url: string): Promise<void> {
    await query(
      'UPDATE re_exam_registrations SET hall_ticket_url = $1, updated_at = NOW() WHERE registration_id = $2',
      [url, registrationId]
    );
  },
};
