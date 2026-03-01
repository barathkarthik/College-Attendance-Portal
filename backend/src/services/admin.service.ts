import { adminRepository } from '../repositories/admin.repository';

export interface DashboardStats {
  totalStudents: number;
  attendanceDefaulters: number;
  pendingFees: number;
  reExamRegistrations: number;
  currentAcademicYear: string;
  currentSemester: string;
}

export const adminService = {
  async getDashboardStats(): Promise<{ data: DashboardStats }> {
    const [
      totalStudents,
      attendanceDefaulters,
      pendingFees,
      reExamRegistrations,
      currentAcademicYear,
      currentSemester,
    ] = await Promise.all([
      adminRepository.getTotalStudents(),
      adminRepository.getAttendanceDefaulters(),
      adminRepository.getPendingFeesCount(),
      adminRepository.getReExamRegistrationsCount(),
      adminRepository.getCurrentAcademicYearLabel(),
      adminRepository.getCurrentSemesterName(),
    ]);

    return {
      data: {
        totalStudents,
        attendanceDefaulters,
        pendingFees,
        reExamRegistrations,
        currentAcademicYear: currentAcademicYear ?? '—',
        currentSemester: currentSemester ?? '—',
      },
    };
  },
};
