import { Router } from 'express';
import { profileController } from '../controllers/profile.controller';
import { authenticate, requireRoles, validate } from '../middleware';
import { updateProfileSchema, changePasswordSchema } from '../utils/validation/profile.schemas';

const router = Router();

router.use(authenticate);
router.use(requireRoles('student'));

router.get('/', profileController.getProfile.bind(profileController));
router.patch('/', validate(updateProfileSchema), profileController.updateProfile.bind(profileController));
router.patch(
  '/change-password',
  validate(changePasswordSchema),
  profileController.changePassword.bind(profileController)
);

export default router;
