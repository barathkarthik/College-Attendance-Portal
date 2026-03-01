import { Response, NextFunction } from 'express';
import type { AuthRequest } from '../types';

// TODO: Implement timetable controller
// GET /timetable/semester, GET /timetable/exam

export const timetableController = {
  async getSemesterTimetable(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      // TODO: Implement
      res.status(200).json({ data: [] });
    } catch (err) {
      next(err);
    }
  },

  async getExamTimetable(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      // TODO: Implement
      res.status(200).json({ data: [] });
    } catch (err) {
      next(err);
    }
  },
};
