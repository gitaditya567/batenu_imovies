import { Router } from 'express';
import authRoutes from './auth.routes.js';
import propertyRoutes from './property.routes.js';
import meRoutes from './me.routes.js';
import planRoutes from './plan.routes.js';
import adminRoutes from './admin.routes.js';
import { cities, localities } from '../controllers/locality.controller.js';
import { uploadPropertyImages } from '../controllers/upload.controller.js';
import { authorize, protect } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
router.use('/auth', authRoutes);
router.use('/properties', propertyRoutes);
router.use('/me', meRoutes);
router.use('/plans', planRoutes);
router.use('/admin', adminRoutes);
router.get('/localities', localities);
router.get('/cities', cities);
router.post('/uploads', protect, authorize('owner', 'broker', 'admin'), uploadImages, uploadPropertyImages);

export default router;
