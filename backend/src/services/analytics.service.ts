import { analyticsRepository } from '../repositories/analytics.repository';
import type {
  AttendanceDistribution,
  FeeSummary,
  ReExamTrend,
  ResultPerformance,
} from '../repositories/analytics.repository';

export interface AnalyticsData {
  attendance: AttendanceDistribution;
  fees: FeeSummary;
  reExam: ReExamTrend;
  results: ResultPerformance;
}

export const analyticsService = {
  async getAnalytics(semesterId: number): Promise<{ data: AnalyticsData }> {
    const [attendance, fees, reExam, results] = await Promise.all([
      analyticsRepository.getAttendanceDistribution(semesterId),
      analyticsRepository.getFeeSummary(semesterId),
      analyticsRepository.getReExamTrend(semesterId),
      analyticsRepository.getResultPerformance(semesterId),
    ]);
    return {
      data: {
        attendance,
        fees,
        reExam,
        results,
      },
    };
  },

  async getAttendanceCsv(semesterId?: number): Promise<string> {
    const rows = await analyticsRepository.getAttendanceExportRows(semesterId);
    const headers = ['student_id', 'student_name', 'subject_name', 'semester_id', 'total_conducted', 'total_attended', 'total_missed', 'attendance_percentage', 'status_color'];
    return toCsv(headers, rows);
  },

  async getFeesCsv(semesterId?: number): Promise<string> {
    const rows = await analyticsRepository.getFeesExportRows(semesterId);
    const headers = ['student_id', 'student_name', 'fee_name', 'semester_id', 'semester_number', 'year_label', 'due_date', 'amount', 'status'];
    return toCsv(headers, rows);
  },

  async getResultsCsv(semesterId?: number): Promise<string> {
    const rows = await analyticsRepository.getResultsExportRows(semesterId);
    const headers = ['student_id', 'student_name', 'subject_code', 'subject_name', 'semester_id', 'term_end', 'ica', 'final_marks', 'grade', 'status'];
    return toCsv(headers, rows);
  },

  async getReExamCsv(semesterId?: number): Promise<string> {
    const rows = await analyticsRepository.getReExamExportRows(semesterId);
    const headers = ['registration_id', 'student_id', 'student_name', 'subject_code', 'subject_name', 'semester_id', 'semester_number', 'year_label', 'status', 'registered_at'];
    return toCsv(headers, rows);
  },
};

function toCsv(headers: string[], rows: Record<string, unknown>[]): string {
  const escape = (v: unknown): string => {
    if (v == null) return '';
    const s = String(v);
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const headerLine = headers.map(escape).join(',');
  const dataLines = rows.map((r) => headers.map((h) => escape(r[h])).join(','));
  return [headerLine, ...dataLines].join('\r\n');
}
