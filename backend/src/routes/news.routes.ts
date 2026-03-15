import { Router } from 'express';
import { newsController } from '../controllers/news.controller';
import { authenticate, requireRoles } from '../middleware';

const router = Router();

router.use(authenticate);

router.get('/', requireRoles('student', 'admin', 'teacher', 'faculty'), newsController.getNews.bind(newsController));
router.get('/:newsId', requireRoles('student', 'admin', 'teacher', 'faculty'), newsController.getNewsById.bind(newsController));
router.post('/', requireRoles('admin', 'teacher', 'faculty'), newsController.createNews.bind(newsController));
router.patch('/:newsId', requireRoles('admin', 'teacher', 'faculty'), newsController.updateNews.bind(newsController));
router.delete('/:newsId', requireRoles('admin'), newsController.deleteNews.bind(newsController));

export default router;
