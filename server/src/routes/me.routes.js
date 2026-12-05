import { Router } from 'express';
import { z } from 'zod';
import * as me from '../controllers/me.controller.js';
import { myLeads, updateLeadStatus } from '../controllers/lead.controller.js';
import { authorize, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(protect);

router.get('/favorites', me.listFavorites);
router.post('/favorites/:id', me.addFavorite);
router.delete('/favorites/:id', me.removeFavorite);

router.get('/alerts', me.listAlerts);
router.post(
  '/alerts',
  validate({ body: z.object({ name: z.string().max(80).optional(), filters: z.record(z.any()), frequency: z.enum(['instant', 'daily', 'weekly']).optional() }) }),
  me.createAlert,
);
router.delete('/alerts/:id', me.deleteAlert);

const sellers = authorize('owner', 'broker', 'admin');
router.get('/stats', sellers, me.myStats);
router.get('/leads', sellers, myLeads);
router.patch('/leads/:id', sellers, validate({ body: z.object({ status: z.enum(['novo', 'respondido', 'visita', 'fechado', 'perdido']) }) }), updateLeadStatus);

export default router;
