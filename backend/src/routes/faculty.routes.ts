import { Router } from 'express';
import { facultyController } from '../controllers/faculty.controller';
import { authenticate, requireRoles, validate } from '../middleware';
import { markAttendanceSchema, facultyIcaSchema } from '../utils/validation/faculty.schemas';

const router = Router();

router.use(authenticate);
router.use(requireRoles('faculty'));

router.get('/subjects', facultyController.getSubjects.bind(facultyController));
router.post('/attendance/mark', validate(markAttendanceSchema), facultyController.markAttendance.bind(facultyController));
router.get('/attendance/subjects', facultyController.getAttendanceSubjects.bind(facultyController));
router.get('/attendance/:subjectId', facultyController.getAttendanceBySubject.bind(facultyController));
router.post('/results/ica', validate(facultyIcaSchema), facultyController.updateIcaMarks.bind(facultyController));

export default router;
