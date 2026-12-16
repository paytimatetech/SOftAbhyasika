import { randomUUID } from 'node:crypto';
import cors from 'cors';
import type { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import { env } from '../config/env.js';
import { AppError } from './errorHandler.js';

/**
 * Attaches a unique correlation ID to every request & response for security tracing.
 */
export function attachRequestId(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const requestId = randomUUID();
  res.locals.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);
  void req;
  next();
}

/**
 * Hardened HTTP security headers via Helmet.
 */
export const helmetMiddleware = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'none'"],
      frameAncestors: ["'none'"],
    },
  },
  crossOriginResourcePolicy: { policy: 'same-origin' },
  frameguard: { action: 'deny' },
  referrerPolicy: { policy: 'no-referrer' },
});

/**
 * Strict CORS allowlist preventing unauthorized cross-origin credential requests.
 */
export const corsMiddleware = cors({
  origin(origin, callback) {
    // Allow non-browser server/CLI health checks (no Origin header) in dev/test
    if (!origin) {
      callback(null, true);
      return;
    }

    if (env.CORS_ORIGIN.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(
      new AppError(403, 'CORS_ORIGIN_BLOCKED', 'Origin not allowed by CORS policy'),
    );
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Owner-Pin', 'Idempotency-Key'],
  maxAge: 600,
});
