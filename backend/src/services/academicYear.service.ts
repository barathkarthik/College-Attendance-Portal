import {
  academicYearRepository,
  rowToAcademicYearDto,
} from '../repositories/academicYear.repository';
import { NotFoundError } from '../utils/errors';
import type { UserRole } from '../types';
import type { CreateAcademicYearInput } from '../utils/validation/academicYear.schemas';

export const academicYearService = {
  async getAcademicYears(): Promise<{
    data: Array<{
      id: number;
      name: string;
      startDate: string;
      endDate: string;
      isActive: boolean;
    }>;
  }> {
    const rows = await academicYearRepository.getAllAcademicYears();
    return { data: rows.map(rowToAcademicYearDto) };
  },

  async getCurrentAcademicYear(): Promise<{
    data: {
      id: number;
      name: string;
      startDate: string;
      endDate: string;
      isActive: boolean;
    } | null;
  }> {
    const row = await academicYearRepository.getCurrentAcademicYear();
    if (!row) return { data: null };
    return { data: rowToAcademicYearDto(row) };
  },

  async createAcademicYear(input: CreateAcademicYearInput): Promise<{
    data: {
      id: number;
      name: string;
      startDate: string;
      endDate: string;
      isActive: boolean;
    };
  }> {
    const row = await academicYearRepository.createAcademicYear({
      yearLabel: input.name,
      startDate: input.startDate,
      endDate: input.endDate,
    });
    return { data: rowToAcademicYearDto(row) };
  },

  async activateAcademicYear(
    id: number,
    actor?: { id: string; role: UserRole }
  ): Promise<{
    data: {
      id: number;
      name: string;
      startDate: string;
      endDate: string;
      isActive: boolean;
    };
  }> {
    const existing = await academicYearRepository.getAcademicYearById(id);
    if (!existing) throw new NotFoundError('Academic year not found');

    const row = await academicYearRepository.activateAcademicYear(id);
    if (actor) {
      const { auditService } = await import('./audit.service');
      await auditService.log({
        actorId: actor.id,
        actorRole: actor.role,
        action: 'ACTIVATE_ACADEMIC_YEAR',
        entityType: 'academic_year',
        entityId: String(id),
        metadata: { name: row.year_label },
      });
    }
    return { data: rowToAcademicYearDto(row) };
  },
};
