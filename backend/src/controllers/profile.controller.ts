import { Response, NextFunction } from 'express';
import { profileService } from '../services/profile.service';
import type { AuthRequest } from '../types';
import type { UpdateProfileInput, ChangePasswordInput } from '../utils/validation/profile.schemas';

export const profileController = {
  async getProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const studentId = req.user?.studentId;
      if (!studentId) {
        throw new Error('Student ID required');
      }
      const result = await profileService.getProfile(studentId);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async updateProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const studentId = req.user?.studentId;
      if (!studentId) {
        throw new Error('Student ID required');
      }
      const result = await profileService.updateProfile(
        studentId,
        req.body as UpdateProfileInput
      );
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async changePassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const studentId = req.user?.studentId;
      if (!studentId) {
        throw new Error('Student ID required');
      }
      const { oldPassword, newPassword } = req.body as ChangePasswordInput;
      const result = await profileService.changePassword(
        studentId,
        oldPassword,
        newPassword
      );
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },
};
