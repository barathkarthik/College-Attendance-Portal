import { Response, NextFunction } from 'express';
import { academicYearService } from '../services/academicYear.service';
import { BadRequestError } from '../utils/errors';
import type { AuthRequest } from '../types';
import type { CreateAcademicYearInput } from '../utils/validation/academicYear.schemas';

export const academicYearController = {
  async getAcademicYears(
    _req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const result = await academicYearService.getAcademicYears();
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async getCurrentAcademicYear(
    _req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const result = await academicYearService.getCurrentAcademicYear();
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async createAcademicYear(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const result = await academicYearService.createAcademicYear(
        req.body as CreateAcademicYearInput
      );
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },

  async activateAcademicYear(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id) || id < 1) {
        throw new BadRequestError('Invalid academic year ID');
      }
      const actor = req.user
        ? { id: req.user.studentId ?? String(req.user.facultyId), role: req.user.role }
        : undefined;
      const result = await academicYearService.activateAcademicYear(id, actor);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },
};
