import { Router } from 'express';
import { teacherController } from '../controllers/teacher.controller';
import { authenticate, requireRoles } from '../middleware';

const router = Router();

router.use(authenticate);
router.use(requireRoles('teacher', 'faculty'));

router.get('/subjects', teacherController.getSubjects.bind(teacherController));
router.get('/students', teacherController.getStudents.bind(teacherController));
router.get('/attendance', teacherController.getAttendance.bind(teacherController));
router.get('/results', teacherController.getResults.bind(teacherController));

export default router;
