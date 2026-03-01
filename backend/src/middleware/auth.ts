import { Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { UnauthorizedError } from '../utils/errors';
import type { AuthRequest, AuthUser } from '../types';

const extractToken = (authHeader: string | undefined): string | null => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.slice(7).trim();
};

export const extractTokenFromRequest = (req: AuthRequest): string | null => {
  const headerToken = extractToken(req.headers.authorization);
  if (headerToken) return headerToken;
  const queryToken = req.query.token;
  if (typeof queryToken === 'string' && queryToken) return queryToken;
  return null;
};

export const authenticate = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) {
      throw new UnauthorizedError('Missing or invalid authorization header');
    }
    const payload = verifyAccessToken(token);
    if (payload.type !== 'access') {
      throw new UnauthorizedError('Invalid token type');
    }
    req.token = token;
    req.user = {
      studentId: payload.role === 'student' ? payload.sub : undefined,
      facultyId: payload.role !== 'student' ? parseInt(payload.sub, 10) : undefined,
      role: payload.role,
      email: '',
      name: '',
    } as AuthUser;
    next();
  } catch (err) {
    next(err);
  }
};
