import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import * as ctrl from '../controllers/property.controller.js';
import { createLead } from '../controllers/lead.controller.js';
import { authorize, optionalAuth, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  leadSchema,
  propertyBodySchema,
  propertyUpdateSchema,
  reportSchema,
  searchQuerySchema,
} from '../validators/property.validators.js';

const router = Router();
const leadLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 15, standardHeaders: 'draft-7', legacyHeaders: false });
const sellers = authorize('owner', 'broker', 'admin');

router.get('/', validate({ query: searchQuerySchema }), ctrl.searchProperties);
router.get('/featured', ctrl.featuredProperties);
router.get('/mine', protect, sellers, ctrl.myProperties);
router.get('/slug/:slug', optionalAuth, ctrl.getPropertyBySlug);

router.post('/', protect, sellers, validate({ body: propertyBodySchema }), ctrl.createProperty);
router.patch('/:id', protect, sellers, validate({ body: propertyUpdateSchema }), ctrl.updateProperty);
router.patch('/:id/status', protect, sellers, validate({ body: z.object({ status: z.string() }) }), ctrl.setPropertyStatus);
router.delete('/:id', protect, sellers, ctrl.deleteProperty);

router.post('/:id/leads', leadLimiter, optionalAuth, validate({ body: leadSchema }), createLead);
router.post('/:id/contact', leadLimiter, validate({ body: z.object({ channel: z.enum(['whatsapp', 'telefone']) }) }), ctrl.trackContact);
router.post('/:id/report', leadLimiter, validate({ body: reportSchema }), ctrl.reportProperty);

export default router;
