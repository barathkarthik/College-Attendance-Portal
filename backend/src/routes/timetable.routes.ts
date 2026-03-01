import { Router } from 'express';
import { timetableController } from '../controllers/timetable.controller';
import { authenticate, requireRoles } from '../middleware';

const router = Router();

router.use(authenticate);
router.use(requireRoles('student', 'admin'));

router.get('/semester', timetableController.getSemesterTimetable.bind(timetableController));
router.get('/exam', timetableController.getExamTimetable.bind(timetableController));

export default router;
