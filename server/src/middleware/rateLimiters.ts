import rateLimit from 'express-rate-limit';

/**
 * Baseline API rate limiter to protect all routes against floods and scraping.
 */
export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests. Please wait a few minutes and try again.',
    },
  },
});

/**
 * Strict brute-force limiter for login, registration, OTP request, and verification endpoints.
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'AUTH_RATE_LIMITED',
      message: 'Too many authentication attempts. Try again after 15 minutes.',
    },
  },
});

/**
 * Ultra-strict limiter for 4-digit Owner PIN protected endpoints.
 */
export const pinRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'PIN_ATTEMPTS_EXCEEDED',
      message: 'Too many PIN verification attempts. Account action temporarily locked.',
    },
  },
});
