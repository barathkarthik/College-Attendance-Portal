import { Response, NextFunction } from 'express';
import { feesService } from '../services/fees.service';
import { BadRequestError } from '../utils/errors';
import type { AuthRequest } from '../types';
import type { AssignFeeInput, PayFeeInput } from '../utils/validation/fees.schemas';

export const feesController = {
  async getFees(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new Error('User not set');
      const semesterId = req.query.semesterId
        ? parseInt(req.query.semesterId as string, 10)
        : undefined;
      const studentId = req.query.studentId as string | undefined;
      const result = await feesService.getStudentFees(
        req.user.studentId ?? '',
        req.user.role,
        studentId,
        isNaN(semesterId!) ? undefined : semesterId
      );
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async getHistory(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new Error('User not set');
      const studentId = req.query.studentId as string | undefined;
      const result = await feesService.getFeeHistory(
        req.user.studentId ?? '',
        req.user.role,
        studentId
      );
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async assignFee(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const actor = req.user
        ? { id: req.user.studentId ?? String(req.user.facultyId), role: req.user.role }
        : undefined;
      const result = await feesService.assignFee(req.body as AssignFeeInput, actor);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },

  async payFee(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user?.studentId) throw new Error('Student ID required');
      const result = await feesService.payFee(req.user.studentId, req.body as PayFeeInput);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async getReceipt(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new Error('User not set');
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) throw new BadRequestError('Invalid receipt ID');
      const result = await feesService.getReceipt(
        id,
        req.user.studentId ?? '',
        req.user.role
      );
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async getUnpaidList(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const semesterId = req.query.semesterId
        ? parseInt(req.query.semesterId as string, 10)
        : undefined;
      const result = await feesService.getUnpaidList(
        isNaN(semesterId!) ? undefined : semesterId
      );
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async getFeeTypes(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await feesService.getFeeTypes();
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async runOverdueCheck(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await feesService.autoMarkOverdue();
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },
};
