import { Router } from 'express';
import { z } from 'zod';
import * as ctrl from '../controllers/admin.controller.js';
import { authorize, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(protect, authorize('admin'));
router.get('/overview', ctrl.overview);
router.get('/properties', ctrl.listForModeration);
router.patch(
  '/properties/:id',
  validate({ body: z.object({ action: z.enum(['approve', 'reject']).optional(), reason: z.string().max(300).optional(), featured: z.boolean().optional() }) }),
  ctrl.moderate,
);
router.get('/reports', ctrl.listReports);
router.patch('/reports/:id/resolve', ctrl.resolveReport);
export default router;
