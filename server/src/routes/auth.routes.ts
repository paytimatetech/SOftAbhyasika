import type { Prisma } from '@prisma/client';
import { Router, type Request, type Response } from 'express';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { authRateLimiter, pinRateLimiter } from '../middleware/rateLimiters.js';
import { validateBody } from '../middleware/validate.js';
import { AppError } from '../middleware/errorHandler.js';
import { writeAuditLog } from '../services/audit.service.js';
import {
  generateNumericOtp,
  hashSecret,
  sha256,
  timingSafeHashEquals,
  verifySecret,
} from '../utils/crypto.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.js';
import {
  changePinSchema,
  loginSchema,
  normalizeIndianPhone,
  registerSchema,
  sendOtpSchema,
  verifyOtpSchema,
} from '../validators/auth.schemas.js';

export const authRouter = Router();

const REFRESH_COOKIE_NAME = 'ams_refresh_token';
const MAX_FAILED_LOGIN_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;
const OTP_EXPIRY_MS = 5 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 3;

function setRefreshCookie(res: Response, token: string, expiresAt: Date): void {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'strict' : 'lax',
    path: '/api/auth',
    expires: expiresAt,
  });
}

function clearRefreshCookie(res: Response): void {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'strict' : 'lax',
    path: '/api/auth',
  });
}

function sanitizeUser(user: {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  role: string;
  branchId: string;
  twoFactorEnabled: boolean;
  branch?: { id: string; code: string; name: string } | null;
  studentProfile?: { id: string; studentCode: string; status: string } | null;
}) {
  return {
    id: user.id,
    fullName: user.fullName,
    phone: user.phone,
    email: user.email,
    role: user.role,
    branchId: user.branchId,
    twoFactorEnabled: user.twoFactorEnabled,
    branch: user.branch ?? null,
    studentProfile: user.studentProfile ?? null,
  };
}

async function issueSessionTokens(
  user: {
    id: string;
    role: 'OWNER' | 'STAFF' | 'STUDENT';
    branchId: string;
  },
  req: Request,
  res: Response,
): Promise<{ accessToken: string }> {
  const accessToken = signAccessToken({
    sub: user.id,
    role: user.role,
    branchId: user.branchId,
  });
  const refresh = signRefreshToken(user.id);

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: sha256(refresh.token),
      deviceInfo: req.get('user-agent')?.slice(0, 120) ?? null,
      ipAddress: req.ip ?? null,
      expiresAt: refresh.expiresAt,
    },
  });

  setRefreshCookie(res, refresh.token, refresh.expiresAt);
  return { accessToken };
}

/**
 * POST /api/auth/register
 * Registers a STUDENT under a target branch OR registers an OWNER with a brand-new Branch.
 */
authRouter.post(
  '/register',
  authRateLimiter,
  validateBody(registerSchema),
  async (req, res, next) => {
    try {
      const {
        fullName,
        phone,
        email,
        password,
        role,
        branchCode,
        libraryName,
        libraryAddress,
        ownerPin,
        examGoal,
      } = req.body as {
        fullName: string;
        phone: string;
        email?: string;
        password: string;
        role: 'STUDENT' | 'OWNER';
        branchCode?: string;
        libraryName?: string;
        libraryAddress?: string;
        ownerPin?: string;
        examGoal?: string;
      };

      const normalizedEmail = email ? email.toLowerCase() : null;

      const existing = await prisma.user.findFirst({
        where: {
          OR: [
            { phone },
            ...(normalizedEmail ? [{ email: normalizedEmail }] : []),
          ],
        },
        select: { id: true },
      });

      if (existing) {
        next(
          new AppError(
            409,
            'ACCOUNT_EXISTS',
            'An account with this mobile number or email already exists',
          ),
        );
        return;
      }

      const passwordHash = await hashSecret(password);
      const pinHash =
        role === 'OWNER' && ownerPin
          ? await hashSecret(ownerPin, env.OWNER_PIN_PEPPER)
          : null;

      const created = await prisma.$transaction(
        async (tx: Prisma.TransactionClient) => {
          let targetBranch;

          if (role === 'OWNER') {
            const count = await tx.branch.count();
            const generatedCode = `BR-${String(count + 1).padStart(2, '0')}`;
            targetBranch = await tx.branch.create({
              data: {
                code: generatedCode,
                name: libraryName ?? 'New Study Branch',
                address: libraryAddress ?? 'Main City Center',
                phone,
                supportEmail: normalizedEmail ?? 'ops@abhyasikastudy.in',
                openingHours: '06:00 AM – 11:00 PM',
                status: 'ACTIVE',
                isPrimaryHq: count === 0,
              },
            });
          } else {
            targetBranch = branchCode
              ? await tx.branch.findUnique({ where: { code: branchCode } })
              : await tx.branch.findFirst({ orderBy: { createdAt: 'asc' } });

            if (!targetBranch) {
              throw new AppError(
                404,
                'BRANCH_NOT_FOUND',
                'Selected study branch was not found',
              );
            }
          }

          const user = await tx.user.create({
            data: {
              fullName,
              phone,
              email: normalizedEmail,
              role,
              branchId: targetBranch.id,
              passwordHash,
              pinHash,
            },
          });

          let studentProfile = null;
          if (role === 'STUDENT') {
            const stuCount = await tx.studentProfile.count();
            studentProfile = await tx.studentProfile.create({
              data: {
                userId: user.id,
                branchId: targetBranch.id,
                studentCode: `STU-${1001 + stuCount}`,
                examGoal: examGoal ?? null,
                status: 'ACTIVE',
              },
            });
          }

          return {
            user,
            branch: {
              id: targetBranch.id,
              code: targetBranch.code,
              name: targetBranch.name,
            },
            studentProfile: studentProfile
              ? {
                  id: studentProfile.id,
                  studentCode: studentProfile.studentCode,
                  status: studentProfile.status,
                }
              : null,
          };
        },
      );

      const { accessToken } = await issueSessionTokens(created.user, req, res);

      await writeAuditLog({
        actorId: created.user.id,
        actorRole: created.user.role,
        branchId: created.branch.id,
        action: 'USER_REGISTERED',
        entityType: 'User',
        entityId: created.user.id,
        req,
        metadata: { role: created.user.role, branchCode: created.branch.code },
      });

      res.status(201).json({
        success: true,
        accessToken,
        user: sanitizeUser({
          ...created.user,
          branch: created.branch,
          studentProfile: created.studentProfile,
        }),
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * POST /api/auth/login
 * Constant-time password verification + automatic brute-force lockout (5 tries -> 15 min lock).
 */
authRouter.post(
  '/login',
  authRateLimiter,
  validateBody(loginSchema),
  async (req, res, next) => {
    try {
      const { identifier, password } = req.body as {
        identifier: string;
        password: string;
      };

      const isEmail = identifier.includes('@');
      const normalized = isEmail
        ? identifier.toLowerCase()
        : normalizeIndianPhone(identifier);

      const user = await prisma.user.findFirst({
        where: isEmail ? { email: normalized } : { phone: normalized },
        include: {
          branch: { select: { id: true, code: true, name: true } },
          studentProfile: {
            select: { id: true, studentCode: true, status: true },
          },
        },
      });

      // Generic error message prevents user enumeration
      if (!user || !user.isActive) {
        next(new AppError(401, 'INVALID_CREDENTIALS', 'Invalid login credentials'));
        return;
      }

      if (user.lockedUntil && user.lockedUntil > new Date()) {
        next(
          new AppError(
            423,
            'ACCOUNT_LOCKED',
            'Too many failed logins. Account temporarily locked for 15 minutes.',
          ),
        );
        return;
      }

      const validPassword = await verifySecret(password, user.passwordHash);
      if (!validPassword) {
        const nextAttempts = user.failedLoginCount + 1;
        const shouldLock = nextAttempts >= MAX_FAILED_LOGIN_ATTEMPTS;

        await prisma.user.update({
          where: { id: user.id },
          data: {
            failedLoginCount: shouldLock ? 0 : nextAttempts,
            lockedUntil: shouldLock
              ? new Date(Date.now() + LOCK_DURATION_MS)
              : null,
          },
        });

        await writeAuditLog({
          actorId: user.id,
          actorRole: user.role,
          branchId: user.branchId,
          action: shouldLock ? 'ACCOUNT_LOCKED' : 'LOGIN_FAILED',
          entityType: 'User',
          entityId: user.id,
          req,
          metadata: { attempts: nextAttempts },
        });

        next(
          new AppError(
            shouldLock ? 423 : 401,
            shouldLock ? 'ACCOUNT_LOCKED' : 'INVALID_CREDENTIALS',
            shouldLock
              ? 'Account locked for 15 minutes due to repeated failed attempts'
              : 'Invalid login credentials',
          ),
        );
        return;
      }

      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginCount: 0,
          lockedUntil: null,
          lastLoginAt: new Date(),
        },
      });

      const { accessToken } = await issueSessionTokens(user, req, res);

      await writeAuditLog({
        actorId: user.id,
        actorRole: user.role,
        branchId: user.branchId,
        action: 'USER_LOGIN',
        entityType: 'User',
        entityId: user.id,
        req,
      });

      res.status(200).json({
        success: true,
        accessToken,
        user: sanitizeUser(user),
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * POST /api/auth/send-otp
 * Generates CSPRNG 6-digit OTP, stores SHA-256 hash + 5m TTL, invalidates old OTPs.
 */
authRouter.post(
  '/send-otp',
  authRateLimiter,
  validateBody(sendOtpSchema),
  async (req, res, next) => {
    try {
      const { phone, purpose } = req.body as {
        phone: string;
        purpose: 'LOGIN' | 'RESET_PASSWORD';
      };

      const user = await prisma.user.findUnique({
        where: { phone },
        select: { id: true, role: true, branchId: true, isActive: true },
      });

      // Avoid leaking whether phone exists in production responses
      if (!user || !user.isActive) {
        res.status(200).json({
          success: true,
          message: 'If this mobile number is registered, an OTP has been dispatched.',
        });
        return;
      }

      const rawOtp = generateNumericOtp();
      const otpHash = sha256(`${rawOtp}:${env.OWNER_PIN_PEPPER}`);
      const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS);

      await prisma.$transaction([
        prisma.otpVerification.updateMany({
          where: { phone, purpose, verifiedAt: null },
          data: { expiresAt: new Date() },
        }),
        prisma.otpVerification.create({
          data: {
            userId: user.id,
            phone,
            otpHash,
            purpose,
            expiresAt,
          },
        }),
      ]);

      await writeAuditLog({
        actorId: user.id,
        actorRole: user.role,
        branchId: user.branchId,
        action: 'OTP_SENT',
        entityType: 'OtpVerification',
        req,
        metadata: { purpose },
      });

      res.status(200).json({
        success: true,
        message: '6-digit verification OTP sent (expires in 5 minutes).',
        ...(env.NODE_ENV === 'development' ? { devOtpPreview: rawOtp } : {}),
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * POST /api/auth/verify-otp
 * Constant-time OTP verification with max 3 attempts per OTP before invalidation.
 */
authRouter.post(
  '/verify-otp',
  authRateLimiter,
  validateBody(verifyOtpSchema),
  async (req, res, next) => {
    try {
      const { phone, otp, purpose, newPassword } = req.body as {
        phone: string;
        otp: string;
        purpose: 'LOGIN' | 'RESET_PASSWORD';
        newPassword?: string;
      };

      const record = await prisma.otpVerification.findFirst({
        where: { phone, purpose, verifiedAt: null },
        orderBy: { createdAt: 'desc' },
      });

      if (!record || record.expiresAt <= new Date()) {
        next(new AppError(400, 'OTP_EXPIRED', 'OTP has expired or does not exist'));
        return;
      }

      if (record.attempts >= MAX_OTP_ATTEMPTS) {
        next(
          new AppError(
            429,
            'OTP_LOCKED',
            'Maximum wrong OTP attempts reached. Request a new OTP.',
          ),
        );
        return;
      }

      const providedHash = sha256(`${otp}:${env.OWNER_PIN_PEPPER}`);
      const isMatch = timingSafeHashEquals(providedHash, record.otpHash);

      if (!isMatch) {
        await prisma.otpVerification.update({
          where: { id: record.id },
          data: { attempts: { increment: 1 } },
        });
        next(new AppError(401, 'INVALID_OTP', 'Invalid verification OTP'));
        return;
      }

      if (!record.userId) {
        next(new AppError(404, 'USER_NOT_FOUND', 'Registered user not found'));
        return;
      }

      const user = await prisma.user.findUnique({
        where: { id: record.userId },
        include: {
          branch: { select: { id: true, code: true, name: true } },
          studentProfile: {
            select: { id: true, studentCode: true, status: true },
          },
        },
      });

      if (!user || !user.isActive) {
        next(new AppError(401, 'ACCOUNT_INACTIVE', 'Account is inactive'));
        return;
      }

      await prisma.otpVerification.update({
        where: { id: record.id },
        data: { verifiedAt: new Date() },
      });

      if (purpose === 'RESET_PASSWORD') {
        if (!newPassword) {
          next(
            new AppError(
              400,
              'NEW_PASSWORD_REQUIRED',
              'newPassword is required for RESET_PASSWORD flow',
            ),
          );
          return;
        }
        const updatedHash = await hashSecret(newPassword);
        await prisma.$transaction([
          prisma.user.update({
            where: { id: user.id },
            data: { passwordHash: updatedHash, failedLoginCount: 0, lockedUntil: null },
          }),
          // Revoke all old sessions after password reset
          prisma.refreshToken.updateMany({
            where: { userId: user.id, revokedAt: null },
            data: { revokedAt: new Date() },
          }),
        ]);
      }

      const { accessToken } = await issueSessionTokens(user, req, res);

      await writeAuditLog({
        actorId: user.id,
        actorRole: user.role,
        branchId: user.branchId,
        action: purpose === 'RESET_PASSWORD' ? 'PASSWORD_RESET_OTP' : 'OTP_LOGIN',
        entityType: 'User',
        entityId: user.id,
        req,
      });

      res.status(200).json({
        success: true,
        accessToken,
        user: sanitizeUser(user),
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * POST /api/auth/refresh
 * Rotates HttpOnly refresh cookie & detects stolen token replay (revokes all sessions on reuse).
 */
authRouter.post('/refresh', authRateLimiter, async (req, res, next) => {
  try {
    const rawCookie = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    if (!rawCookie) {
      next(new AppError(401, 'NO_REFRESH_COOKIE', 'Refresh session cookie is missing'));
      return;
    }

    let claims;
    try {
      claims = verifyRefreshToken(rawCookie);
    } catch {
      clearRefreshCookie(res);
      next(new AppError(401, 'INVALID_REFRESH_TOKEN', 'Refresh session invalid or expired'));
      return;
    }

    const tokenHash = sha256(rawCookie);
    const stored = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!stored) {
      clearRefreshCookie(res);
      next(new AppError(401, 'SESSION_NOT_FOUND', 'Refresh session not recognized'));
      return;
    }

    // Token Reuse Detection: if already revoked, attacker or client replayed old token -> revoke ALL
    if (stored.revokedAt !== null) {
      await prisma.refreshToken.updateMany({
        where: { userId: stored.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      await writeAuditLog({
        actorId: stored.userId,
        actorRole: stored.user.role,
        branchId: stored.user.branchId,
        action: 'REFRESH_TOKEN_REUSE_DETECTED',
        entityType: 'RefreshToken',
        entityId: stored.id,
        req,
      });
      clearRefreshCookie(res);
      next(
        new AppError(
          401,
          'TOKEN_REUSE_DETECTED',
          'Session security anomaly detected. Please log in again.',
        ),
      );
      return;
    }

    if (stored.expiresAt <= new Date() || !stored.user.isActive || stored.user.id !== claims.sub) {
      clearRefreshCookie(res);
      next(new AppError(401, 'REFRESH_EXPIRED', 'Refresh session expired'));
      return;
    }

    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    const { accessToken } = await issueSessionTokens(stored.user, req, res);

    res.status(200).json({
      success: true,
      accessToken,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/logout
 * Revokes current refresh token in DB & clears HttpOnly cookie.
 */
authRouter.post('/logout', async (req, res, next) => {
  try {
    const rawCookie = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    if (rawCookie) {
      const tokenHash = sha256(rawCookie);
      const tokenRow = await prisma.refreshToken.findUnique({
        where: { tokenHash },
        include: { user: { select: { id: true, role: true, branchId: true } } },
      });
      if (tokenRow && !tokenRow.revokedAt) {
        await prisma.refreshToken.update({
          where: { id: tokenRow.id },
          data: { revokedAt: new Date() },
        });
        await writeAuditLog({
          actorId: tokenRow.user.id,
          actorRole: tokenRow.user.role,
          branchId: tokenRow.user.branchId,
          action: 'USER_LOGOUT',
          entityType: 'RefreshToken',
          entityId: tokenRow.id,
          req,
        });
      }
    }

    clearRefreshCookie(res);
    res.status(200).json({ success: true, message: 'Logged out cleanly' });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/auth/me
 * Returns authenticated user context safely without passwordHash or pinHash.
 */
authRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: {
        branch: { select: { id: true, code: true, name: true } },
        studentProfile: {
          select: { id: true, studentCode: true, status: true },
        },
      },
    });

    if (!user) {
      next(new AppError(404, 'USER_NOT_FOUND', 'User profile not found'));
      return;
    }

    res.status(200).json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/pin
 * Allows an authenticated OWNER to update their 4-digit hardware PIN after password re-check.
 */
authRouter.post(
  '/pin',
  requireAuth,
  requireRole('OWNER'),
  pinRateLimiter,
  validateBody(changePinSchema),
  async (req, res, next) => {
    try {
      const { currentPassword, newPin } = req.body as {
        currentPassword: string;
        newPin: string;
      };

      const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        select: { id: true, passwordHash: true, role: true, branchId: true },
      });

      if (!user) {
        next(new AppError(404, 'USER_NOT_FOUND', 'User not found'));
        return;
      }

      const valid = await verifySecret(currentPassword, user.passwordHash);
      if (!valid) {
        next(new AppError(401, 'INVALID_PASSWORD', 'Current password is incorrect'));
        return;
      }

      const newPinHash = await hashSecret(newPin, env.OWNER_PIN_PEPPER);
      await prisma.user.update({
        where: { id: user.id },
        data: { pinHash: newPinHash },
      });

      await writeAuditLog({
        actorId: user.id,
        actorRole: user.role,
        branchId: user.branchId,
        action: 'OWNER_PIN_UPDATED',
        entityType: 'User',
        entityId: user.id,
        req,
      });

      res.status(200).json({
        success: true,
        message: '4-digit Owner security PIN updated successfully',
      });
    } catch (err) {
      next(err);
    }
  },
);
