import { Router } from 'express';
import { body, param } from 'express-validator';
import * as controller from '../controllers/support.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { validate } from '../validators/index.js';

const router = Router();
router.use(requireAuth);
router.get('/mine', controller.mine);
router.post('/mine/messages', [body('content').trim().isLength({ min: 1, max: 4000 })], validate, controller.sendMine);
router.get('/', requireAdmin, controller.list);
router.post('/broadcast', requireAdmin, [body('content').trim().isLength({ min: 1, max: 4000 }), body('userIds').optional().isArray({ max: 500 }), body('userIds.*').optional().isMongoId()], validate, controller.broadcast);
router.get('/:userId', requireAdmin, [param('userId').isMongoId()], validate, controller.get);
router.post('/:userId/messages', requireAdmin, [param('userId').isMongoId(), body('content').trim().isLength({ min: 1, max: 4000 })], validate, controller.reply);
export default router;
