import { query } from '../config/database';

export const fileRepository = {
  async upsertMarksheet(
    studentId: string,
    semesterId: number,
    filePath: string
  ): Promise<void> {
    await query(
      `INSERT INTO marksheet_files (student_id, semester_id, file_path)
       VALUES ($1, $2, $3)
       ON CONFLICT (student_id, semester_id)
       DO UPDATE SET file_path = EXCLUDED.file_path`,
      [studentId, semesterId, filePath]
    );
  },

  async getMarksheetPath(
    studentId: string,
    semesterId: number
  ): Promise<string | null> {
    const rows = await query<{ file_path: string }>(
      'SELECT file_path FROM marksheet_files WHERE student_id = $1 AND semester_id = $2',
      [studentId, semesterId]
    );
    return rows[0]?.file_path ?? null;
  },
};
