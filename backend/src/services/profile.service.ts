import bcrypt from 'bcrypt';
import { profileRepository } from '../repositories/profile.repository';
import { authRepository } from '../repositories/auth.repository';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors';

const SALT_ROUNDS = 10;

export interface ProfileDto {
  studentId: string;
  name: string;
  email: string;
  contactNumber: string | null;
  branch: string;
  semester: string;
  academicYear: string;
  cgpa: number;
  profilePhotoUrl: string | null;
}

export const profileService = {
  async getProfile(studentId: string): Promise<{ data: ProfileDto }> {
    const row = await profileRepository.getProfile(studentId);
    if (!row) throw new NotFoundError('Profile not found');

    let cgpa = 0;
    try {
      const { resultsService } = await import('./results.service');
      const results = await resultsService.getResults(studentId, 'student');
      cgpa = results.gpa;
    } catch {
      // No results yet
    }

    const profilePhotoUrl = row.profile_photo_url ?? null;

    return {
      data: {
        studentId: row.student_id,
        name: row.name,
        email: row.email,
        contactNumber: row.contact_number,
        branch: row.branch_name,
        semester: row.semester_name,
        academicYear: row.year_label,
        cgpa,
        profilePhotoUrl,
      },
    };
  },

  async updateProfile(
    studentId: string,
    updates: { email?: string; contactNumber?: string | null }
  ): Promise<{ data: ProfileDto }> {
    const existing = await profileRepository.getProfile(studentId);
    if (!existing) throw new NotFoundError('Profile not found');

    if (updates.email !== undefined) {
      if (!updates.email.trim()) {
        throw new BadRequestError('Email cannot be empty');
      }
      const other = await authRepository.findStudentByEmail(updates.email.trim());
      if (other && other.student_id !== studentId) {
        throw new BadRequestError('Email already in use');
      }
    }

    await profileRepository.updateProfile(studentId, {
      email: updates.email?.trim(),
      contactNumber: updates.contactNumber === '' ? null : updates.contactNumber,
    });

    return this.getProfile(studentId);
  },

  async changePassword(
    studentId: string,
    oldPassword: string,
    newPassword: string
  ): Promise<{ success: boolean }> {
    const student = await authRepository.findStudentById(studentId);
    if (!student) throw new NotFoundError('Student not found');
    if (!student.password_hash) {
      throw new BadRequestError('Please complete first-time login first');
    }

    const valid = await bcrypt.compare(oldPassword, student.password_hash);
    if (!valid) {
      throw new BadRequestError('Current password is incorrect');
    }

    if (newPassword.length < 6) {
      throw new BadRequestError('New password must be at least 6 characters');
    }

    const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await authRepository.updateStudentPassword(studentId, passwordHash);

    return { success: true };
  },
};
