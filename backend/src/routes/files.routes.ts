import { Router } from 'express';
import { fileController } from '../controllers/file.controller';
import { authenticate } from '../middleware';

const router = Router();

router.use(authenticate);

router.get('/:filename', fileController.getFile.bind(fileController));

export default router;
