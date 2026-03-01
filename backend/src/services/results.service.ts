import { resultsRepository } from '../repositories/results.repository';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors';
import type { UserRole } from '../types';
import type { UpdateResultInput } from '../utils/validation/results.schemas';

const TEE_MAX = 100;
const ICA_MAX = 50;
const ICA_MIN_FOR_TEE = 20;
const TEE_MIN_PASS = 40;
const FINAL_MAX = 100;

const GRADE_POINTS: Record<string, number> = {
  O: 10,
  'A+': 9,
  A: 8,
  'B+': 7,
  B: 6,
  C: 5,
  P: 4,
  F: 0,
};

export type OverallStatus = 'PASS' | 'FAIL' | 'DETENTION';

export interface ResultSubject {
  subjectId: number;
  subjectName: string;
  subjectCode: string;
  semesterId: number;
  credits: number;
  tee: number;
  teeMax: number;
  ica: number;
  icaMax: number;
  finalMarks: number;
  finalMaxMarks: number;
  finalGrade: string;
  overallStatus: OverallStatus;
}

export interface ResultsWithGpa {
  data: ResultSubject[];
  gpa: number;
  totalCredits: number;
}

function computeFinalMarks(tee: number, ica: number): number {
  const icaNormalized = (ica / ICA_MAX) * 100;
  const finalMarks = tee * 0.7 + icaNormalized * 0.3;
  return Math.round(finalMarks * 100) / 100;
}

function computeOverallStatus(tee: number, ica: number): OverallStatus {
  if (ica < ICA_MIN_FOR_TEE) return 'DETENTION';
  if (tee < TEE_MIN_PASS) return 'FAIL';
  return 'PASS';
}

function computeGrade(finalMarks: number): string {
  if (finalMarks >= 90) return 'O';
  if (finalMarks >= 80) return 'A+';
  if (finalMarks >= 70) return 'A';
  if (finalMarks >= 60) return 'B+';
  if (finalMarks >= 50) return 'B';
  if (finalMarks >= 45) return 'C';
  if (finalMarks >= 40) return 'P';
  return 'F';
}

export function getGradePoint(grade: string): number {
  return GRADE_POINTS[grade] ?? 0;
}

function computeGpa(subjects: { finalGrade: string; credits: number }[]): number {
  let totalPoints = 0;
  let totalCredits = 0;
  for (const sub of subjects) {
    const gp = getGradePoint(sub.finalGrade);
    totalPoints += gp * sub.credits;
    totalCredits += sub.credits;
  }
  if (totalCredits === 0) return 0;
  return Math.round((totalPoints / totalCredits) * 100) / 100;
}

function aggregateRows(
  rows: import('../repositories/results.repository').ResultRow[]
): ResultSubject[] {
  const bySubject = new Map<
    number,
    {
      subjectName: string;
      subjectCode: string;
      semesterId: number;
      credits: number;
      tee: number;
      ica: number;
    }
  >();

  for (const row of rows) {
    const key = row.subject_id;
    const marksObtained = Number(row.marks_obtained);
    const credits = Number(row.credits ?? 0);

    if (row.component_name === 'term_end') {
      if (bySubject.has(key)) {
        bySubject.get(key)!.tee = marksObtained;
      } else {
        bySubject.set(key, {
          subjectName: row.subject_name,
          subjectCode: row.subject_code,
          semesterId: row.semester_id,
          credits,
          tee: marksObtained,
          ica: 0,
        });
      }
    } else if (row.component_name === 'ica') {
      if (bySubject.has(key)) {
        bySubject.get(key)!.ica = marksObtained;
      } else {
        bySubject.set(key, {
          subjectName: row.subject_name,
          subjectCode: row.subject_code,
          semesterId: row.semester_id,
          credits,
          tee: 0,
          ica: marksObtained,
        });
      }
    }
  }

  return Array.from(bySubject.entries()).map(([subjectId, agg]) => {
    const finalMarks = computeFinalMarks(agg.tee, agg.ica);
    const overallStatus = computeOverallStatus(agg.tee, agg.ica);
    const finalGrade = computeGrade(finalMarks);
    return {
      subjectId,
      subjectName: agg.subjectName,
      subjectCode: agg.subjectCode,
      semesterId: agg.semesterId,
      credits: agg.credits,
      tee: agg.tee,
      teeMax: TEE_MAX,
      ica: agg.ica,
      icaMax: ICA_MAX,
      finalMarks,
      finalMaxMarks: FINAL_MAX,
      finalGrade,
      overallStatus,
    };
  });
}

function computeIsPass(tee: number, ica: number): boolean {
  return computeOverallStatus(tee, ica) === 'PASS';
}

export const resultsService = {
  async getResults(
    studentId: string,
    _requestingRole: UserRole,
    semesterId?: number
  ): Promise<ResultsWithGpa> {
    const rows = await resultsRepository.getByStudent(studentId, semesterId);
    const data = aggregateRows(rows);
    const gpa = computeGpa(data);
    const totalCredits = data.reduce((sum, s) => sum + s.credits, 0);
    return { data, gpa, totalCredits };
  },

  async getResultsBySubject(
    studentId: string,
    subjectId: number,
    _requestingRole: UserRole
  ): Promise<ResultSubject | null> {
    const rows = await resultsRepository.getBySubject(studentId, subjectId);
    if (rows.length === 0) return null;
    const aggregated = aggregateRows(rows);
    return aggregated.find((r) => r.subjectId === subjectId) ?? null;
  },

  async getMarksheetPdf(
    studentId: string,
    semesterId: number,
    _requestingRole: UserRole
  ): Promise<Buffer> {
    const [resultsData, studentInfo] = await Promise.all([
      this.getResults(studentId, _requestingRole, semesterId),
      resultsRepository.getStudentAndSemesterInfo(studentId, semesterId),
    ]);
    if (resultsData.data.length === 0) {
      throw new NotFoundError('No results found for this semester');
    }
    if (!studentInfo) {
      throw new NotFoundError('Student or semester not found');
    }
    const { generateMarksheetPdf } = await import('../utils/pdf/marksheet');
    return generateMarksheetPdf({
      ...studentInfo,
      subjects: resultsData.data,
      gpa: resultsData.gpa,
      totalCredits: resultsData.totalCredits,
      overallStatus: resultsData.data.every((s) => s.overallStatus === 'PASS')
        ? 'PASS'
        : resultsData.data.some((s) => s.overallStatus === 'DETENTION')
        ? 'DETENTION'
        : 'FAIL',
    });
  },

  async updateResult(
    input: UpdateResultInput,
    actor?: { id: string; role: UserRole }
  ): Promise<ResultSubject> {
    if ((actor?.role === 'teacher' || actor?.role === 'faculty') && actor.id) {
      const { teacherService } = await import('./teacher.service');
      await teacherService.verifyTeacherOwnsSubject(parseInt(actor.id, 10), input.subjectId);
    }
    const componentName = await resultsRepository.getComponentName(input.componentId);
    if (!['term_end', 'ica'].includes(componentName)) {
      throw new BadRequestError('Only TEE (term_end) and ICA components can be updated');
    }
    const isPass = await this.computeIsPassForUpdate(
      input.studentId,
      input.subjectId,
      input.componentId,
      componentName,
      input.marksObtained
    );
    await resultsRepository.upsertResult(
      input.studentId,
      input.subjectId,
      input.componentId,
      input.marksObtained,
      input.maximumMarks,
      input.grade ?? null,
      isPass
    );
    const subject = await this.getResultsBySubject(input.studentId, input.subjectId, 'admin');
    if (!subject) {
      throw new NotFoundError('Result not found after update');
    }
    const { notificationService } = await import('./notification.service');
    await notificationService.pushNotificationIfNotDuplicate(
      input.studentId,
      'Results Published',
      'Your semester results have been published. Check the Results section.',
      'results'
    );
    if (actor) {
      const { auditService } = await import('./audit.service');
      await auditService.log({
        actorId: actor.id,
        actorRole: actor.role,
        action: 'UPDATE_RESULT',
        entityType: 'result',
        entityId: `${input.studentId}:${input.subjectId}:${input.componentId}`,
        metadata: {
          marksObtained: input.marksObtained,
          maximumMarks: input.maximumMarks,
          grade: input.grade,
        },
      });
    }
    return subject;
  },

  async computeIsPassForUpdate(
    studentId: string,
    subjectId: number,
    updatedComponentId: number,
    updatedComponentName: string,
    updatedMarks: number
  ): Promise<boolean> {
    const rows = await resultsRepository.getBySubject(studentId, subjectId);
    let tee = 0;
    let ica = 0;
    for (const row of rows) {
      const marks = Number(row.marks_obtained);
      if (row.component_name === 'term_end') {
        tee = row.component_id === updatedComponentId ? updatedMarks : marks;
      } else if (row.component_name === 'ica') {
        ica = row.component_id === updatedComponentId ? updatedMarks : marks;
      }
    }
    if (updatedComponentName === 'term_end') tee = updatedMarks;
    else if (updatedComponentName === 'ica') ica = updatedMarks;
    return computeIsPass(tee, ica);
  },

  resolveStudentId(
    userStudentId: string | undefined,
    queryStudentId: string | undefined,
    role: UserRole
  ): string {
    if (role === 'student') {
      if (!userStudentId) throw new ForbiddenError('Student ID required');
      if (queryStudentId && queryStudentId !== userStudentId) {
        throw new ForbiddenError('Students can only view their own results');
      }
      return userStudentId;
    }
    if (role === 'admin' || role === 'teacher' || role === 'faculty') {
      const resolved = queryStudentId ?? userStudentId;
      if (!resolved) throw new BadRequestError('studentId query parameter required');
      return resolved;
    }
    throw new ForbiddenError('Access denied');
  },
};
