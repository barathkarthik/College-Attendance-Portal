import { query } from '../config/database';
import { NotFoundError } from '../utils/errors';

export interface ResultRow {
  result_id: number;
  student_id: string;
  subject_id: number;
  subject_name: string;
  subject_code: string;
  semester_id: number;
  credits: number;
  component_id: number;
  component_name: string;
  marks_obtained: number;
  maximum_marks: number;
  grade: string | null;
  is_pass: boolean | null;
  pass_percentage: number;
}

export interface ExamComponentRow {
  component_id: number;
  component_name: string;
}

export const resultsRepository = {
  async getByStudent(
    studentId: string,
    semesterId?: number
  ): Promise<ResultRow[]> {
    let sql = `
      SELECT r.result_id, r.student_id, r.subject_id, r.component_id,
             r.marks_obtained, r.maximum_marks, r.grade, r.is_pass,
             ec.component_name, s.subject_name, s.subject_code, s.semester_id, s.credits, s.pass_percentage
      FROM results r
      JOIN exam_components ec ON r.component_id = ec.component_id
      JOIN subjects s ON r.subject_id = s.subject_id
      WHERE r.student_id = $1
    `;
    const params: unknown[] = [studentId];
    if (semesterId) {
      sql += ` AND s.semester_id = $2`;
      params.push(semesterId);
    }
    sql += ` ORDER BY s.subject_name, ec.component_id`;
    return query<ResultRow>(sql, params);
  },

  async getBySubject(
    studentId: string,
    subjectId: number
  ): Promise<ResultRow[]> {
    return query<ResultRow>(
      `SELECT r.result_id, r.student_id, r.subject_id, r.component_id,
              r.marks_obtained, r.maximum_marks, r.grade, r.is_pass,
              ec.component_name, s.subject_name, s.subject_code, s.semester_id, s.credits, s.pass_percentage
       FROM results r
       JOIN exam_components ec ON r.component_id = ec.component_id
       JOIN subjects s ON r.subject_id = s.subject_id
       WHERE r.student_id = $1 AND r.subject_id = $2
       ORDER BY ec.component_id`,
      [studentId, subjectId]
    );
  },

  async getExamComponents(): Promise<ExamComponentRow[]> {
    return query<ExamComponentRow>(
      'SELECT component_id, component_name FROM exam_components ORDER BY component_id'
    );
  },

  async getComponentName(componentId: number): Promise<string> {
    const rows = await query<{ component_name: string }>(
      'SELECT component_name FROM exam_components WHERE component_id = $1',
      [componentId]
    );
    if (rows.length === 0) throw new NotFoundError('Exam component not found');
    return rows[0].component_name;
  },

  async getStudentAndSemesterInfo(
    studentId: string,
    semesterId: number
  ): Promise<{ studentName: string; studentId: string; branchName: string; semesterNumber: number; yearLabel: string } | null> {
    const rows = await query<{
      student_name: string;
      student_id: string;
      branch_name: string;
      semester_number: number;
      year_label: string;
    }>(
      `SELECT st.name AS student_name, st.student_id, b.branch_name,
              s.semester_number, ay.year_label
       FROM students st
       JOIN branches b ON st.branch_id = b.branch_id
       JOIN semesters s ON s.semester_id = $2
       JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
       WHERE st.student_id = $1`,
      [studentId, semesterId]
    );
    if (rows.length === 0) return null;
    return {
      studentName: rows[0].student_name,
      studentId: rows[0].student_id,
      branchName: rows[0].branch_name,
      semesterNumber: rows[0].semester_number,
      yearLabel: rows[0].year_label,
    };
  },

  async getSubjectPassPercentage(subjectId: number): Promise<number> {
    const rows = await query<{ pass_percentage: number }>(
      'SELECT pass_percentage FROM subjects WHERE subject_id = $1',
      [subjectId]
    );
    if (rows.length === 0) return 40;
    return Number(rows[0].pass_percentage);
  },

  async upsertResult(
    studentId: string,
    subjectId: number,
    componentId: number,
    marksObtained: number,
    maximumMarks: number,
    grade: string | null,
    isPass: boolean | null
  ): Promise<void> {
    await query(
      `INSERT INTO results (student_id, subject_id, component_id, marks_obtained, maximum_marks, grade, is_pass)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (student_id, subject_id, component_id)
       DO UPDATE SET marks_obtained = EXCLUDED.marks_obtained, maximum_marks = EXCLUDED.maximum_marks,
                     grade = EXCLUDED.grade, is_pass = EXCLUDED.is_pass, updated_at = NOW()`,
      [studentId, subjectId, componentId, marksObtained, maximumMarks, grade, isPass]
    );
  },
};
