import { Router } from 'express';
import authRoutes from './auth.routes';
import attendanceRoutes from './attendance.routes';
import timetableRoutes from './timetable.routes';
import resultsRoutes from './results.routes';
import reexamRoutes from './reexam.routes';
import feesRoutes from './fees.routes';
import newsRoutes from './news.routes';
import semesterRoutes from './semester.routes';
import academicYearRoutes from './academicYear.routes';
import notificationRoutes from './notification.routes';
import adminRoutes from './admin.routes';
import teacherRoutes from './teacher.routes';
import facultyRoutes from './faculty.routes';
import profileRoutes from './profile.routes';
import fileRoutes from './file.routes';
import filesRoutes from './files.routes';

const router = Router();
const API_PREFIX = '/api/v1';

router.use(`${API_PREFIX}/auth`, authRoutes);
router.use(`${API_PREFIX}/attendance`, attendanceRoutes);
router.use(`${API_PREFIX}/timetable`, timetableRoutes);
router.use(`${API_PREFIX}/results`, resultsRoutes);
router.use(`${API_PREFIX}/reexam`, reexamRoutes);
router.use(`${API_PREFIX}/fees`, feesRoutes);
router.use(`${API_PREFIX}/news`, newsRoutes);
router.use(`${API_PREFIX}/semesters`, semesterRoutes);
router.use(`${API_PREFIX}/academic-years`, academicYearRoutes);
router.use(`${API_PREFIX}/notifications`, notificationRoutes);
router.use(`${API_PREFIX}/admin`, adminRoutes);
router.use(`${API_PREFIX}/teacher`, teacherRoutes);
router.use(`${API_PREFIX}/faculty`, facultyRoutes);
router.use(`${API_PREFIX}/profile`, profileRoutes);
router.use(`${API_PREFIX}/upload`, fileRoutes);
router.use(`${API_PREFIX}/files`, filesRoutes);

router.get(`${API_PREFIX}/health`, (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
