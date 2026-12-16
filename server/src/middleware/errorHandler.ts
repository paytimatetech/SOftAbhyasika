import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';

/**
 * Structured operational error carrying an explicit HTTP status & safe client code.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(
    statusCode: number,
    code: string,
    message: string,
    details?: unknown,
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    requestId: res.locals.requestId,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `Endpoint ${req.method} ${req.originalUrl} does not exist`,
    },
  });
}

/**
 * Global error handler that prevents leaking SQL queries, paths, or stack traces.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const requestId = res.locals.requestId;

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      requestId,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details !== undefined ? { details: err.details } : {}),
      },
    });
    return;
  }

  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({
      success: false,
      requestId,
      error: {
        code: 'MALFORMED_JSON',
        message: 'Invalid JSON request payload',
      },
    });
    return;
  }

  if (env.NODE_ENV !== 'production') {
    console.error('[Unhandled Server Error]', err);
  }

  res.status(500).json({
    success: false,
    requestId,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred',
    },
  });
}
