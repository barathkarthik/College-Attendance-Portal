import { Router } from 'express';
import { newsController } from '../controllers/news.controller';
import { authenticate, requireRoles } from '../middleware';

const router = Router();

router.use(authenticate);

router.get('/', requireRoles('student', 'admin'), newsController.getNews.bind(newsController));
router.get('/:newsId', requireRoles('student', 'admin'), newsController.getNewsById.bind(newsController));
router.post('/', requireRoles('admin'), newsController.createNews.bind(newsController));
router.patch('/:newsId', requireRoles('admin'), newsController.updateNews.bind(newsController));
router.delete('/:newsId', requireRoles('admin'), newsController.deleteNews.bind(newsController));

export default router;
