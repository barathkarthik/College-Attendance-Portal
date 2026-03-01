import { Response, NextFunction } from 'express';
import { attendanceService } from '../services/attendance.service';
import { BadRequestError, NotFoundError } from '../utils/errors';
import type { AuthRequest } from '../types';
import type { UpdateAttendanceInput } from '../utils/validation/attendance.schemas';

export const attendanceController = {
  async getAttendance(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new Error('User not set');
      const studentId = attendanceService.resolveStudentId(
        req.user.studentId,
        req.query.studentId as string | undefined,
        req.user.role
      );
      const semesterId = req.query.semesterId
        ? parseInt(req.query.semesterId as string, 10)
        : undefined;
      const result = await attendanceService.getAttendance(
        studentId,
        req.user.role,
        isNaN(semesterId!) ? undefined : semesterId
      );
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async getAttendanceBySubject(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new Error('User not set');
      const subjectId = parseInt(req.params.subjectId, 10);
      if (isNaN(subjectId)) {
        return next(new BadRequestError('Invalid subject ID'));
      }
      const studentId = attendanceService.resolveStudentId(
        req.user.studentId,
        req.query.studentId as string | undefined,
        req.user.role
      );
      const data = await attendanceService.getAttendanceBySubject(
        studentId,
        subjectId,
        req.user.role
      );
      if (!data) {
        throw new NotFoundError('Attendance record not found');
      }
      res.status(200).json({ data });
    } catch (err) {
      next(err);
    }
  },

  async updateAttendance(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const actor = req.user
        ? { id: req.user.studentId ?? String(req.user.facultyId), role: req.user.role }
        : undefined;
      const data = await attendanceService.updateAttendance(
        req.body as UpdateAttendanceInput,
        actor
      );
      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
};
