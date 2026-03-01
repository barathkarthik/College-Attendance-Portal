import { z } from 'zod';

export const updateResultSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
  subjectId: z.coerce.number().int().positive('Subject ID must be positive'),
  componentId: z.coerce.number().int().positive('Component ID must be positive'),
  marksObtained: z.coerce.number().min(0, 'Marks obtained must be non-negative'),
  maximumMarks: z.coerce.number().positive('Maximum marks must be positive'),
  grade: z.string().max(5).nullable().optional(),
  isPass: z.boolean().nullable().optional(),
}).refine(
  (data) => data.marksObtained <= data.maximumMarks,
  { message: 'Marks obtained cannot exceed maximum marks', path: ['marksObtained'] }
);

export type UpdateResultInput = z.infer<typeof updateResultSchema>;
