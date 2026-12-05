import { Router } from 'express';
import { z } from 'zod';
import * as ctrl from '../controllers/plan.controller.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.get('/', ctrl.listPlans);
router.post('/checkout', protect, validate({ body: z.object({ planId: z.string().min(1) }) }), ctrl.checkout);
router.post('/payments/:id/confirm-mock', protect, ctrl.confirmMock);
export default router;
