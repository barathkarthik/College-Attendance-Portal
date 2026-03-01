import { attendanceRepository } from '../repositories/attendance.repository';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors';
import type { UserRole } from '../types';
import type { UpdateAttendanceInput } from '../utils/validation/attendance.schemas';

export interface AttendanceItem {
  subjectId: number;
  subjectName: string;
  totalConducted: number;
  totalAttended: number;
  totalMissed: number;
  attendancePercentage: number;
  statusColor: 'red' | 'yellow' | 'green' | 'unknown';
  canMissCount: number | null;
  attendanceThreshold?: number;
}

export interface AttendanceDetail extends AttendanceItem {
  attendanceThreshold: number;
  semesterId: number;
}

function computeDerivedFields(
  totalConducted: number,
  totalAttended: number,
  attendanceThreshold: number
): {
  totalMissed: number;
  attendancePercentage: number;
  statusColor: 'red' | 'yellow' | 'green' | 'unknown';
  canMissCount: number | null;
} {
  const totalMissed = totalConducted - totalAttended;
  const attendancePercentage =
    totalConducted === 0 ? 0 : Math.round((totalAttended / totalConducted) * 10000) / 100;
  const canMissCount =
    totalConducted === 0
      ? null
      : Math.max(0, Math.floor(totalAttended / 0.75 - totalConducted));
  let statusColor: 'red' | 'yellow' | 'green' | 'unknown' = 'unknown';
  if (totalConducted > 0) {
    if (attendancePercentage <= 79) statusColor = 'red';
    else if (attendancePercentage === 80) statusColor = 'yellow';
    else statusColor = 'green';
  }
  return { totalMissed, attendancePercentage, statusColor, canMissCount };
}

function aggregateRows(rows: import('../repositories/attendance.repository').AttendanceDashboardRow[]): AttendanceItem[] {
  const bySubject = new Map<number, { name: string; conducted: number; attended: number; threshold: number }>();
  for (const row of rows) {
    const existing = bySubject.get(row.subject_id);
    const threshold = Number(row.attendance_threshold) || 75;
    if (existing) {
      existing.conducted += Number(row.total_conducted);
      existing.attended += Number(row.total_attended);
    } else {
      bySubject.set(row.subject_id, {
        name: row.subject_name,
        conducted: Number(row.total_conducted),
        attended: Number(row.total_attended),
        threshold,
      });
    }
  }
  return Array.from(bySubject.entries()).map(([subjectId, agg]) => {
    const derived = computeDerivedFields(agg.conducted, agg.attended, agg.threshold);
    return {
      subjectId,
      subjectName: agg.name,
      totalConducted: agg.conducted,
      totalAttended: agg.attended,
      totalMissed: derived.totalMissed,
      attendancePercentage: derived.attendancePercentage,
      statusColor: derived.statusColor,
      canMissCount: derived.canMissCount,
      attendanceThreshold: agg.threshold,
    };
  });
}

export const attendanceService = {
  async getAttendance(
    studentId: string,
    _requestingRole: UserRole,
    semesterId?: number
  ): Promise<{ data: AttendanceItem[]; overallPercentage: number }> {
    const rows = await attendanceRepository.getFromDashboard(studentId, semesterId);
    const data = aggregateRows(rows);
    let totalConducted = 0;
    let totalAttended = 0;
    for (const item of data) {
      totalConducted += item.totalConducted;
      totalAttended += item.totalAttended;
    }
    const overallPercentage =
      totalConducted === 0 ? 0 : Math.round((totalAttended / totalConducted) * 10000) / 100;
    return { data, overallPercentage };
  },

  async getAttendanceBySubject(
    studentId: string,
    subjectId: number,
    _requestingRole: UserRole
  ): Promise<AttendanceDetail | null> {
    const rows = await attendanceRepository.getBySubjectFromDashboard(studentId, subjectId);
    if (rows.length === 0) return null;
    const aggregated = aggregateRows(rows);
    const item = aggregated.find((a) => a.subjectId === subjectId);
    if (!item) return null;
    return {
      ...item,
      attendanceThreshold: item.attendanceThreshold ?? 75,
      semesterId: rows[0].semester_id,
    };
  },

  async updateAttendance(
    input: UpdateAttendanceInput,
    actor?: { id: string; role: UserRole }
  ): Promise<AttendanceItem> {
    if ((actor?.role === 'teacher' || actor?.role === 'faculty') && actor.id) {
      const { teacherService } = await import('./teacher.service');
      await teacherService.verifyTeacherOwnsSubject(parseInt(actor.id, 10), input.subjectId);
    }
    const batchId = input.batchId ?? null;
    await attendanceRepository.upsertAttendance(
      input.studentId,
      input.subjectId,
      batchId,
      input.totalConducted,
      input.totalAttended
    );
    const rows = await attendanceRepository.getFromDashboard(input.studentId);
    const filtered = rows.filter((r) => r.subject_id === input.subjectId);
    const aggregated = aggregateRows(filtered);
    const item = aggregated.find((a) => a.subjectId === input.subjectId);
    if (!item) {
      throw new NotFoundError('Attendance record not found after update');
    }
    if (item.attendancePercentage < 75 && item.totalConducted > 0) {
      const { notificationService } = await import('./notification.service');
      await notificationService.pushNotificationIfNotDuplicate(
        input.studentId,
        'Low Attendance Warning',
        `Your attendance in ${item.subjectName} is below 75%.`,
        'attendance'
      );
    }
    if (actor) {
      const { auditService } = await import('./audit.service');
      await auditService.log({
        actorId: actor.id,
        actorRole: actor.role,
        action: 'UPDATE_ATTENDANCE',
        entityType: 'attendance',
        entityId: `${input.studentId}:${input.subjectId}`,
        metadata: {
          totalConducted: input.totalConducted,
          totalAttended: input.totalAttended,
          batchId: input.batchId,
        },
      });
    }
    return item;
  },

  resolveStudentId(
    userStudentId: string | undefined,
    queryStudentId: string | undefined,
    role: UserRole
  ): string {
    if (role === 'student') {
      if (!userStudentId) throw new ForbiddenError('Student ID required');
      if (queryStudentId && queryStudentId !== userStudentId) {
        throw new ForbiddenError('Students can only view their own attendance');
      }
      return userStudentId;
    }
    if (role === 'admin' || role === 'teacher' || role === 'faculty') {
      const resolved = queryStudentId ?? userStudentId;
      if (!resolved) throw new BadRequestError('studentId query parameter required');
      return resolved;
    }
    throw new ForbiddenError('Access denied');
  },
};
