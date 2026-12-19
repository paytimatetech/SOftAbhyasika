import { Router } from 'express';
import { prisma } from '../lib/prisma.js';

export const healthRouter = Router();

/**
 * Public liveness check — confirms Express + security middleware boot.
 */
healthRouter.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'ams-library-backend',
    status: 'ok',
    timestamp: new Date().toISOString(),
    requestId: res.locals.requestId,
  });
});

/**
 * Readiness check — verifies live PostgreSQL database connectivity without exposing secrets.
 */
healthRouter.get('/db', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      success: true,
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.status(503).json({
      success: false,
      database: 'unavailable',
      message: 'PostgreSQL connection unavailable. Check DATABASE_URL or Docker container.',
    });
  }
});
