import { Request } from 'express';

export type UserRole = 'student' | 'admin' | 'accounts' | 'teacher' | 'faculty';

export interface JwtPayload {
  sub: string;
  role: UserRole;
  type: 'access' | 'refresh';
  iat?: number;
  exp?: number;
}

export interface AuthUser {
  studentId?: string;
  facultyId?: number;
  role: UserRole;
  email: string;
  name: string;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
  token?: string;
  file?: Express.Multer.File;
}
