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

export default router;
