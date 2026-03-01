import { Response, NextFunction } from 'express';
import { notificationService } from '../services/notification.service';
import { BadRequestError, ForbiddenError } from '../utils/errors';
import type { AuthRequest } from '../types';

export const notificationController = {
  async getNotifications(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user?.studentId) {
        throw new ForbiddenError('Student access required');
      }
      const result = await notificationService.getNotifications(req.user.studentId);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async markAsRead(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user?.studentId) {
        throw new ForbiddenError('Student access required');
      }
      const id = parseInt(req.params.id, 10);
      if (isNaN(id) || id < 1) {
        throw new BadRequestError('Invalid notification ID');
      }
      const result = await notificationService.markAsRead(id, req.user.studentId);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async getUnreadCount(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user?.studentId) {
        throw new ForbiddenError('Student access required');
      }
      const result = await notificationService.getUnreadCount(req.user.studentId);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },
};
