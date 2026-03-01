import { resultsService } from './results.service';
import { reexamRepository } from '../repositories/reexam.repository';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../utils/errors';
import type { UserRole } from '../types';
import type { RegisterInput, VerifyPaymentInput } from '../utils/validation/reexam.schemas';

const ICA_MIN_ELIGIBLE = 20;
const TEE_MAX_FAIL = 40;
const RE_EXAM_FEE_AMOUNT = 500;

export interface EligibleSubject {
  subjectId: number;
  subjectName: string;
  subjectCode: string;
  semesterId: number;
  tee: number;
  teeMax: number;
  ica: number;
  icaMax: number;
  overallStatus: string;
}

export interface ReExamStatusItem {
  registrationId: number;
  subjectId: number;
  subjectName: string;
  subjectCode: string;
  semesterId: number;
  status: string;
  paymentId: number | null;
  registeredAt: string | null;
  createdAt: string;
}

export const reexamService = {
  async getEligibility(
    studentId: string,
    semesterId: number
  ): Promise<{
    data: EligibleSubject[];
    windowOpen: boolean;
    windowOpensAt: string;
    windowClosesAt: string;
  }> {
    const { windowOpensAt, windowClosesAt } =
      await reexamRepository.getSemesterWindow(semesterId);
    const now = new Date();
    const windowOpen = now >= windowOpensAt && now <= windowClosesAt;

    const { data: results } = await resultsService.getResults(
      studentId,
      'student',
      semesterId
    );

    const eligible = results.filter(
      (r) =>
        r.ica >= ICA_MIN_ELIGIBLE &&
        r.tee < TEE_MAX_FAIL &&
        r.overallStatus === 'FAIL'
    );

    const data: EligibleSubject[] = eligible.map((r) => ({
      subjectId: r.subjectId,
      subjectName: r.subjectName,
      subjectCode: r.subjectCode,
      semesterId: r.semesterId,
      tee: r.tee,
      teeMax: r.teeMax,
      ica: r.ica,
      icaMax: r.icaMax,
      overallStatus: r.overallStatus,
    }));

    return {
      data,
      windowOpen,
      windowOpensAt: windowOpensAt.toISOString(),
      windowClosesAt: windowClosesAt.toISOString(),
    };
  },

  async register(
    studentId: string,
    input: RegisterInput
  ): Promise<{ success: boolean; message: string; registrationId: number }> {
    const { eligibility, windowOpen } = await this.checkEligibilityAndWindow(
      studentId,
      input.subjectId,
      input.semesterId
    );
    if (!eligibility) {
      throw new BadRequestError('Subject not eligible for re-exam');
    }
    if (!windowOpen) {
      throw new BadRequestError('Re-exam registration window is closed');
    }

    const existing = await reexamRepository.getExistingRegistration(
      studentId,
      input.subjectId,
      input.semesterId
    );
    if (existing) {
      if (existing.status === 'paid') {
        throw new ConflictError('Already registered and paid for this subject');
      }
      throw new ConflictError('Registration already exists for this subject');
    }

    const { windowOpensAt, windowClosesAt } =
      await reexamRepository.getSemesterWindow(input.semesterId);
    const registrationId = await reexamRepository.createRegistration(
      studentId,
      input.subjectId,
      input.semesterId,
      windowOpensAt,
      windowClosesAt
    );

    const { auditService } = await import('./audit.service');
    await auditService.log({
      actorId: studentId,
      actorRole: 'student',
      action: 'REGISTER_REEXAM',
      entityType: 'reexam',
      entityId: String(registrationId),
      metadata: {
        subjectId: input.subjectId,
        semesterId: input.semesterId,
      },
    });

    return {
      success: true,
      message: 'Registration created. Complete payment to confirm.',
      registrationId,
    };
  },

  async verifyPayment(
    studentId: string,
    input: VerifyPaymentInput
  ): Promise<{
    success: boolean;
    paymentId: number;
    status: string;
  }> {
    const registration = await reexamRepository.getRegistrationById(
      input.registrationId
    );
    if (!registration) {
      throw new NotFoundError('Registration not found');
    }
    if (registration.student_id !== studentId) {
      throw new ForbiddenError('Not authorized to verify this registration');
    }
    if (registration.status === 'paid') {
      throw new BadRequestError('Registration already confirmed');
    }

    const feeTypeId = await reexamRepository.getReExamFeeTypeId();
    const paymentId = await reexamRepository.createPayment(
      studentId,
      registration.semester_id,
      feeTypeId,
      RE_EXAM_FEE_AMOUNT,
      input.razorpayPaymentId,
      input.razorpayOrderId
    );

    await reexamRepository.updateRegistrationPayment(
      input.registrationId,
      paymentId
    );

    const { notificationService } = await import('./notification.service');
    await notificationService.pushNotification(
      studentId,
      'Re-Exam Registration Confirmed',
      `Your re-exam registration has been confirmed for ${registration.subject_name}.`,
      'reexam'
    );

    const { auditService } = await import('./audit.service');
    await auditService.log({
      actorId: studentId,
      actorRole: 'student',
      action: 'VERIFY_REEXAM_PAYMENT',
      entityType: 'reexam',
      entityId: String(input.registrationId),
      metadata: {
        paymentId,
        razorpayPaymentId: input.razorpayPaymentId,
      },
    });

    return {
      success: true,
      paymentId,
      status: 'paid',
    };
  },

  async getStatus(
    studentId: string,
    semesterId?: number
  ): Promise<{ data: ReExamStatusItem[] }> {
    const rows = await reexamRepository.getRegistrationsByStudent(
      studentId,
      semesterId
    );
    const data: ReExamStatusItem[] = rows.map((r) => ({
      registrationId: r.registration_id,
      subjectId: r.subject_id,
      subjectName: r.subject_name,
      subjectCode: r.subject_code,
      semesterId: r.semester_id,
      status: r.status,
      paymentId: r.payment_id,
      registeredAt: r.registered_at
        ? new Date(r.registered_at).toISOString()
        : null,
      createdAt: new Date(r.created_at).toISOString(),
    }));
    return { data };
  },

  async checkEligibilityAndWindow(
    studentId: string,
    subjectId: number,
    semesterId: number
  ): Promise<{
    eligibility: EligibleSubject | null;
    windowOpen: boolean;
  }> {
    const { data, windowOpen } = await this.getEligibility(
      studentId,
      semesterId
    );
    const subject = data.find((s) => s.subjectId === subjectId) ?? null;
    return { eligibility: subject, windowOpen };
  },
};
