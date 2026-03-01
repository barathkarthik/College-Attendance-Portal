import { Router } from 'express';
import { fileController } from '../controllers/file.controller';
import { authenticate, requireRoles } from '../middleware';
import { createUploadMiddleware } from '../middleware/upload.middleware';
import type { AuthRequest } from '../types';

const router = Router();

const profileUpload = createUploadMiddleware(
  'profile',
  'profile',
  (req) => (req as AuthRequest).user?.studentId ?? 'unknown'
).single('file');

const receiptUpload = createUploadMiddleware(
  'receipts',
  'receipt',
  (req) => String((req as AuthRequest).body?.paymentId ?? '0')
).single('file');

const marksheetUpload = createUploadMiddleware(
  'marksheets',
  'marksheet',
  (req) => `${(req as AuthRequest).body?.studentId ?? ''}-${(req as AuthRequest).body?.semesterId ?? ''}`
).single('file');

router.use(authenticate);

router.post(
  '/profile-photo',
  requireRoles('student'),
  profileUpload,
  fileController.uploadProfilePhoto.bind(fileController)
);

router.post(
  '/receipt',
  requireRoles('student'),
  receiptUpload,
  fileController.uploadReceipt.bind(fileController)
);

router.post(
  '/marksheet',
  requireRoles('admin'),
  marksheetUpload,
  fileController.uploadMarksheet.bind(fileController)
);

export default router;
