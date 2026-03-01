import { Response, NextFunction } from 'express';
import { semesterService } from '../services/semester.service';
import type { AuthRequest } from '../types';
import type { CreateSemesterInput } from '../utils/validation/semester.schemas';

export const semesterController = {
  async getSemesters(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await semesterService.getSemesters();
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async getCurrentSemester(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await semesterService.getCurrentSemester();
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async createSemester(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await semesterService.createSemester(req.body as CreateSemesterInput);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },
};
