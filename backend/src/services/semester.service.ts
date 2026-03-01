import { semesterRepository, rowToSemesterDto } from '../repositories/semester.repository';
import { BadRequestError, NotFoundError } from '../utils/errors';
import type { CreateSemesterInput } from '../utils/validation/semester.schemas';
import { parseSemesterNumberFromName } from '../utils/validation/semester.schemas';

export const semesterService = {
  async getSemesters(): Promise<{ data: Array<{ id: number; name: string; startDate: string; endDate: string }> }> {
    const rows = await semesterRepository.getAllSemesters();
    return { data: rows.map(rowToSemesterDto) };
  },

  async getCurrentSemester(): Promise<{ data: { id: number; name: string; startDate: string; endDate: string } } | { data: null }> {
    const row = await semesterRepository.getCurrentSemester();
    if (!row) return { data: null };
    return { data: rowToSemesterDto(row) };
  },

  async createSemester(input: CreateSemesterInput): Promise<{ data: { id: number; name: string; startDate: string; endDate: string } }> {
    const semesterNumber = parseSemesterNumberFromName(input.name);
    if (semesterNumber === null) {
      throw new BadRequestError('name must be like "Semester IV" or "Semester 4" (1-8)');
    }
    const row = await semesterRepository.createSemester({
      academicYearId: input.academicYearId,
      semesterNumber,
      startDate: input.startDate,
      endDate: input.endDate,
    });
    return { data: rowToSemesterDto(row) };
  },
};
