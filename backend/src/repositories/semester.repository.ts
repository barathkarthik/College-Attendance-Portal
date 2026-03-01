import { query } from '../config/database';
import { NotFoundError } from '../utils/errors';

export interface SemesterRow {
  semester_id: number;
  academic_year_id: number;
  semester_number: number;
  start_date: string;
  end_date: string;
}

export interface CreateSemesterInput {
  academicYearId: number;
  semesterNumber: number;
  startDate: string;
  endDate: string;
}

const SEMESTER_NAMES: Record<number, string> = {
  1: 'Semester I',
  2: 'Semester II',
  3: 'Semester III',
  4: 'Semester IV',
  5: 'Semester V',
  6: 'Semester VI',
  7: 'Semester VII',
  8: 'Semester VIII',
};

export function semesterNumberToName(n: number): string {
  return SEMESTER_NAMES[n] ?? `Semester ${n}`;
}

export function rowToSemesterDto(row: SemesterRow): { id: number; name: string; startDate: string; endDate: string } {
  return {
    id: row.semester_id,
    name: semesterNumberToName(row.semester_number),
    startDate: row.start_date,
    endDate: row.end_date,
  };
}

export const semesterRepository = {
  async getAllSemesters(): Promise<SemesterRow[]> {
    return query<SemesterRow>(
      `SELECT semester_id, academic_year_id, semester_number, start_date, end_date
       FROM semesters
       ORDER BY start_date DESC`
    );
  },

  async getSemesterById(id: number): Promise<SemesterRow | null> {
    const rows = await query<SemesterRow>(
      `SELECT semester_id, academic_year_id, semester_number, start_date, end_date
       FROM semesters
       WHERE semester_id = $1`,
      [id]
    );
    return rows[0] ?? null;
  },

  async getCurrentSemester(): Promise<SemesterRow | null> {
    const rows = await query<SemesterRow>(
      `SELECT semester_id, academic_year_id, semester_number, start_date, end_date
       FROM semesters
       WHERE CURRENT_DATE BETWEEN start_date AND end_date
       ORDER BY start_date DESC
       LIMIT 1`
    );
    return rows[0] ?? null;
  },

  async createSemester(data: CreateSemesterInput): Promise<SemesterRow> {
    const rows = await query<SemesterRow>(
      `INSERT INTO semesters (academic_year_id, semester_number, start_date, end_date)
       VALUES ($1, $2, $3, $4)
       RETURNING semester_id, academic_year_id, semester_number, start_date, end_date`,
      [data.academicYearId, data.semesterNumber, data.startDate, data.endDate]
    );
    if (rows.length === 0) throw new NotFoundError('Failed to create semester');
    return rows[0];
  },
};
