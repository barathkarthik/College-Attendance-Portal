import { z } from 'zod';

export const markAttendanceSchema = z.object({
  subjectId: z.coerce.number().int().positive('subjectId is required'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'),
  records: z
    .array(
      z.object({
        studentId: z.string().min(1, 'studentId is required'),
        present: z.boolean(),
      })
    )
    .min(1, 'records must be a non-empty array'),
});

export type MarkAttendanceInput = z.infer<typeof markAttendanceSchema>;

export const facultyIcaSchema = z.object({
  subjectId: z.coerce.number().int().positive('subjectId is required'),
  semesterId: z.coerce.number().int().positive('semesterId is required'),
  marks: z
    .array(
      z.object({
        studentId: z.string().min(1, 'studentId is required'),
        ica: z.number().min(0, 'ica must be >= 0').max(50, 'ica must be <= 50'),
      })
    )
    .min(1, 'marks must be a non-empty array'),
});

export type FacultyIcaInput = z.infer<typeof facultyIcaSchema>;
