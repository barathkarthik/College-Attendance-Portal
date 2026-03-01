import { Response, NextFunction } from 'express';
import { fileService } from '../services/file.service';
import { BadRequestError } from '../utils/errors';
import type { AuthRequest } from '../types';

export const fileController = {
  async uploadProfilePhoto(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const studentId = req.user?.studentId;
      if (!studentId) throw new Error('Student ID required');
      const file = req.file;
      if (!file) throw new BadRequestError('No file uploaded');
      const result = await fileService.saveProfilePhoto(studentId, file.filename);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async uploadReceipt(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const studentId = req.user?.studentId;
      if (!studentId) throw new Error('Student ID required');
      const paymentId = parseInt(req.body.paymentId, 10);
      if (isNaN(paymentId)) throw new BadRequestError('paymentId is required');
      const file = req.file;
      if (!file) throw new BadRequestError('No file uploaded');
      const result = await fileService.saveReceipt(studentId, paymentId, file.filename);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async uploadMarksheet(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const studentId = req.body.studentId as string;
      const semesterId = parseInt(req.body.semesterId, 10);
      if (!studentId || isNaN(semesterId)) {
        throw new BadRequestError('studentId and semesterId are required');
      }
      const file = req.file;
      if (!file) throw new BadRequestError('No file uploaded');
      const result = await fileService.saveMarksheet(studentId, semesterId, file.filename);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async getFile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const filename = req.params.filename;
      const userId = req.user?.studentId ?? String(req.user?.facultyId ?? '');
      const role = req.user?.role ?? 'student';
      const fullPath = await fileService.getFilePath(filename, userId, role);

      const mimeMap: Record<string, string> = {
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        png: 'image/png',
        pdf: 'application/pdf',
      };
      const ext = filename.split('.').pop()?.toLowerCase() ?? '';
      const contentType = mimeMap[ext] ?? 'application/octet-stream';

      res.setHeader('Content-Type', contentType);
      res.sendFile(fullPath);
    } catch (err) {
      next(err);
    }
  },
};
