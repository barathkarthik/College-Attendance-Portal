import { Router } from 'express';
import { reexamController } from '../controllers/reexam.controller';
import { authenticate, requireRoles, validate } from '../middleware';
import { registerSchema, verifyPaymentSchema } from '../utils/validation/reexam.schemas';

const router = Router();

// Webhook has no auth - verify Razorpay signature instead
router.post('/webhook/payment', reexamController.paymentWebhook.bind(reexamController));

router.use(authenticate);
router.use(requireRoles('student'));

router.get('/eligibility', reexamController.getEligibility.bind(reexamController));
router.post('/register', validate(registerSchema), reexamController.register.bind(reexamController));
router.post('/verify-payment', validate(verifyPaymentSchema), reexamController.verifyPayment.bind(reexamController));
router.get('/status', reexamController.getStatus.bind(reexamController));

export default router;
