import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { stripeWebhook } from './controllers/plan.controller.js';
import { errorHandler, notFound } from './middleware/error.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  // CLIENT_URL may include a sub-path (https://domain.com/imoveis); CORS compares only the origin.
  const allowedOrigins = env.clientUrl.split(',').map((u) => {
    try {
      return new URL(u.trim()).origin;
    } catch {
      return u.trim();
    }
  });
  app.use(cors({ origin: allowedOrigins, credentials: true }));
  app.use(compression());
  if (!env.isTest) app.use(morgan(env.isProd ? 'combined' : 'dev'));

  // Stripe needs the raw body to verify the signature, so this route comes before express.json().
  app.post('/api/plans/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use('/api', rateLimit({ windowMs: 60 * 1000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false }));
  app.use('/uploads', express.static(path.resolve('uploads'), { maxAge: '30d' }));

  app.use('/api', routes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
