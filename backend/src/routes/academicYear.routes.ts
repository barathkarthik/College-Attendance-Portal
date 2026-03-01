import { Router } from 'express';
import { academicYearController } from '../controllers/academicYear.controller';
import { authenticate, requireRoles, validate } from '../middleware';
import { createAcademicYearSchema } from '../utils/validation/academicYear.schemas';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  requireRoles('student', 'admin'),
  academicYearController.getAcademicYears.bind(academicYearController)
);
router.get(
  '/current',
  requireRoles('student', 'admin'),
  academicYearController.getCurrentAcademicYear.bind(academicYearController)
);
router.post(
  '/',
  requireRoles('admin'),
  validate(createAcademicYearSchema),
  academicYearController.createAcademicYear.bind(academicYearController)
);
router.patch(
  '/:id/activate',
  requireRoles('admin'),
  academicYearController.activateAcademicYear.bind(academicYearController)
);

export default router;
