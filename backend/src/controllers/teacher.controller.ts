import { Response, NextFunction } from 'express';
import { teacherService } from '../services/teacher.service';
import type { AuthRequest } from '../types';

export const teacherController = {
  async getSubjects(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const facultyId = req.user?.facultyId;
      if (!facultyId) {
        return next(new Error('Authentication required'));
      }
      const semesterId = req.query.semesterId ? Number(req.query.semesterId) : undefined;
      const data = await teacherService.getMySubjects(facultyId, semesterId);
      res.status(200).json({ data });
    } catch (err) {
      next(err);
    }
  },

  async getStudents(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const facultyId = req.user?.facultyId;
      if (!facultyId) {
        return next(new Error('Authentication required'));
      }
      const subjectId = Number(req.query.subjectId);
      if (!subjectId || isNaN(subjectId)) {
        res.status(400).json({ message: 'subjectId is required' });
        return;
      }
      const batchId = req.query.batchId !== undefined && req.query.batchId !== ''
        ? Number(req.query.batchId)
        : undefined;
      const data = await teacherService.getStudentsForSubject(facultyId, subjectId, batchId);
      res.status(200).json({ data });
    } catch (err) {
      next(err);
    }
  },

  async getAttendance(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const facultyId = req.user?.facultyId;
      if (!facultyId) {
        return next(new Error('Authentication required'));
      }
      const subjectId = Number(req.query.subjectId);
      if (!subjectId || isNaN(subjectId)) {
        res.status(400).json({ message: 'subjectId is required' });
        return;
      }
      const batchId = req.query.batchId !== undefined && req.query.batchId !== ''
        ? Number(req.query.batchId)
        : undefined;
      const data = await teacherService.getAttendanceForSubject(facultyId, subjectId, batchId);
      res.status(200).json({ data });
    } catch (err) {
      next(err);
    }
  },

  async getResults(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const facultyId = req.user?.facultyId;
      if (!facultyId) {
        return next(new Error('Authentication required'));
      }
      const subjectId = Number(req.query.subjectId);
      if (!subjectId || isNaN(subjectId)) {
        res.status(400).json({ message: 'subjectId is required' });
        return;
      }
      const data = await teacherService.getResultsForSubject(facultyId, subjectId);
      res.status(200).json({ data });
    } catch (err) {
      next(err);
    }
  },
};
