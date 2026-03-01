import { Response, NextFunction } from 'express';
import { facultyService } from '../services/faculty.service';
import type { AuthRequest } from '../types';
import type { MarkAttendanceInput, FacultyIcaInput } from '../utils/validation/faculty.schemas';

export const facultyController = {
  async getSubjects(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const facultyId = req.user?.facultyId;
      if (!facultyId) {
        throw new Error('Authentication required');
      }
      const result = await facultyService.getMySubjects(facultyId);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async markAttendance(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const facultyId = req.user?.facultyId;
      if (!facultyId) {
        throw new Error('Authentication required');
      }
      const result = await facultyService.markAttendance(facultyId, req.body as MarkAttendanceInput);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async getAttendanceSubjects(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const facultyId = req.user?.facultyId;
      if (!facultyId) {
        throw new Error('Authentication required');
      }
      const result = await facultyService.getAttendanceSubjects(facultyId);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async updateIcaMarks(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const facultyId = req.user?.facultyId;
      if (!facultyId) {
        throw new Error('Authentication required');
      }
      const result = await facultyService.updateIcaMarks(facultyId, req.body as FacultyIcaInput);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async getAttendanceBySubject(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const facultyId = req.user?.facultyId;
      if (!facultyId) {
        throw new Error('Authentication required');
      }
      const subjectId = parseInt(req.params.subjectId, 10);
      if (isNaN(subjectId)) {
        res.status(400).json({ message: 'Invalid subjectId' });
        return;
      }
      const result = await facultyService.getAttendanceBySubject(facultyId, subjectId);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },
};
