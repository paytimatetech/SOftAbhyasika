import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { AppError } from './errorHandler.js';

/**
 * Validates and strips unknown keys from req.body (Mass Assignment prevention).
 */
export function validateBody<T extends ZodTypeAny>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      next(
        new AppError(
          400,
          'VALIDATION_ERROR',
          'Request body validation failed',
          result.error.flatten().fieldErrors,
        ),
      );
      return;
    }
    req.body = result.data;
    next();
  };
}

/**
 * Validates URL query parameters against a strict Zod schema.
 */
export function validateQuery<T extends ZodTypeAny>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      next(
        new AppError(
          400,
          'VALIDATION_ERROR',
          'Query parameter validation failed',
          result.error.flatten().fieldErrors,
        ),
      );
      return;
    }
    req.query = result.data;
    next();
  };
}

/**
 * Validates route path parameters (e.g. UUID checks preventing injection/garbage).
 */
export function validateParams<T extends ZodTypeAny>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      next(
        new AppError(
          400,
          'INVALID_PATH_PARAM',
          'Invalid route parameter',
          result.error.flatten().fieldErrors,
        ),
      );
      return;
    }
    req.params = result.data;
    next();
  };
}
