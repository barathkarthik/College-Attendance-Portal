import { z } from 'zod';

export const updateAttendanceSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
  subjectId: z.coerce.number().int().positive('Subject ID must be positive'),
  batchId: z.coerce.number().int().positive().nullable().optional(),
  totalConducted: z.coerce.number().int().min(0, 'Total conducted must be non-negative'),
  totalAttended: z.coerce.number().int().min(0, 'Total attended must be non-negative'),
}).refine(
  (data) => data.totalAttended <= data.totalConducted,
  { message: 'Total attended cannot exceed total conducted', path: ['totalAttended'] }
);

export type UpdateAttendanceInput = z.infer<typeof updateAttendanceSchema>;
