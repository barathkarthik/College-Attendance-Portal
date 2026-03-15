import { Response, NextFunction } from 'express';
import { adminService } from '../services/admin.service';
import { auditService } from '../services/audit.service';
import { analyticsService } from '../services/analytics.service';
import { BadRequestError } from '../utils/errors';
import { query } from '../config/database';
import type { AuthRequest } from '../types';

export const adminController = {
  async getDashboardStats(
    _req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const result = await adminService.getDashboardStats();
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async getAuditLogs(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string, 10) || 20));
      const entityType = req.query.entityType as string | undefined;
      const result = await auditService.getAuditLogs({
        page,
        limit,
        entityType: entityType && entityType.trim() ? entityType.trim() : undefined,
      });
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async getAnalytics(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const semesterId = parseInt(req.query.semesterId as string, 10);
      if (!Number.isInteger(semesterId) || semesterId < 1) {
        throw new BadRequestError('Valid semesterId is required');
      }
      const result = await analyticsService.getAnalytics(semesterId);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async exportAttendance(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const semesterId = req.query.semesterId
        ? parseInt(req.query.semesterId as string, 10)
        : undefined;
      const csv = await analyticsService.getAttendanceCsv(
        semesterId && Number.isInteger(semesterId) ? semesterId : undefined
      );
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="attendance-export.csv"');
      res.status(200).send(csv);
    } catch (err) {
      next(err);
    }
  },

  async exportFees(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const semesterId = req.query.semesterId
        ? parseInt(req.query.semesterId as string, 10)
        : undefined;
      const csv = await analyticsService.getFeesCsv(
        semesterId && Number.isInteger(semesterId) ? semesterId : undefined
      );
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="fees-export.csv"');
      res.status(200).send(csv);
    } catch (err) {
      next(err);
    }
  },

  async exportResults(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const semesterId = req.query.semesterId
        ? parseInt(req.query.semesterId as string, 10)
        : undefined;
      const csv = await analyticsService.getResultsCsv(
        semesterId && Number.isInteger(semesterId) ? semesterId : undefined
      );
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="results-export.csv"');
      res.status(200).send(csv);
    } catch (err) {
      next(err);
    }
  },

  async exportReExam(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const semesterId = req.query.semesterId
        ? parseInt(req.query.semesterId as string, 10)
        : undefined;
      const csv = await analyticsService.getReExamCsv(
        semesterId && Number.isInteger(semesterId) ? semesterId : undefined
      );
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="reexam-export.csv"');
      res.status(200).send(csv);
    } catch (err) {
      next(err);
    }
  },

  async getStudents(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const search = (req.query.search as string) || '';
      const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
      const limit = Math.min(100, parseInt(req.query.limit as string, 10) || 20);
      const offset = (page - 1) * limit;
      const searchParam = search ? `%${search}%` : '%';
      const rows = await query(`
        SELECT s.student_id, s.name, s.email, s.contact_number,
               b.branch_name, sem.semester_number, ay.year_label,
               u.created_at
        FROM students s
        LEFT JOIN branches b ON b.branch_id = s.branch_id
        LEFT JOIN semesters sem ON sem.semester_id = s.current_semester_id
        LEFT JOIN academic_years ay ON ay.year_id = s.academic_year_id
        LEFT JOIN users u ON u.entity_id = s.student_id AND u.role = 'student'
        WHERE s.name ILIKE $1 OR s.student_id ILIKE $1 OR s.email ILIKE $1
        ORDER BY s.student_id
        LIMIT $2 OFFSET $3
      `, [searchParam, limit, offset]);
      const countRows = await query(`
        SELECT COUNT(*) AS total FROM students s
        WHERE s.name ILIKE $1 OR s.student_id ILIKE $1 OR s.email ILIKE $1
      `, [searchParam]);
      res.status(200).json({
        data: rows,
        pagination: { page, limit, total: parseInt((countRows[0] as any).total, 10) },
      });
    } catch (err) { next(err); }
  },

  async createStudent(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { studentId, name, email, branchId, semesterId, academicYearId, contactNumber } = req.body;
      if (!studentId || !name || !email) throw new BadRequestError('studentId, name, email required');
      await query(
        `INSERT INTO students (student_id, name, email, branch_id, current_semester_id, academic_year_id, contact_number)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [studentId, name, email, branchId || null, semesterId || null, academicYearId || null, contactNumber || null]
      );
      res.status(201).json({ success: true });
    } catch (err) { next(err); }
  },

  async updateStudent(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { studentId } = req.params;
      const { name, email, contactNumber, branchId, semesterId } = req.body;
      await query(
        `UPDATE students SET
           name = COALESCE($2, name),
           email = COALESCE($3, email),
           contact_number = COALESCE($4, contact_number),
           branch_id = COALESCE($5, branch_id),
           current_semester_id = COALESCE($6, current_semester_id)
         WHERE student_id = $1`,
        [studentId, name || null, email || null, contactNumber || null, branchId || null, semesterId || null]
      );
      res.status(200).json({ success: true });
    } catch (err) { next(err); }
  },

  async deleteStudent(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { studentId } = req.params;
      await query('DELETE FROM students WHERE student_id = $1', [studentId]);
      res.status(200).json({ success: true });
    } catch (err) { next(err); }
  },

  async getFaculty(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const search = (req.query.search as string) || '';
      const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
      const limit = Math.min(100, parseInt(req.query.limit as string, 10) || 20);
      const offset = (page - 1) * limit;
      const searchParam = search ? `%${search}%` : '%';
      const rows = await query(`
        SELECT f.faculty_id, f.employee_id, f.name, f.email,
               f.contact_number, f.designation, f.department,
               u.created_at
        FROM faculty f
        LEFT JOIN users u ON u.entity_id = f.employee_id AND u.role IN ('teacher','faculty')
        WHERE f.name ILIKE $1 OR f.email ILIKE $1 OR f.employee_id ILIKE $1
        ORDER BY f.faculty_id
        LIMIT $2 OFFSET $3
      `, [searchParam, limit, offset]);
      const countRows = await query(`
        SELECT COUNT(*) AS total FROM faculty f
        WHERE f.name ILIKE $1 OR f.email ILIKE $1 OR f.employee_id ILIKE $1
      `, [searchParam]);
      res.status(200).json({
        data: rows,
        pagination: { page, limit, total: parseInt((countRows[0] as any).total, 10) },
      });
    } catch (err) { next(err); }
  },

  async createFaculty(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { employeeId, name, email, contactNumber, designation, department } = req.body;
      if (!employeeId || !name || !email) throw new BadRequestError('employeeId, name, email required');
      await query(
        `INSERT INTO faculty (employee_id, name, email, contact_number, designation, department)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [employeeId, name, email, contactNumber || null, designation || null, department || null]
      );
      res.status(201).json({ success: true });
    } catch (err) { next(err); }
  },

  async updateFaculty(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { facultyId } = req.params;
      const { name, email, contactNumber, designation, department } = req.body;
      await query(
        `UPDATE faculty SET
           name = COALESCE($2, name),
           email = COALESCE($3, email),
           contact_number = COALESCE($4, contact_number),
           designation = COALESCE($5, designation),
           department = COALESCE($6, department)
         WHERE faculty_id = $1`,
        [facultyId, name || null, email || null, contactNumber || null, designation || null, department || null]
      );
      res.status(200).json({ success: true });
    } catch (err) { next(err); }
  },

  async deleteFaculty(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { facultyId } = req.params;
      await query('DELETE FROM faculty WHERE faculty_id = $1', [facultyId]);
      res.status(200).json({ success: true });
    } catch (err) { next(err); }
  },
};
