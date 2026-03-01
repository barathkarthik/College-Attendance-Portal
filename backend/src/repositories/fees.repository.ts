import { query, getClient } from '../config/database';
import { NotFoundError } from '../utils/errors';

export type StudentFeeStatus = 'pending' | 'paid' | 'overdue';
export type FeePaymentStatus = 'success' | 'failed';

export interface StudentFeeRow {
  id: number;
  student_id: string;
  fee_type_id: number;
  semester_id: number;
  due_date: string;
  amount: number;
  status: string;
  created_at: Date;
  fee_name?: string;
  fee_description?: string | null;
  semester_name?: string;
  year_label?: string;
}

export interface FeePaymentRow {
  id: number;
  student_fee_id: number;
  amount: number;
  payment_method: string;
  transaction_id: string | null;
  status: string;
  created_at: Date;
  receipt_file_path?: string | null;
}

export interface AssignFeeInput {
  studentId: string;
  feeTypeId: number;
  semesterId: number;
  dueDate: string;
  amount: number;
}

const SEMESTER_NAMES: Record<number, string> = {
  1: 'Semester I', 2: 'Semester II', 3: 'Semester III', 4: 'Semester IV',
  5: 'Semester V', 6: 'Semester VI', 7: 'Semester VII', 8: 'Semester VIII',
};

export const feesRepository = {
  async hasPendingFees(studentId: string): Promise<boolean> {
    const rows = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM student_fees
       WHERE student_id = $1 AND status IN ('pending', 'overdue')`,
      [studentId]
    );
    return parseInt(rows[0]?.count ?? '0', 10) > 0;
  },

  async assignFeeToStudent(input: AssignFeeInput): Promise<StudentFeeRow> {
    const rows = await query<StudentFeeRow>(
      `INSERT INTO student_fees (student_id, fee_type_id, semester_id, due_date, amount, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       ON CONFLICT (student_id, fee_type_id, semester_id)
       DO UPDATE SET due_date = EXCLUDED.due_date, amount = EXCLUDED.amount,
         status = CASE WHEN student_fees.status = 'paid' THEN 'paid' ELSE 'pending' END
       RETURNING id, student_id, fee_type_id, semester_id, due_date, amount, status, created_at`,
      [input.studentId, input.feeTypeId, input.semesterId, input.dueDate, input.amount]
    );
    if (rows.length === 0) throw new NotFoundError('Failed to assign fee');
    return rows[0];
  },

  async getStudentFees(studentId: string, semesterId?: number): Promise<StudentFeeRow[]> {
    let sql = `
      SELECT sf.id, sf.student_id, sf.fee_type_id, sf.semester_id, sf.due_date, sf.amount,
             sf.status, sf.created_at, ft.fee_name, ft.description AS fee_description,
             s.semester_number, ay.year_label
      FROM student_fees sf
      JOIN fee_types ft ON sf.fee_type_id = ft.fee_type_id
      JOIN semesters s ON sf.semester_id = s.semester_id
      JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
      WHERE sf.student_id = $1
    `;
    const params: unknown[] = [studentId];
    if (semesterId) {
      sql += ` AND sf.semester_id = $2`;
      params.push(semesterId);
    }
    sql += ` ORDER BY sf.due_date DESC, sf.created_at DESC`;
    const rows = await query<StudentFeeRow & { semester_number: number }>(sql, params);
    return rows.map((r) => ({
      ...r,
      semester_name: SEMESTER_NAMES[r.semester_number] ?? `Semester ${r.semester_number}`,
    }));
  },

  async getFeeHistory(studentId: string): Promise<(StudentFeeRow & { payment?: FeePaymentRow })[]> {
    const fees = await this.getStudentFees(studentId);
    const ids = fees.map((f) => f.id);
    if (ids.length === 0) return [];

    const payments = await query<FeePaymentRow & { student_fee_id: number }>(
      `SELECT id, student_fee_id, amount, payment_method, transaction_id, status, created_at
       FROM fee_payments WHERE student_fee_id = ANY($1::int[]) AND status = 'success'
       ORDER BY created_at DESC`,
      [ids]
    );
    const byFeeId = new Map<number, FeePaymentRow[]>();
    for (const p of payments) {
      const list = byFeeId.get(p.student_fee_id) ?? [];
      list.push(p);
      byFeeId.set(p.student_fee_id, list);
    }

    return fees.map((f) => {
      const feePayments = byFeeId.get(f.id) ?? [];
      return { ...f, payment: feePayments[0] };
    });
  },

  async getStudentFeeById(id: number): Promise<StudentFeeRow | null> {
    const rows = await query<StudentFeeRow & { semester_number: number }>(
      `SELECT sf.id, sf.student_id, sf.fee_type_id, sf.semester_id, sf.due_date, sf.amount,
              sf.status, sf.created_at, ft.fee_name, ft.description AS fee_description,
              s.semester_number, ay.year_label
       FROM student_fees sf
       JOIN fee_types ft ON sf.fee_type_id = ft.fee_type_id
       JOIN semesters s ON sf.semester_id = s.semester_id
       JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
       WHERE sf.id = $1`,
      [id]
    );
    if (rows.length === 0) return null;
    const r = rows[0];
    return { ...r, semester_name: SEMESTER_NAMES[r.semester_number] ?? `Semester ${r.semester_number}` };
  },

  async markFeePaid(
    studentFeeId: number,
    amount: number,
    paymentMethod: string,
    transactionId: string | null
  ): Promise<FeePaymentRow> {
    const client = await getClient();
    try {
      await client.query('BEGIN');
      const payResult = await client.query<FeePaymentRow>(
        `INSERT INTO fee_payments (student_fee_id, amount, payment_method, transaction_id, status)
         VALUES ($1, $2, $3, $4, 'success')
         RETURNING id, student_fee_id, amount, payment_method, transaction_id, status, created_at, receipt_file_path`,
        [studentFeeId, amount, paymentMethod, transactionId]
      );
      await client.query(
        `UPDATE student_fees SET status = 'paid' WHERE id = $1`,
        [studentFeeId]
      );
      await client.query('COMMIT');
      const row = payResult.rows[0];
      if (!row) throw new NotFoundError('Failed to record payment');
      return row;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async calculateOverdueFees(): Promise<number> {
    const rows = await query<{ count: string }>(
      `UPDATE student_fees SET status = 'overdue'
       WHERE status = 'pending' AND due_date < CURRENT_DATE
       RETURNING id`
    );
    return rows.length;
  },

  async getUnpaidFeesList(semesterId?: number): Promise<StudentFeeRow[]> {
    let sql = `
      SELECT sf.id, sf.student_id, sf.fee_type_id, sf.semester_id, sf.due_date, sf.amount,
             sf.status, sf.created_at, ft.fee_name, ft.description AS fee_description,
             s.semester_number, ay.year_label, st.name AS student_name
      FROM student_fees sf
      JOIN fee_types ft ON sf.fee_type_id = ft.fee_type_id
      JOIN semesters s ON sf.semester_id = s.semester_id
      JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
      JOIN students st ON sf.student_id = st.student_id
      WHERE sf.status IN ('pending', 'overdue')
    `;
    const params: unknown[] = [];
    if (semesterId) {
      sql += ` AND sf.semester_id = $1`;
      params.push(semesterId);
    }
    sql += ` ORDER BY sf.due_date ASC, sf.student_id`;
    const rows = await query<StudentFeeRow & { semester_number: number; student_name: string }>(sql, params);
    return rows.map((r) => ({
      ...r,
      semester_name: SEMESTER_NAMES[r.semester_number] ?? `Semester ${r.semester_number}`,
    }));
  },

  async getFeeTypes(): Promise<{ fee_type_id: number; fee_name: string; amount: number; description: string | null }[]> {
    return query(
      `SELECT fee_type_id, fee_name, amount, description FROM fee_types ORDER BY fee_type_id`
    );
  },

  async getPaymentById(paymentId: number): Promise<(FeePaymentRow & { student_id: string }) | null> {
    const rows = await query<FeePaymentRow & { student_id: string }>(
      `SELECT fp.id, fp.student_fee_id, fp.amount, fp.payment_method, fp.transaction_id, fp.status, fp.created_at, fp.receipt_file_path, sf.student_id
       FROM fee_payments fp
       JOIN student_fees sf ON fp.student_fee_id = sf.id
       WHERE fp.id = $1 AND fp.status = 'success'`,
      [paymentId]
    );
    return rows[0] ?? null;
  },

  async updateReceiptFilePath(paymentId: number, filePath: string): Promise<void> {
    await query(
      'UPDATE fee_payments SET receipt_file_path = $1 WHERE id = $2',
      [filePath, paymentId]
    );
  },

  async getLatestPaymentForStudentFee(studentFeeId: number): Promise<FeePaymentRow | null> {
    const rows = await query<FeePaymentRow>(
      `SELECT id, student_fee_id, amount, payment_method, transaction_id, status, created_at
       FROM fee_payments WHERE student_fee_id = $1 AND status = 'success'
       ORDER BY created_at DESC LIMIT 1`,
      [studentFeeId]
    );
    return rows[0] ?? null;
  },
};
