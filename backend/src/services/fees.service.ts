import { feesRepository } from '../repositories/fees.repository';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors';
import type { UserRole } from '../types';
import type { AssignFeeInput, PayFeeInput } from '../utils/validation/fees.schemas';

export interface StudentFeeDto {
  id: number;
  feeTypeId: number;
  feeName: string;
  semesterId: number;
  semesterName: string;
  yearLabel: string;
  dueDate: string;
  amount: number;
  status: 'pending' | 'paid' | 'overdue';
  createdAt: string;
  paymentId?: number;
  paidAt?: string;
}

export const feesService = {
  async getStudentFees(
    studentId: string,
    requestingRole: UserRole,
    queryStudentId: string | undefined,
    semesterId?: number
  ): Promise<{ data: StudentFeeDto[] }> {
    const resolved = this.resolveStudentId(studentId, queryStudentId, requestingRole);
    let rows = await feesRepository.getFeeHistory(resolved);
    if (semesterId) {
      rows = rows.filter((r) => r.semester_id === semesterId);
    }
    const data: StudentFeeDto[] = rows.map((r) => {
      const payment = (r as { payment?: { id: number; created_at: Date } }).payment;
      return {
        id: r.id,
        feeTypeId: r.fee_type_id,
        feeName: r.fee_name ?? 'Fee',
        semesterId: r.semester_id,
        semesterName: r.semester_name ?? '',
        yearLabel: r.year_label ?? '',
        dueDate: r.due_date,
        amount: Number(r.amount),
        status: r.status as 'pending' | 'paid' | 'overdue',
        createdAt: new Date(r.created_at).toISOString(),
        paymentId: payment?.id,
        paidAt: payment ? new Date(payment.created_at).toISOString() : undefined,
      };
    });
    return { data };
  },

  async getFeeHistory(
    studentId: string,
    requestingRole: UserRole,
    queryStudentId: string | undefined
  ): Promise<{ data: StudentFeeDto[] }> {
    const resolved = this.resolveStudentId(studentId, queryStudentId, requestingRole);
    const rows = await feesRepository.getFeeHistory(resolved);
    const data: StudentFeeDto[] = rows.map((r) => {
      const payment = (r as { payment?: { id: number; created_at: Date } }).payment;
      return {
        id: r.id,
        feeTypeId: r.fee_type_id,
        feeName: r.fee_name ?? 'Fee',
        semesterId: r.semester_id,
        semesterName: r.semester_name ?? '',
        yearLabel: r.year_label ?? '',
        dueDate: r.due_date,
        amount: Number(r.amount),
        status: r.status as 'pending' | 'paid' | 'overdue',
        createdAt: new Date(r.created_at).toISOString(),
        paymentId: payment?.id,
        paidAt: payment ? new Date(payment.created_at).toISOString() : undefined,
      };
    });
    return { data };
  },

  async assignFee(
    input: AssignFeeInput,
    actor?: { id: string; role: UserRole }
  ): Promise<{ data: StudentFeeDto }> {
    const row = await feesRepository.assignFeeToStudent(input);
    const dto: StudentFeeDto = {
      id: row.id,
      feeTypeId: row.fee_type_id,
      feeName: row.fee_name ?? 'Fee',
      semesterId: row.semester_id,
      semesterName: '',
      yearLabel: '',
      dueDate: row.due_date,
      amount: Number(row.amount),
      status: row.status as 'pending' | 'paid' | 'overdue',
      createdAt: new Date(row.created_at).toISOString(),
    };
    const full = await feesRepository.getStudentFeeById(row.id);
    if (full) {
      dto.semesterName = full.semester_name ?? '';
      dto.yearLabel = full.year_label ?? '';
    }
    if (actor) {
      const { auditService } = await import('./audit.service');
      await auditService.log({
        actorId: actor.id,
        actorRole: actor.role,
        action: 'ASSIGN_FEE',
        entityType: 'fee',
        entityId: String(row.id),
        metadata: {
          studentId: input.studentId,
          feeTypeId: input.feeTypeId,
          semesterId: input.semesterId,
          amount: input.amount,
          dueDate: input.dueDate,
        },
      });
    }
    return { data: dto };
  },

  async payFee(
    studentId: string,
    input: PayFeeInput
  ): Promise<{ success: boolean; paymentId: number; studentFeeId: number }> {
    const fee = await feesRepository.getStudentFeeById(input.studentFeeId);
    if (!fee) throw new NotFoundError('Fee not found');
    if (fee.student_id !== studentId) {
      throw new ForbiddenError('Not authorized to pay this fee');
    }
    if (fee.status === 'paid') {
      throw new BadRequestError('Fee already paid');
    }
    if (input.amount < Number(fee.amount)) {
      throw new BadRequestError('Payment amount must be at least the fee amount');
    }

    const payment = await feesRepository.markFeePaid(
      input.studentFeeId,
      input.amount,
      input.paymentMethod ?? 'online',
      input.transactionId ?? null
    );

    const { notificationService } = await import('./notification.service');
    await notificationService.pushNotification(
      studentId,
      'Fee Payment Confirmed',
      `Your payment of ₹${input.amount} has been recorded successfully.`,
      'fees'
    );

    return {
      success: true,
      paymentId: payment.id,
      studentFeeId: input.studentFeeId,
    };
  },

  async getReceipt(
    paymentId: number,
    studentId: string,
    requestingRole: UserRole
  ): Promise<{ receiptUrl?: string; data: Record<string, unknown> }> {
    const payment = await feesRepository.getPaymentById(paymentId);
    if (!payment) throw new NotFoundError('Receipt not found');
    if (requestingRole === 'student' && payment.student_id !== studentId) {
      throw new ForbiddenError('Not authorized to view this receipt');
    }

    const fee = await feesRepository.getStudentFeeById(payment.student_fee_id);
    if (!fee) throw new NotFoundError('Fee not found');

    const receiptFileUrl = payment.receipt_file_path
      ? `/api/v1/files/${payment.receipt_file_path}`
      : undefined;

    return {
      data: {
        paymentId: payment.id,
        studentFeeId: payment.student_fee_id,
        amount: Number(payment.amount),
        paymentMethod: payment.payment_method,
        receiptFileUrl,
        transactionId: payment.transaction_id,
        paidAt: new Date(payment.created_at).toISOString(),
        feeType: fee.fee_name,
        semester: fee.semester_name,
      },
    };
  },

  async autoMarkOverdue(): Promise<{ updated: number }> {
    const updated = await feesRepository.calculateOverdueFees();
    if (updated > 0) {
      const overdue = await feesRepository.getUnpaidFeesList();
      const overdueStudents = overdue.filter((f) => f.status === 'overdue');
      const { notificationService } = await import('./notification.service');
      const notified = new Set<string>();
      for (const f of overdueStudents) {
        if (!notified.has(f.student_id)) {
          await notificationService.pushNotificationIfNotDuplicate(
            f.student_id,
            'Fee Overdue',
            'You have overdue fee(s). Please pay at the earliest to avoid penalties.',
            'fees'
          );
          notified.add(f.student_id);
        }
      }
    }
    return { updated };
  },

  async getUnpaidList(semesterId?: number): Promise<{ data: Array<{
    id: number;
    studentId: string;
    studentName: string;
    feeName: string;
    semesterName: string;
    dueDate: string;
    amount: number;
    status: string;
  }> }> {
    const rows = await feesRepository.getUnpaidFeesList(semesterId);
    const data = rows.map((r) => ({
      id: r.id,
      studentId: r.student_id,
      studentName: (r as { student_name?: string }).student_name ?? '',
      feeName: r.fee_name ?? 'Fee',
      semesterName: r.semester_name ?? '',
      dueDate: r.due_date,
      amount: Number(r.amount),
      status: r.status,
    }));
    return { data };
  },

  async getFeeTypes(): Promise<{ data: Array<{ id: number; name: string; amount: number; description: string | null }> }> {
    const rows = await feesRepository.getFeeTypes();
    return {
      data: rows.map((r) => ({
        id: r.fee_type_id,
        name: r.fee_name,
        amount: Number(r.amount),
        description: r.description,
      })),
    };
  },

  resolveStudentId(
    userStudentId: string | undefined,
    queryStudentId: string | undefined,
    role: UserRole
  ): string {
    if (role === 'student') {
      if (!userStudentId) throw new ForbiddenError('Student ID required');
      if (queryStudentId && queryStudentId !== userStudentId) {
        throw new ForbiddenError('Students can only view their own fees');
      }
      return userStudentId;
    }
    if (role === 'admin' || role === 'accounts') {
      const resolved = queryStudentId ?? userStudentId;
      if (!resolved) throw new BadRequestError('studentId query parameter required');
      return resolved;
    }
    throw new ForbiddenError('Access denied');
  },
};
