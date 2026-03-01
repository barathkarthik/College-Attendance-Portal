import { notificationRepository } from '../repositories/notification.repository';
import { attendanceRepository } from '../repositories/attendance.repository';
import { reexamRepository } from '../repositories/reexam.repository';
import { semesterRepository } from '../repositories/semester.repository';
import type { NotificationType } from '../repositories/notification.repository';

const DEDUPE_HOURS = 24;
const ATTENDANCE_THRESHOLD = 75;

export const notificationService = {
  async getNotifications(studentId: string): Promise<{
    data: Array<{
      id: number;
      title: string;
      message: string;
      type: NotificationType;
      isRead: boolean;
      createdAt: string;
    }>;
    unreadCount: number;
  }> {
    const [data, unreadCount] = await Promise.all([
      notificationRepository.getNotificationsByStudent(studentId),
      notificationRepository.getUnreadCount(studentId),
    ]);
    return { data, unreadCount };
  },

  async markAsRead(
    notificationId: number,
    studentId: string
  ): Promise<{ success: boolean }> {
    const updated = await notificationRepository.markNotificationAsRead(
      notificationId,
      studentId
    );
    return { success: updated };
  },

  async getUnreadCount(studentId: string): Promise<{ unreadCount: number }> {
    const unreadCount = await notificationRepository.getUnreadCount(studentId);
    return { unreadCount };
  },

  async pushNotification(
    studentId: string,
    title: string,
    message: string,
    type: NotificationType
  ): Promise<void> {
    await notificationRepository.createNotification({
      studentId,
      title,
      message,
      type,
    });
  },

  async pushNotificationIfNotDuplicate(
    studentId: string,
    title: string,
    message: string,
    type: NotificationType
  ): Promise<boolean> {
    const exists = await notificationRepository.hasRecentNotification(
      studentId,
      type,
      title,
      DEDUPE_HOURS
    );
    if (exists) return false;
    await notificationRepository.createNotification({
      studentId,
      title,
      message,
      type,
    });
    return true;
  },

  async autoGenerateNotifications(studentId: string): Promise<void> {
    await Promise.all([
      this.maybeNotifyAttendance(studentId),
      this.maybeNotifyFees(studentId),
      this.maybeNotifyReexam(studentId),
    ]);
  },

  async maybeNotifyAttendance(studentId: string): Promise<void> {
    try {
      const rows = await attendanceRepository.getFromDashboard(studentId);
      const lowSubjects = rows.filter((r) => {
        const pct = Number(r.attendance_percentage);
        return !Number.isNaN(pct) && pct < ATTENDANCE_THRESHOLD && r.total_conducted > 0;
      });
      if (lowSubjects.length === 0) return;

      const title = 'Low Attendance Warning';
      const exists = await notificationRepository.hasRecentNotification(
        studentId,
        'attendance',
        title,
        DEDUPE_HOURS
      );
      if (exists) return;

      const subjectNames = lowSubjects.map((r) => r.subject_name).join(', ');
      const message =
        lowSubjects.length === 1
          ? `Your attendance in ${subjectNames} is below ${ATTENDANCE_THRESHOLD}%.`
          : `Your attendance in ${subjectNames} is below ${ATTENDANCE_THRESHOLD}%.`;

      await notificationRepository.createNotification({
        studentId,
        title,
        message,
        type: 'attendance',
      });
    } catch {
      // Silently ignore - auto-gen is best-effort
    }
  },

  async maybeNotifyFees(studentId: string): Promise<void> {
    try {
      const { feesRepository } = await import('../repositories/fees.repository');
      const hasPending = await feesRepository.hasPendingFees(studentId);
      if (!hasPending) return;

      const title = 'Fee Payment Pending';
      const exists = await notificationRepository.hasRecentNotification(
        studentId,
        'fees',
        title,
        DEDUPE_HOURS
      );
      if (exists) return;

      await notificationRepository.createNotification({
        studentId,
        title,
        message: 'You have pending fee payments. Please pay before the due date.',
        type: 'fees',
      });
    } catch {
      // Best-effort
    }
  },

  async maybeNotifyReexam(studentId: string): Promise<void> {
    try {
      const currentSem = await semesterRepository.getCurrentSemester();
      if (!currentSem) return;

      const { windowOpensAt, windowClosesAt } =
        await reexamRepository.getSemesterWindow(currentSem.semester_id);
      const now = new Date();
      if (now < windowOpensAt || now > windowClosesAt) return;

      const { data: results } = await import('./results.service').then((m) =>
        m.resultsService.getResults(studentId, 'student', currentSem.semester_id)
      );
      const eligible = results.filter(
        (r) => r.ica >= 20 && r.tee < 40 && r.overallStatus === 'FAIL'
      );
      if (eligible.length === 0) return;

      const title = 'Re-Exam Registration Open';
      const exists = await notificationRepository.hasRecentNotification(
        studentId,
        'reexam',
        title,
        DEDUPE_HOURS
      );
      if (exists) return;

      const subjectNames = eligible.map((r) => r.subjectName).join(', ');
      const message =
        eligible.length === 1
          ? `You are eligible for re-exam in ${subjectNames}. Register before the deadline.`
          : `You are eligible for re-exam in ${subjectNames}. Register before the deadline.`;

      await notificationRepository.createNotification({
        studentId,
        title,
        message,
        type: 'reexam',
      });
    } catch {
      // Best-effort
    }
  },

  async maybeNotifyResults(_studentId: string): Promise<void> {
    // Results alerts are triggered by results.service.updateResult when admin publishes
  },
};
