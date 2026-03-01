import { Response, NextFunction } from 'express';
import { ForbiddenError } from '../utils/errors';
import type { AuthRequest, UserRole } from '../types';

export const requireRoles = (...allowedRoles: UserRole[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ForbiddenError('Authentication required'));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(new ForbiddenError(`Access denied. Required role: ${allowedRoles.join(' or ')}`));
      return;
    }
    next();
  };
};
