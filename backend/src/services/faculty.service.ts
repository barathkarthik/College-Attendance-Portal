import { facultyRepository } from '../repositories/faculty.repository';
import { facultyAttendanceRepository } from '../repositories/facultyAttendance.repository';
import { facultyResultsRepository } from '../repositories/facultyResults.repository';
import { BadRequestError, ForbiddenError } from '../utils/errors';
import type { MarkAttendanceInput, FacultyIcaInput } from '../utils/validation/faculty.schemas';

const SEMESTER_NAMES: Record<number, string> = {
  1: 'Semester I', 2: 'Semester II', 3: 'Semester III', 4: 'Semester IV',
  5: 'Semester V', 6: 'Semester VI', 7: 'Semester VII', 8: 'Semester VIII',
};

const ATTENDANCE_THRESHOLD = 75;

export interface FacultySubjectDto {
  subjectId: number;
  subjectName: string;
  semesterId: number;
  semesterName: string;
}

export const facultyService = {
  async getMySubjects(facultyId: number): Promise<{ data: FacultySubjectDto[] }> {
    const rows = await facultyRepository.getFacultySubjects(facultyId);
    const data: FacultySubjectDto[] = rows.map((r) => ({
      subjectId: r.subject_id,
      subjectName: r.subject_name,
      semesterId: r.semester_id,
      semesterName: SEMESTER_NAMES[r.semester_number] ?? `Semester ${r.semester_number}`,
    }));
    return { data };
  },

  async markAttendance(
    facultyId: number,
    input: MarkAttendanceInput
  ): Promise<{ success: boolean; message: string }> {
    const owns = await facultyRepository.facultyOwnsSubject(facultyId, input.subjectId);
    if (!owns) {
      throw new ForbiddenError('You do not teach this subject');
    }

    const exists = await facultyAttendanceRepository.attendanceExists(input.subjectId, input.date);
    if (exists) {
      throw new BadRequestError('Attendance already marked for this date');
    }

    await facultyAttendanceRepository.incrementAttendance(
      input.records,
      input.subjectId,
      input.date
    );

    const { auditService } = await import('./audit.service');
    await auditService.log({
      actorId: String(facultyId),
      actorRole: 'faculty',
      action: 'MARK_ATTENDANCE',
      entityType: 'attendance',
      entityId: String(input.subjectId),
      metadata: { date: input.date },
    });

    try {
      const { notificationService } = await import('./notification.service');
      for (const rec of input.records) {
        const pct = await facultyAttendanceRepository.getStudentAttendancePercentage(
          rec.studentId,
          input.subjectId
        );
        if (pct < ATTENDANCE_THRESHOLD) {
          await notificationService.pushNotificationIfNotDuplicate(
            rec.studentId,
            'Low Attendance Warning',
            `Your attendance has dropped below ${ATTENDANCE_THRESHOLD}%. Please attend classes regularly.`,
            'attendance'
          );
        }
      }
    } catch {
      // Notifications are best-effort
    }

    return { success: true, message: 'Attendance marked successfully' };
  },

  async getAttendanceSubjects(facultyId: number): Promise<{
    data: Array<{
      subjectId: number;
      subjectName: string;
      semesterId: number;
      semesterName: string;
      totalStudents: number;
      averageAttendance: number;
      below75Count: number;
    }>;
  }> {
    const rows = await facultyAttendanceRepository.getSubjectAttendanceSummary(facultyId);
    return {
      data: rows.map((r) => ({
        subjectId: r.subject_id,
        subjectName: r.subject_name,
        semesterId: r.semester_id,
        semesterName: SEMESTER_NAMES[r.semester_number] ?? `Semester ${r.semester_number}`,
        totalStudents: r.total_students,
        averageAttendance: r.average_attendance,
        below75Count: r.below75_count,
      })),
    };
  },

  async updateIcaMarks(
    facultyId: number,
    input: FacultyIcaInput
  ): Promise<{ success: boolean; message: string }> {
    const owns = await facultyRepository.facultyOwnsSubject(facultyId, input.subjectId);
    if (!owns) {
      throw new ForbiddenError('You do not teach this subject');
    }

    const { getClient } = await import('../config/database');

    function computeFinalMarks(tee: number, ica: number): number {
      const icaNormalized = (ica / 50) * 100;
      return Math.round((tee * 0.7 + icaNormalized * 0.3) * 100) / 100;
    }

    function computeOverallStatus(tee: number, ica: number): 'PASS' | 'FAIL' | 'DETENTION' {
      if (ica < 20) return 'DETENTION';
      if (tee < 40) return 'FAIL';
      return 'PASS';
    }

    function computeGrade(finalMarks: number): string {
      if (finalMarks >= 90) return 'O';
      if (finalMarks >= 80) return 'A+';
      if (finalMarks >= 70) return 'A';
      if (finalMarks >= 60) return 'B+';
      if (finalMarks >= 50) return 'B';
      if (finalMarks >= 45) return 'C';
      if (finalMarks >= 40) return 'P';
      return 'F';
    }

    const client = await getClient();
    try {
      await client.query('BEGIN');

      for (const m of input.marks) {
        const termEnd = await facultyResultsRepository.getStudentTermEnd(
          m.studentId,
          input.subjectId
        );
        const finalMarks = computeFinalMarks(termEnd, m.ica);
        const overallStatus = computeOverallStatus(termEnd, m.ica);
        const grade = computeGrade(finalMarks);
        const isPass = overallStatus === 'PASS';

        await facultyResultsRepository.updateStudentIca(
          client,
          m.studentId,
          input.subjectId,
          m.ica,
          grade,
          isPass
        );
      }

      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

    const { auditService } = await import('./audit.service');
    await auditService.log({
      actorId: String(facultyId),
      actorRole: 'faculty',
      action: 'UPDATE_ICA',
      entityType: 'result',
      entityId: String(input.subjectId),
      metadata: { semesterId: input.semesterId },
    });

    try {
      const { notificationService } = await import('./notification.service');
      for (const m of input.marks) {
        await notificationService.pushNotificationIfNotDuplicate(
          m.studentId,
          'ICA Updated',
          'Your internal assessment marks have been updated.',
          'results'
        );
      }
    } catch {
      // Notifications are best-effort
    }

    return { success: true, message: 'ICA marks updated successfully' };
  },

  async getAttendanceBySubject(facultyId: number, subjectId: number): Promise<{
    data: Array<{
      studentId: string;
      studentName: string;
      totalConducted: number;
      totalAttended: number;
      attendancePercentage: number;
      statusColor: string;
    }>;
  }> {
    const owns = await facultyRepository.facultyOwnsSubject(facultyId, subjectId);
    if (!owns) {
      throw new ForbiddenError('You do not teach this subject');
    }
    const rows = await facultyAttendanceRepository.getSubjectAttendanceDetails(subjectId);
    return {
      data: rows.map((r) => ({
        studentId: r.student_id,
        studentName: r.student_name,
        totalConducted: r.total_conducted,
        totalAttended: r.total_attended,
        attendancePercentage: r.attendance_percentage,
        statusColor: r.status_color,
      })),
    };
  },
};
