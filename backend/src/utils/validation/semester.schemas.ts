import { z } from 'zod';

const ROMAN_TO_NUMBER: Record<string, number> = {
  I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8,
};

function parseSemesterNumberFromName(name: string): number | null {
  const trimmed = name.trim();
  const arabic = trimmed.match(/Semester\s+(\d+)/i);
  if (arabic) {
    const n = parseInt(arabic[1], 10);
    return n >= 1 && n <= 8 ? n : null;
  }
  const roman = trimmed.match(/Semester\s+(I{1,3}|IV|V|VI{0,3}|IIX?|VIII)/i);
  if (roman) {
    const r = roman[1].toUpperCase();
    return ROMAN_TO_NUMBER[r] ?? null;
  }
  return null;
}

export const createSemesterSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'startDate must be ISO date (YYYY-MM-DD)'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'endDate must be ISO date (YYYY-MM-DD)'),
  academicYearId: z.coerce.number().int().positive('academicYearId must be a positive integer'),
})
  .refine(
    (data) => new Date(data.endDate) > new Date(data.startDate),
    { message: 'endDate must be after startDate', path: ['endDate'] }
  )
  .refine(
    (data) => parseSemesterNumberFromName(data.name) !== null,
    { message: 'name must be like "Semester IV" or "Semester 4" (1-8)', path: ['name'] }
  );

export type CreateSemesterInput = z.infer<typeof createSemesterSchema>;

export { parseSemesterNumberFromName };
