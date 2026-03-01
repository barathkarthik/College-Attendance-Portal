import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { validate, authenticate, requireRoles } from '../middleware';
import {
  firstLoginSchema,
  loginSchema,
  facultyFirstLoginSchema,
  facultyLoginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  refreshSchema,
} from '../utils/validation/auth.schemas';

const router = Router();

router.post('/first-login', validate(firstLoginSchema), authController.firstLogin.bind(authController));
router.post('/login', validate(loginSchema), authController.login.bind(authController));
router.post('/faculty-first-login', validate(facultyFirstLoginSchema), authController.facultyFirstLogin.bind(authController));
router.post('/faculty-login', validate(facultyLoginSchema), authController.facultyLogin.bind(authController));
router.post('/forgot-password', validate(forgotPasswordSchema), authController.forgotPassword.bind(authController));
router.post('/reset-password', validate(resetPasswordSchema), authController.resetPassword.bind(authController));
router.post('/refresh', validate(refreshSchema), authController.refresh.bind(authController));
router.get('/me', authenticate, requireRoles('student', 'admin', 'accounts', 'teacher', 'faculty'), authController.me.bind(authController));

export default router;
