import { query, getClient } from '../config/database';
import { NotFoundError } from '../utils/errors';

export interface AcademicYearRow {
  academic_year_id: number;
  year_label: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
}

export interface CreateAcademicYearInput {
  yearLabel: string;
  startDate: string;
  endDate: string;
}

export function rowToAcademicYearDto(
  row: AcademicYearRow
): { id: number; name: string; startDate: string; endDate: string; isActive: boolean } {
  return {
    id: row.academic_year_id,
    name: row.year_label,
    startDate: row.start_date,
    endDate: row.end_date,
    isActive: row.is_current,
  };
}

export const academicYearRepository = {
  async getAllAcademicYears(): Promise<AcademicYearRow[]> {
    return query<AcademicYearRow>(
      `SELECT academic_year_id, year_label, start_date, end_date, is_current
       FROM academic_years
       ORDER BY start_date DESC`
    );
  },

  async getAcademicYearById(id: number): Promise<AcademicYearRow | null> {
    const rows = await query<AcademicYearRow>(
      `SELECT academic_year_id, year_label, start_date, end_date, is_current
       FROM academic_years
       WHERE academic_year_id = $1`,
      [id]
    );
    return rows[0] ?? null;
  },

  async getCurrentAcademicYear(): Promise<AcademicYearRow | null> {
    const rows = await query<AcademicYearRow>(
      `SELECT academic_year_id, year_label, start_date, end_date, is_current
       FROM academic_years
       WHERE is_current = TRUE
       LIMIT 1`
    );
    return rows[0] ?? null;
  },

  async createAcademicYear(data: CreateAcademicYearInput): Promise<AcademicYearRow> {
    const rows = await query<AcademicYearRow>(
      `INSERT INTO academic_years (year_label, start_date, end_date)
       VALUES ($1, $2, $3)
       RETURNING academic_year_id, year_label, start_date, end_date, is_current`,
      [data.yearLabel, data.startDate, data.endDate]
    );
    if (rows.length === 0) throw new NotFoundError('Failed to create academic year');
    return rows[0];
  },

  async activateAcademicYear(id: number): Promise<AcademicYearRow> {
    const client = await getClient();
    try {
      await client.query('BEGIN');

      await client.query(
        `UPDATE academic_years SET is_current = FALSE, updated_at = NOW()`
      );

      const result = await client.query<AcademicYearRow>(
        `UPDATE academic_years
         SET is_current = TRUE, updated_at = NOW()
         WHERE academic_year_id = $1
         RETURNING academic_year_id, year_label, start_date, end_date, is_current`,
        [id]
      );

      if (result.rows.length === 0) {
        await client.query('ROLLBACK');
        throw new NotFoundError('Academic year not found');
      }

      await client.query('COMMIT');
      return result.rows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },
};
