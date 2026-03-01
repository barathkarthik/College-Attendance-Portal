import { z } from 'zod';

export const registerSchema = z.object({
  subjectId: z.coerce.number().int().positive('Subject ID must be positive'),
  semesterId: z.coerce.number().int().positive('Semester ID must be positive'),
});

export const verifyPaymentSchema = z.object({
  registrationId: z.coerce.number().int().positive('Registration ID must be positive'),
  razorpayPaymentId: z.string().min(1, 'Razorpay payment ID is required'),
  razorpayOrderId: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>;
