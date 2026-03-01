import { Response, NextFunction } from 'express';
import { resultsService } from '../services/results.service';
import { BadRequestError, NotFoundError } from '../utils/errors';
import type { AuthRequest } from '../types';
import type { UpdateResultInput } from '../utils/validation/results.schemas';

export const resultsController = {
  async getResults(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new Error('User not set');
      const studentId = resultsService.resolveStudentId(
        req.user.studentId,
        req.query.studentId as string | undefined,
        req.user.role
      );
      const semesterId = req.query.semesterId
        ? parseInt(req.query.semesterId as string, 10)
        : undefined;
      const result = await resultsService.getResults(
        studentId,
        req.user.role,
        isNaN(semesterId!) ? undefined : semesterId
      );
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async getResultsBySubject(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new Error('User not set');
      const subjectId = parseInt(req.params.subjectId, 10);
      if (isNaN(subjectId)) {
        throw new BadRequestError('Invalid subject ID');
      }
      const studentId = resultsService.resolveStudentId(
        req.user.studentId,
        req.query.studentId as string | undefined,
        req.user.role
      );
      const data = await resultsService.getResultsBySubject(
        studentId,
        subjectId,
        req.user.role
      );
      if (!data) {
        throw new NotFoundError('Results not found');
      }
      res.status(200).json({ data });
    } catch (err) {
      next(err);
    }
  },

  async getMarksheetPdf(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new Error('User not set');
      const studentId = resultsService.resolveStudentId(
        req.user.studentId,
        req.query.studentId as string | undefined,
        req.user.role
      );
      const semesterId = req.query.semesterId
        ? parseInt(req.query.semesterId as string, 10)
        : undefined;
      if (!semesterId || isNaN(semesterId)) {
        throw new BadRequestError('semesterId query parameter is required');
      }
      const pdfBuffer = await resultsService.getMarksheetPdf(
        studentId,
        semesterId,
        req.user.role
      );
      const filename = `marksheet_${studentId}_sem${semesterId}.pdf`;
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', pdfBuffer.length);
      res.send(pdfBuffer);
    } catch (err) {
      next(err);
    }
  },

  async updateResult(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const actor = req.user
        ? { id: req.user.studentId ?? String(req.user.facultyId), role: req.user.role }
        : undefined;
      const data = await resultsService.updateResult(
        req.body as UpdateResultInput,
        actor
      );
      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
};
