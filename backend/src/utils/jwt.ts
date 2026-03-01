import jwt from 'jsonwebtoken';
import { config } from '../config';
import type { JwtPayload, UserRole } from '../types';

export const signAccessToken = (sub: string, role: UserRole): string => {
  return jwt.sign(
    { sub, role, type: 'access' } as object,
    config.jwt.secret as jwt.Secret,
    { expiresIn: config.jwt.accessExpiry as jwt.SignOptions['expiresIn'] }
  );
};

export const signRefreshToken = (sub: string, role: UserRole): string => {
  return jwt.sign(
    { sub, role, type: 'refresh' } as object,
    config.jwt.refreshSecret as jwt.Secret,
    { expiresIn: config.jwt.refreshExpiry as jwt.SignOptions['expiresIn'] }
  );
};

export const verifyAccessToken = (token: string): JwtPayload => {
  return jwt.verify(token, config.jwt.secret) as JwtPayload;
};

export const verifyRefreshToken = (token: string): JwtPayload => {
  return jwt.verify(token, config.jwt.refreshSecret) as JwtPayload;
};
