import type { PoolClient } from 'pg';
import { query } from '../config/database';

const ICA_COMPONENT_ID = 4;
const ICA_MAX = 50;

export const facultyResultsRepository = {
  async getStudentTermEnd(
    studentId: string,
    subjectId: number
  ): Promise<number> {
    const rows = await query<{ marks_obtained: string }>(
      `SELECT r.marks_obtained
       FROM results r
       JOIN exam_components ec ON r.component_id = ec.component_id
       WHERE r.student_id = $1 AND r.subject_id = $2 AND ec.component_name = 'term_end'`,
      [studentId, subjectId]
    );
    if (rows.length === 0) return 0;
    return parseFloat(rows[0].marks_obtained ?? '0');
  },

  async updateStudentIca(
    client: PoolClient,
    studentId: string,
    subjectId: number,
    ica: number,
    grade: string | null,
    isPass: boolean
  ): Promise<void> {
    await client.query(
      `INSERT INTO results (student_id, subject_id, component_id, marks_obtained, maximum_marks, grade, is_pass)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (student_id, subject_id, component_id)
       DO UPDATE SET marks_obtained = EXCLUDED.marks_obtained,
                     maximum_marks = EXCLUDED.maximum_marks,
                     grade = EXCLUDED.grade,
                     is_pass = EXCLUDED.is_pass,
                     updated_at = NOW()`,
      [studentId, subjectId, ICA_COMPONENT_ID, ica, ICA_MAX, grade, isPass]
    );
  },
};
