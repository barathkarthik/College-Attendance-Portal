import { z } from 'zod';

export const firstLoginSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
  email: z.string().email('Invalid email format'),
});

export const loginSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const facultyFirstLoginSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  email: z.string().email('Invalid email format'),
});

export const facultyLoginSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  password: z.string().min(1, 'Password is required'),
});

export type FirstLoginInput = z.infer<typeof firstLoginSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type RefreshInput = z.infer<typeof refreshSchema>;
export type FacultyFirstLoginInput = z.infer<typeof facultyFirstLoginSchema>;
export type FacultyLoginInput = z.infer<typeof facultyLoginSchema>;
