import { Router } from 'express';
import { notificationController } from '../controllers/notification.controller';
import { authenticate, requireRoles } from '../middleware';

const router = Router();

router.use(authenticate);
router.use(requireRoles('student'));

router.get(
  '/',
  notificationController.getNotifications.bind(notificationController)
);
router.get(
  '/unread-count',
  notificationController.getUnreadCount.bind(notificationController)
);
router.patch(
  '/:id/read',
  notificationController.markAsRead.bind(notificationController)
);

export default router;
