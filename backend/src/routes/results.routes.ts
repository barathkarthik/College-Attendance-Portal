import { Router } from 'express';
import { resultsController } from '../controllers/results.controller';
import { authenticate, requireRoles, validate } from '../middleware';
import { updateResultSchema } from '../utils/validation/results.schemas';

const router = Router();

router.use(authenticate);

router.get('/pdf', requireRoles('student', 'admin', 'teacher', 'faculty'), resultsController.getMarksheetPdf.bind(resultsController));
router.get('/', requireRoles('student', 'admin', 'teacher', 'faculty'), resultsController.getResults.bind(resultsController));
router.get('/:subjectId', requireRoles('student', 'admin', 'teacher', 'faculty'), resultsController.getResultsBySubject.bind(resultsController));
router.patch('/', requireRoles('admin', 'teacher', 'faculty'), validate(updateResultSchema), resultsController.updateResult.bind(resultsController));

export default router;
