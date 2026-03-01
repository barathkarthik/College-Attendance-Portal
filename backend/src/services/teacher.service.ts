import { ForbiddenError } from '../utils/errors';
import { teacherRepository } from '../repositories/teacher.repository';

export const teacherService = {
  async verifyTeacherOwnsSubject(facultyId: number, subjectId: number): Promise<void> {
    const owns = await teacherRepository.verifyTeacherOwnsSubject(facultyId, subjectId);
    if (!owns) {
      throw new ForbiddenError('You do not teach this subject');
    }
  },

  async getMySubjects(facultyId: number, semesterId?: number) {
    return teacherRepository.getMySubjects(facultyId, semesterId);
  },

  async getStudentsForSubject(facultyId: number, subjectId: number, batchId?: number | null) {
    await this.verifyTeacherOwnsSubject(facultyId, subjectId);
    return teacherRepository.getStudentsForSubject(subjectId, batchId);
  },

  async getAttendanceForSubject(facultyId: number, subjectId: number, batchId?: number | null) {
    await this.verifyTeacherOwnsSubject(facultyId, subjectId);
    return teacherRepository.getAttendanceForSubject(subjectId, batchId);
  },

  async getResultsForSubject(facultyId: number, subjectId: number) {
    await this.verifyTeacherOwnsSubject(facultyId, subjectId);
    return teacherRepository.getResultsForSubject(subjectId);
  },
};
