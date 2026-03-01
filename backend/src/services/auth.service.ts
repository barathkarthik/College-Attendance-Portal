import bcrypt from 'bcrypt';
import { authRepository } from '../repositories/auth.repository';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import {
  NotFoundError,
  BadRequestError,
  UnauthorizedError,
} from '../utils/errors';
import type { UserRole } from '../types';
import type {
  FirstLoginInput,
  LoginInput,
  FacultyFirstLoginInput,
  FacultyLoginInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  RefreshInput,
} from '../utils/validation/auth.schemas';

const SALT_ROUNDS = 10;

export interface AuthUserResponse {
  studentId?: string;
  facultyId?: number;
  name: string;
  email: string;
  role: UserRole;
  semester?: { semesterId: number; semesterNumber: number };
  branch?: { branchId: number; branchName: string };
}

export const authService = {
  async firstLogin(input: FirstLoginInput): Promise<{ success: boolean; message: string }> {
    const student = await authRepository.findStudentByIdAndEmail(input.studentId, input.email);
    if (!student) {
      throw new NotFoundError('Student not found');
    }
    if (student.password_hash) {
      throw new BadRequestError('Already registered. Please login with your password.');
    }
    const tempPassword = this.generateTempPassword();
    const passwordHash = await bcrypt.hash(tempPassword, SALT_ROUNDS);
    await authRepository.updateStudentPassword(student.student_id, passwordHash);
    // TODO: Send email with tempPassword to student.email
    // For now, in development, we could log it - but never in production
    if (process.env.NODE_ENV === 'development') {
      console.log(`[DEV] Temp password for ${student.email}: ${tempPassword}`);
    }
    return {
      success: true,
      message: 'Password sent to your college email',
    };
  },

  async login(input: LoginInput): Promise<{
    success: boolean;
    token: string;
    refreshToken: string;
    user: AuthUserResponse;
  }> {
    const student = await authRepository.findStudentById(input.studentId);
    if (!student) {
      throw new UnauthorizedError('Invalid credentials');
    }
    if (!student.password_hash) {
      throw new BadRequestError('Please complete first-time login first');
    }
    const valid = await bcrypt.compare(input.password, student.password_hash);
    if (!valid) {
      throw new UnauthorizedError('Invalid credentials');
    }
    const role: UserRole = 'student';
    const token = signAccessToken(student.student_id, role);
    const refreshToken = signRefreshToken(student.student_id, role);
    const user: AuthUserResponse = {
      studentId: student.student_id,
      name: student.name,
      email: student.email,
      role,
      // TODO: Fetch semester and branch details if needed
    };
    return { success: true, token, refreshToken, user };
  },

  async facultyFirstLogin(input: FacultyFirstLoginInput): Promise<{ success: boolean; message: string }> {
    const faculty = await authRepository.findFacultyByEmployeeIdAndEmail(input.employeeId, input.email);
    if (!faculty) {
      throw new NotFoundError('Faculty not found');
    }
    if (faculty.password_hash) {
      throw new BadRequestError('Already registered. Please login with your password.');
    }
    const tempPassword = this.generateTempPassword();
    const passwordHash = await bcrypt.hash(tempPassword, SALT_ROUNDS);
    await authRepository.updateFacultyPassword(faculty.faculty_id, passwordHash);
    if (process.env.NODE_ENV === 'development') {
      console.log(`[DEV] Temp password for ${faculty.email}: ${tempPassword}`);
    }
    return {
      success: true,
      message: 'Password sent to your college email',
    };
  },

  async facultyLogin(input: FacultyLoginInput): Promise<{
    success: boolean;
    token: string;
    refreshToken: string;
    user: AuthUserResponse;
  }> {
    const faculty = await authRepository.findFacultyByEmployeeId(input.employeeId);
    if (!faculty) {
      throw new UnauthorizedError('Invalid credentials');
    }
    if (!faculty.password_hash) {
      throw new BadRequestError('Please complete first-time login first');
    }
    const valid = await bcrypt.compare(input.password, faculty.password_hash);
    if (!valid) {
      throw new UnauthorizedError('Invalid credentials');
    }
    const role = faculty.role as UserRole;
    const token = signAccessToken(String(faculty.faculty_id), role);
    const refreshToken = signRefreshToken(String(faculty.faculty_id), role);
    const user: AuthUserResponse = {
      facultyId: faculty.faculty_id,
      name: faculty.name,
      email: faculty.email,
      role,
    };
    return { success: true, token, refreshToken, user };
  },

  async forgotPassword(_input: ForgotPasswordInput): Promise<{ success: boolean; message: string }> {
    // TODO: Implement - find student, generate reset token, send email
    const student = await authRepository.findStudentById(_input.studentId);
    if (!student) {
      throw new NotFoundError('Student not found');
    }
    // TODO: Store reset token, send email
    return {
      success: true,
      message: 'Reset link sent to your college email',
    };
  },

  async resetPassword(_input: ResetPasswordInput): Promise<{ success: boolean; message: string }> {
    // TODO: Implement - verify token, update password
    throw new BadRequestError('Password reset not implemented yet');
  },

  async refresh(input: RefreshInput): Promise<{ token: string; refreshToken: string }> {
    const payload = verifyRefreshToken(input.refreshToken);
    if (payload.type !== 'refresh') {
      throw new UnauthorizedError('Invalid token type');
    }
    let exists = false;
    if (payload.role === 'student') {
      const student = await authRepository.findStudentById(payload.sub);
      exists = !!student;
    } else {
      const faculty = await authRepository.findFacultyById(parseInt(payload.sub, 10));
      exists = !!faculty;
    }
    if (!exists) {
      throw new UnauthorizedError('User no longer exists');
    }
    const token = signAccessToken(payload.sub, payload.role);
    const refreshToken = signRefreshToken(payload.sub, payload.role);
    return { token, refreshToken };
  },

  async getMe(sub: string, role: UserRole): Promise<AuthUserResponse> {
    if (role === 'student') {
      const student = await authRepository.findStudentById(sub);
      if (!student) {
        throw new NotFoundError('User not found');
      }
      return {
        studentId: student.student_id,
        name: student.name,
        email: student.email,
        role: 'student',
      };
    }
    const faculty = await authRepository.findFacultyById(parseInt(sub, 10));
    if (!faculty) {
      throw new NotFoundError('User not found');
    }
    return {
      facultyId: faculty.faculty_id,
      name: faculty.name,
      email: faculty.email,
      role: faculty.role as UserRole,
    };
  },

  generateTempPassword(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let result = '';
    for (let i = 0; i < 10; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },
};
