import { query } from '../config/database';

export interface ProfileRow {
  student_id: string;
  name: string;
  email: string;
  contact_number: string | null;
  profile_photo_url: string | null;
  branch_name: string;
  semester_name: string;
  year_label: string;
}

const SEMESTER_NAMES: Record<number, string> = {
  1: 'Semester I', 2: 'Semester II', 3: 'Semester III', 4: 'Semester IV',
  5: 'Semester V', 6: 'Semester VI', 7: 'Semester VII', 8: 'Semester VIII',
};

export const profileRepository = {
  async getProfile(studentId: string): Promise<ProfileRow | null> {
    const rows = await query<{
      student_id: string;
      name: string;
      email: string;
      contact_number: string | null;
      profile_photo_url: string | null;
      branch_name: string;
      semester_number: number | null;
      year_label: string | null;
    }>(
      `SELECT st.student_id, st.name, st.email, st.contact_number, st.profile_photo_url,
              b.branch_name, s.semester_number, ay.year_label
       FROM students st
       JOIN branches b ON st.branch_id = b.branch_id
       LEFT JOIN semesters s ON st.current_semester_id = s.semester_id
       LEFT JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
       WHERE st.student_id = $1`,
      [studentId]
    );
    const row = rows[0];
    if (!row) return null;

    return {
      student_id: row.student_id,
      name: row.name,
      email: row.email,
      contact_number: row.contact_number,
      profile_photo_url: row.profile_photo_url,
      branch_name: row.branch_name,
      semester_name: row.semester_number
        ? (SEMESTER_NAMES[row.semester_number] ?? `Semester ${row.semester_number}`)
        : '',
      year_label: row.year_label ?? '',
    };
  },

  async updateProfile(
    studentId: string,
    updates: {
      email?: string;
      contactNumber?: string | null;
      profilePhotoUrl?: string | null;
    }
  ): Promise<void> {
    const setClauses: string[] = [];
    const params: unknown[] = [];
    let i = 1;
    if (updates.email !== undefined) {
      setClauses.push(`email = $${i++}`);
      params.push(updates.email);
    }
    if (updates.contactNumber !== undefined) {
      setClauses.push(`contact_number = $${i++}`);
      params.push(updates.contactNumber);
    }
    if (updates.profilePhotoUrl !== undefined) {
      setClauses.push(`profile_photo_url = $${i++}`);
      params.push(updates.profilePhotoUrl);
    }
    if (setClauses.length === 0) return;
    params.push(studentId);
    await query(
      `UPDATE students SET ${setClauses.join(', ')}, updated_at = NOW() WHERE student_id = $${i}`,
      params
    );
  },
};
