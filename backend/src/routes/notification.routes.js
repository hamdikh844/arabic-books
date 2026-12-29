import { Router } from 'express';
import { param } from 'express-validator';
import * as controller from '../controllers/notification.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../validators/index.js';

const router = Router();
router.use(requireAuth);
router.get('/', controller.listMine);
router.patch('/read-all', controller.markAllRead);
router.patch('/:id/read', [param('id').isMongoId()], validate, controller.markRead);
export default router;
