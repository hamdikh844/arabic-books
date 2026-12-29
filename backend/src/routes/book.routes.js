import { Router } from 'express';
import * as controller from '../controllers/book.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { bookCreateRules, idRules, paginationRules, validate } from '../validators/index.js';
import { pdfUpload } from '../middleware/upload.middleware.js';
const router = Router();
router.get('/', paginationRules, validate, controller.list);
router.get('/admin/all', requireAuth, requireAdmin, controller.listAdmin);
router.post('/:id/pdf', requireAuth, requireAdmin, idRules, validate, pdfUpload.single('pdf'), controller.uploadPdf);
router.get('/:id/pdf', idRules, validate, controller.downloadPdf);
router.get('/:id', idRules, validate, controller.get);
router.post('/', requireAuth, requireAdmin, bookCreateRules, validate, controller.create);
router.put('/:id', requireAuth, requireAdmin, idRules, validate, controller.update);
router.delete('/:id', requireAuth, requireAdmin, idRules, validate, controller.remove);
export default router;




