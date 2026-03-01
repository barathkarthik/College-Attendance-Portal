import { query } from '../config/database';

export interface StudentRow {
  student_id: string;
  name: string;
  email: string;
  password_hash: string | null;
  branch_id: number;
  current_semester_id: number | null;
  admission_year: number;
}

export interface FacultyRow {
  faculty_id: number;
  name: string;
  email: string;
  password_hash: string | null;
  role: string;
}

export const authRepository = {
  async findStudentById(studentId: string): Promise<StudentRow | null> {
    const rows = await query<StudentRow>(
      'SELECT student_id, name, email, password_hash, branch_id, current_semester_id, admission_year FROM students WHERE student_id = $1',
      [studentId]
    );
    return rows[0] ?? null;
  },

  async findStudentByEmail(email: string): Promise<StudentRow | null> {
    const rows = await query<StudentRow>(
      'SELECT student_id, name, email, password_hash, branch_id, current_semester_id, admission_year FROM students WHERE LOWER(email) = LOWER($1)',
      [email]
    );
    return rows[0] ?? null;
  },

  async findStudentByIdAndEmail(studentId: string, email: string): Promise<StudentRow | null> {
    const rows = await query<StudentRow>(
      'SELECT student_id, name, email, password_hash, branch_id, current_semester_id, admission_year FROM students WHERE student_id = $1 AND LOWER(email) = LOWER($2)',
      [studentId, email]
    );
    return rows[0] ?? null;
  },

  async updateStudentPassword(studentId: string, passwordHash: string): Promise<void> {
    await query(
      'UPDATE students SET password_hash = $1, updated_at = NOW() WHERE student_id = $2',
      [passwordHash, studentId]
    );
  },

  async findFacultyById(facultyId: number): Promise<FacultyRow | null> {
    const rows = await query<FacultyRow>(
      'SELECT faculty_id, name, email, password_hash, role FROM faculty WHERE faculty_id = $1 AND is_active = true',
      [facultyId]
    );
    return rows[0] ?? null;
  },

  async findFacultyByEmail(email: string): Promise<FacultyRow | null> {
    const rows = await query<FacultyRow>(
      'SELECT faculty_id, name, email, password_hash, role FROM faculty WHERE LOWER(email) = LOWER($1) AND is_active = true',
      [email]
    );
    return rows[0] ?? null;
  },

  async findFacultyByEmployeeId(employeeId: string): Promise<FacultyRow | null> {
    const rows = await query<FacultyRow>(
      'SELECT faculty_id, name, email, password_hash, role FROM faculty WHERE employee_id = $1 AND is_active = true',
      [employeeId]
    );
    return rows[0] ?? null;
  },

  async findFacultyByEmployeeIdAndEmail(employeeId: string, email: string): Promise<FacultyRow | null> {
    const rows = await query<FacultyRow>(
      'SELECT faculty_id, name, email, password_hash, role FROM faculty WHERE employee_id = $1 AND LOWER(email) = LOWER($2) AND is_active = true',
      [employeeId, email]
    );
    return rows[0] ?? null;
  },

  async updateFacultyPassword(facultyId: number, passwordHash: string): Promise<void> {
    await query(
      'UPDATE faculty SET password_hash = $1, updated_at = NOW() WHERE faculty_id = $2',
      [passwordHash, facultyId]
    );
  },
};
