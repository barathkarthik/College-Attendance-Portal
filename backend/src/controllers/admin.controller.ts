import { Response, NextFunction } from 'express';
import { adminService } from '../services/admin.service';
import { auditService } from '../services/audit.service';
import { analyticsService } from '../services/analytics.service';
import { BadRequestError } from '../utils/errors';
import type { AuthRequest } from '../types';

export const adminController = {
  async getDashboardStats(
    _req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const result = await adminService.getDashboardStats();
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async getAuditLogs(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string, 10) || 20));
      const entityType = req.query.entityType as string | undefined;
      const result = await auditService.getAuditLogs({
        page,
        limit,
        entityType: entityType && entityType.trim() ? entityType.trim() : undefined,
      });
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async getAnalytics(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const semesterId = parseInt(req.query.semesterId as string, 10);
      if (!Number.isInteger(semesterId) || semesterId < 1) {
        throw new BadRequestError('Valid semesterId is required');
      }
      const result = await analyticsService.getAnalytics(semesterId);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async exportAttendance(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const semesterId = req.query.semesterId
        ? parseInt(req.query.semesterId as string, 10)
        : undefined;
      const csv = await analyticsService.getAttendanceCsv(
        semesterId && Number.isInteger(semesterId) ? semesterId : undefined
      );
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="attendance-export.csv"');
      res.status(200).send(csv);
    } catch (err) {
      next(err);
    }
  },

  async exportFees(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const semesterId = req.query.semesterId
        ? parseInt(req.query.semesterId as string, 10)
        : undefined;
      const csv = await analyticsService.getFeesCsv(
        semesterId && Number.isInteger(semesterId) ? semesterId : undefined
      );
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="fees-export.csv"');
      res.status(200).send(csv);
    } catch (err) {
      next(err);
    }
  },

  async exportResults(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const semesterId = req.query.semesterId
        ? parseInt(req.query.semesterId as string, 10)
        : undefined;
      const csv = await analyticsService.getResultsCsv(
        semesterId && Number.isInteger(semesterId) ? semesterId : undefined
      );
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="results-export.csv"');
      res.status(200).send(csv);
    } catch (err) {
      next(err);
    }
  },

  async exportReExam(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const semesterId = req.query.semesterId
        ? parseInt(req.query.semesterId as string, 10)
        : undefined;
      const csv = await analyticsService.getReExamCsv(
        semesterId && Number.isInteger(semesterId) ? semesterId : undefined
      );
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="reexam-export.csv"');
      res.status(200).send(csv);
    } catch (err) {
      next(err);
    }
  },
};
