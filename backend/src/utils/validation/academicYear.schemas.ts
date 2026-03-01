import { z } from 'zod';

export const createAcademicYearSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Name is required')
      .regex(/^\d{4}-\d{4}$/, 'name must be format "2025-2026"'),
    startDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'startDate must be ISO date (YYYY-MM-DD)'),
    endDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'endDate must be ISO date (YYYY-MM-DD)'),
  })
  .refine(
    (data) => new Date(data.endDate) > new Date(data.startDate),
    { message: 'endDate must be after startDate', path: ['endDate'] }
  );

export type CreateAcademicYearInput = z.infer<typeof createAcademicYearSchema>;
