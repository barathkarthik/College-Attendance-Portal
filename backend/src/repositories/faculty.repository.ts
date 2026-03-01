import { query } from '../config/database';

export interface FacultySubjectRow {
  subject_id: number;
  subject_name: string;
  semester_id: number;
  semester_number: number;
  year_label: string;
}

const SEMESTER_NAMES: Record<number, string> = {
  1: 'Semester I', 2: 'Semester II', 3: 'Semester III', 4: 'Semester IV',
  5: 'Semester V', 6: 'Semester VI', 7: 'Semester VII', 8: 'Semester VIII',
};

export const facultyRepository = {
  async getFacultySubjects(facultyId: number): Promise<FacultySubjectRow[]> {
    const rows = await query<{
      subject_id: number;
      subject_name: string;
      semester_id: number;
      semester_number: number;
      year_label: string;
    }>(
      `SELECT s.subject_id, s.subject_name, fs.semester_id,
              sem.semester_number, ay.year_label
       FROM faculty_subjects fs
       JOIN subjects s ON fs.subject_id = s.subject_id
       JOIN semesters sem ON fs.semester_id = sem.semester_id
       JOIN academic_years ay ON sem.academic_year_id = ay.academic_year_id
       WHERE fs.faculty_id = $1
       ORDER BY s.subject_name`,
      [facultyId]
    );
    return rows.map((r) => ({
      subject_id: r.subject_id,
      subject_name: r.subject_name,
      semester_id: r.semester_id,
      semester_number: r.semester_number,
      year_label: r.year_label,
    }));
  },

  async facultyOwnsSubject(facultyId: number, subjectId: number): Promise<boolean> {
    const rows = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM faculty_subjects
       WHERE faculty_id = $1 AND subject_id = $2`,
      [facultyId, subjectId]
    );
    return parseInt(rows[0]?.count ?? '0', 10) > 0;
  },
};
