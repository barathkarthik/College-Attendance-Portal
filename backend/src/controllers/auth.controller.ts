import { Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { UnauthorizedError } from '../utils/errors';
import type { AuthRequest } from '../types';
import type {
  FirstLoginInput,
  LoginInput,
  FacultyFirstLoginInput,
  FacultyLoginInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  RefreshInput,
} from '../utils/validation/auth.schemas';

export const authController = {
  async firstLogin(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.firstLogin(req.body as FirstLoginInput);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async login(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.login(req.body as LoginInput);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async facultyFirstLogin(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.facultyFirstLogin(req.body as FacultyFirstLoginInput);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async facultyLogin(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.facultyLogin(req.body as FacultyLoginInput);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async forgotPassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.forgotPassword(req.body as ForgotPasswordInput);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async resetPassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.resetPassword(req.body as ResetPasswordInput);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async refresh(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.refresh(req.body as RefreshInput);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async me(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        return next(new UnauthorizedError('Authentication required'));
      }
      const sub = req.user.studentId ?? String(req.user.facultyId);
      const user = await authService.getMe(sub, req.user.role);
      res.status(200).json({ user });
    } catch (err) {
      next(err);
    }
  },
};
