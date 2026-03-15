import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authenticate, requireRoles } from '../middleware';

const router = Router();

router.use(authenticate);
router.use(requireRoles('admin', 'accounts'));

router.get(
  '/dashboard-stats',
  adminController.getDashboardStats.bind(adminController)
);

router.get(
  '/audit-logs',
  adminController.getAuditLogs.bind(adminController)
);

router.get(
  '/analytics',
  adminController.getAnalytics.bind(adminController)
);

router.get(
  '/export/attendance',
  adminController.exportAttendance.bind(adminController)
);
router.get(
  '/export/fees',
  adminController.exportFees.bind(adminController)
);
router.get(
  '/export/results',
  adminController.exportResults.bind(adminController)
);
router.get(
  '/export/reexam',
  adminController.exportReExam.bind(adminController)
);

// Students management
router.get('/students', adminController.getStudents.bind(adminController));
router.post('/students', requireRoles('admin'), adminController.createStudent.bind(adminController));
router.patch('/students/:studentId', requireRoles('admin'), adminController.updateStudent.bind(adminController));
router.delete('/students/:studentId', requireRoles('admin'), adminController.deleteStudent.bind(adminController));

// Faculty management
router.get('/faculty', adminController.getFaculty.bind(adminController));
router.post('/faculty', requireRoles('admin'), adminController.createFaculty.bind(adminController));
router.patch('/faculty/:facultyId', requireRoles('admin'), adminController.updateFaculty.bind(adminController));
router.delete('/faculty/:facultyId', requireRoles('admin'), adminController.deleteFaculty.bind(adminController));

export default router;
