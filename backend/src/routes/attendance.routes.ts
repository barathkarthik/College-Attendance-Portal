import { Router } from 'express';
import { attendanceController } from '../controllers/attendance.controller';
import { authenticate, requireRoles, validate } from '../middleware';
import { updateAttendanceSchema } from '../utils/validation/attendance.schemas';

const router = Router();

router.use(authenticate);

router.get('/', requireRoles('student', 'admin', 'teacher', 'faculty'), attendanceController.getAttendance.bind(attendanceController));
router.get('/:subjectId', requireRoles('student', 'admin', 'teacher', 'faculty'), attendanceController.getAttendanceBySubject.bind(attendanceController));
router.patch('/', requireRoles('admin', 'teacher', 'faculty'), validate(updateAttendanceSchema), attendanceController.updateAttendance.bind(attendanceController));

export default router;
