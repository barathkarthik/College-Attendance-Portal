import { Router } from 'express';
import { semesterController } from '../controllers/semester.controller';
import { authenticate, requireRoles, validate } from '../middleware';
import { createSemesterSchema } from '../utils/validation/semester.schemas';

const router = Router();

router.use(authenticate);

router.get('/', requireRoles('student', 'admin', 'accounts'), semesterController.getSemesters.bind(semesterController));
router.get('/current', requireRoles('student', 'admin', 'accounts'), semesterController.getCurrentSemester.bind(semesterController));
router.post('/', requireRoles('admin'), validate(createSemesterSchema), semesterController.createSemester.bind(semesterController));

export default router;
