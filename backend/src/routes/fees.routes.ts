import { Router } from 'express';
import { feesController } from '../controllers/fees.controller';
import { authenticate, requireRoles, validate } from '../middleware';
import { assignFeeSchema, payFeeSchema } from '../utils/validation/fees.schemas';

const router = Router();

router.use(authenticate);

router.get('/', requireRoles('student', 'admin', 'accounts'), feesController.getFees.bind(feesController));
router.get('/history', requireRoles('student', 'admin', 'accounts'), feesController.getHistory.bind(feesController));
router.get('/fee-types', requireRoles('admin', 'accounts'), feesController.getFeeTypes.bind(feesController));
router.get('/unpaid', requireRoles('admin', 'accounts'), feesController.getUnpaidList.bind(feesController));
router.post('/assign', requireRoles('admin'), validate(assignFeeSchema), feesController.assignFee.bind(feesController));
router.post('/pay', requireRoles('student'), validate(payFeeSchema), feesController.payFee.bind(feesController));
router.get('/:id/receipt', requireRoles('student', 'admin', 'accounts'), feesController.getReceipt.bind(feesController));
router.post('/run-overdue', requireRoles('admin'), feesController.runOverdueCheck.bind(feesController));

export default router;
