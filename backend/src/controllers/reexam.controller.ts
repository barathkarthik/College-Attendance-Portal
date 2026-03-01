import { Response, NextFunction } from 'express';
import { reexamService } from '../services/reexam.service';
import { BadRequestError } from '../utils/errors';
import type { AuthRequest } from '../types';
import type { RegisterInput, VerifyPaymentInput } from '../utils/validation/reexam.schemas';

export const reexamController = {
  async getEligibility(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user?.studentId) throw new Error('Student ID required');
      const semesterId = req.query.semesterId
        ? parseInt(req.query.semesterId as string, 10)
        : undefined;
      if (!semesterId || isNaN(semesterId)) {
        throw new BadRequestError('semesterId query parameter is required');
      }
      const result = await reexamService.getEligibility(
        req.user.studentId,
        semesterId
      );
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async register(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user?.studentId) throw new Error('Student ID required');
      const result = await reexamService.register(
        req.user.studentId,
        req.body as RegisterInput
      );
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async verifyPayment(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user?.studentId) throw new Error('Student ID required');
      const result = await reexamService.verifyPayment(
        req.user.studentId,
        req.body as VerifyPaymentInput
      );
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async getStatus(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user?.studentId) throw new Error('Student ID required');
      const semesterId = req.query.semesterId
        ? parseInt(req.query.semesterId as string, 10)
        : undefined;
      const result = await reexamService.getStatus(
        req.user.studentId,
        isNaN(semesterId!) ? undefined : semesterId
      );
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async paymentWebhook(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      // TODO: Verify Razorpay signature and process webhook
      res.status(200).send();
    } catch (err) {
      next(err);
    }
  },
};
