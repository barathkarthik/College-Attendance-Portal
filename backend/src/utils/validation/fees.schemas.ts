import { z } from 'zod';

export const assignFeeSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
  feeTypeId: z.coerce.number().int().positive('Invalid fee type'),
  semesterId: z.coerce.number().int().positive('Invalid semester'),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'dueDate must be YYYY-MM-DD'),
  amount: z.coerce.number().positive('Amount must be positive'),
});

export const payFeeSchema = z.object({
  studentFeeId: z.coerce.number().int().positive('Invalid student fee ID'),
  amount: z.coerce.number().positive('Amount must be positive'),
  paymentMethod: z.string().min(1).default('online'),
  transactionId: z.string().optional().nullable(),
});

export type AssignFeeInput = z.infer<typeof assignFeeSchema>;
export type PayFeeInput = z.infer<typeof payFeeSchema>;
