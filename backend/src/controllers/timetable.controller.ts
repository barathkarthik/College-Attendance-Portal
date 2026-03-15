import { Response, NextFunction } from 'express';
import { timetableRepository } from '../repositories/timetable.repository';
import type { AuthRequest } from '../types';

export const timetableController = {
  async getSemesterTimetable(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const studentId = req.user!.studentId as string;
      const semesterId = req.query.semesterId ? parseInt(req.query.semesterId as string, 10) : undefined;
      const data = await timetableRepository.getSemesterTimetable(studentId, semesterId);
      res.status(200).json({ data });
    } catch (err) {
      next(err);
    }
  },

  async getExamTimetable(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const studentId = req.user!.studentId as string;
      const semesterId = req.query.semesterId ? parseInt(req.query.semesterId as string, 10) : undefined;
      const data = await timetableRepository.getExamTimetable(studentId, semesterId);
      res.status(200).json({ data });
    } catch (err) {
      next(err);
    }
  },
};
