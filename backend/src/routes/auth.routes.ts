import type { Prisma } from '@prisma/client';
import { Router } from 'express';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import {
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
  verifySupabaseAccessToken,
} from '../lib/supabase.js';
import {
  extractBearerToken,
  requireAuth,
  requireRole,
  resolvePrismaUserForSupabase,
} from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { authRateLimiter, pinRateLimiter } from '../middleware/rateLimiters.js';
import { validateBody } from '../middleware/validate.js';
import { writeAuditLog } from '../services/audit.service.js';
import { hashSecret, verifySecret } from '../utils/crypto.js';
import {
  changePinSchema,
  normalizeIndianPhone,
  supabaseSyncSchema,
} from '../validators/auth.schemas.js';

export const authRouter = Router();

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

/**
 * GET /api/auth/status — Exposes auth provider configuration status safely (no secrets).
 */
authRouter.get('/status', (_req, res) => {
  res.json({
    provider: 'supabase',
    configured: isSupabaseConfigured,
    adminProvisioningEnabled: isSupabaseAdminConfigured,
  });
});

/**
 * GET /api/auth/branches — Public read-only list of active libraries so new students can choose which library to join.
 * Exposes only non-sensitive display fields (no phone/email/financial data).
 */
authRouter.get('/branches', async (_req, res, next) => {
  try {
    const branches = await prisma.branch.findMany({
      where: { status: 'ACTIVE' },
      orderBy: [{ isPrimaryHq: 'desc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        code: true,
        name: true,
        address: true,
        openingHours: true,
      },
    });
    res.json({ success: true, branches });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/supabase/sync
 * Verifies a Supabase Access JWT and ensures a corresponding PostgreSQL User + Profile exists.
 */
authRouter.post(
  '/supabase/sync',
  authRateLimiter,
  validateBody(supabaseSyncSchema),
  async (req, res, next) => {
    try {
      const token = extractBearerToken(req);
      const sbUser = await verifySupabaseAccessToken(token);

      const existing = await resolvePrismaUserForSupabase(sbUser);
      if (existing) {
        if (!existing.isActive) {
          throw new AppError(403, 'ACCOUNT_INACTIVE', 'Account has been deactivated');
        }
        const fullUser = await prisma.user.findUniqueOrThrow({
          where: { id: existing.id },
          include: {
            branch: { select: { id: true, code: true, name: true } },
            studentProfile: { select: { id: true, studentCode: true, status: true } },
          },
        });
        res.json({
          success: true,
          user: sanitizeUser(fullUser),
        });
        return;
      }

      const body = req.body as {
        fullName?: string;
        phone?: string;
        role?: 'STUDENT';
        branchCode?: string;
        examGoal?: string;
      };

      const meta = (sbUser.user_metadata ?? {}) as Record<string, unknown>;
      // Public self-registration is strictly restricted to STUDENT to prevent cross-tenant OWNER takeover.
      // Existing OWNER accounts are resolved earlier via resolvePrismaUserForSupabase().
      const requestedRole = 'STUDENT' as const;

      const rawFullName =
        body.fullName ||
        (typeof meta.full_name === 'string' ? meta.full_name : '') ||
        sbUser.email?.split('@')[0] ||
        'Abhyasika Member';
      const cleanName = rawFullName.trim().slice(0, 80) || 'Abhyasika Member';

      const rawPhone =
        body.phone ||
        sbUser.phone ||
        (typeof meta.phone === 'string' ? meta.phone : '');
      const cleanPhone = rawPhone
        ? normalizeIndianPhone(rawPhone)
        : `+91${String(Math.floor(7000000000 + Math.random() * 2999999999))}`;

      const cleanEmail = sbUser.email ? sbUser.email.toLowerCase() : null;
      if (cleanEmail) {
        const dupEmail = await prisma.user.findUnique({ where: { email: cleanEmail }, select: { id: true } });
        if (dupEmail) {
          throw new AppError(409, 'DUPLICATE_EMAIL', 'An account with this email already exists. Sign in with your existing credentials.');
        }
      }
      const dupPhone = await prisma.user.findUnique({ where: { phone: cleanPhone }, select: { id: true } });
      if (dupPhone) {
        throw new AppError(
          409,
          'DUPLICATE_PHONE',
          'This mobile number is already registered with another account. Please use a different mobile number.',
        );
      }

      const pinHash = null;

      const createdUser = await prisma.$transaction(
        async (tx: Prisma.TransactionClient) => {
          const metaBranchCode =
            typeof meta.branch_code === 'string' ? meta.branch_code.trim() : '';
          const preferredCode = body.branchCode || metaBranchCode || 'BR-01';
          const branch =
            (await tx.branch.findUnique({ where: { code: preferredCode } })) ??
            (await tx.branch.findFirst({ orderBy: { createdAt: 'asc' } }));
          if (!branch) {
            throw new AppError(400, 'BRANCH_NOT_FOUND', 'No active library branch found');
          }
          const targetBranchId = branch.id;

          const user = await tx.user.create({
            data: {
              supabaseUid: sbUser.id,
              fullName: cleanName,
              phone: cleanPhone,
              email: cleanEmail,
              role: requestedRole,
              branchId: targetBranchId,
              passwordHash: 'SUPABASE_MANAGED',
              pinHash,
              twoFactorEnabled: false,
              lastLoginAt: new Date(),
            },
          });

          const existingCodes = await tx.studentProfile.findMany({
            select: { studentCode: true },
          });
          const maxNum = existingCodes.reduce((max, row) => {
            const m = /(\d+)$/.exec(row.studentCode);
            const n = m ? Number(m[1]) : 0;
            return n > max ? n : max;
          }, 1200);
          await tx.studentProfile.create({
            data: {
              userId: user.id,
              branchId: targetBranchId,
              studentCode: `STU-${maxNum + 1}`,
              examGoal: body.examGoal ?? null,
              status: 'ENQUIRY',
            },
          });

          return tx.user.findUniqueOrThrow({
            where: { id: user.id },
            include: {
              branch: { select: { id: true, code: true, name: true } },
              studentProfile: { select: { id: true, studentCode: true, status: true } },
            },
          });
        },
      );

      await writeAuditLog({
        actorId: createdUser.id,
        actorRole: createdUser.role,
        branchId: createdUser.branchId,
        action: 'SUPABASE_PROFILE_SYNCED',
        entityType: 'User',
        entityId: createdUser.id,
        req,
        metadata: { role: requestedRole, supabaseUid: sbUser.id },
      });

      res.status(201).json({
        success: true,
        user: sanitizeUser(createdUser),
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * GET /api/auth/me — Returns current authenticated Supabase-linked user profile.
 */
authRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: req.user!.id },
      include: {
        branch: { select: { id: true, code: true, name: true } },
        studentProfile: { select: { id: true, studentCode: true, status: true } },
      },
    });
    res.json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/logout — Logs audit event when user signs out of Supabase session.
 */
authRouter.post('/logout', requireAuth, async (req, res, next) => {
  try {
    await writeAuditLog({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      branchId: req.user!.branchId,
      action: 'SUPABASE_LOGOUT',
      entityType: 'User',
      entityId: req.user!.id,
      req,
    });
    res.json({ success: true, message: 'Signed out cleanly' });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/auth/pin — Sets or updates the 4-digit Owner Security PIN.
 */
authRouter.patch(
  '/pin',
  requireAuth,
  requireRole('OWNER'),
  pinRateLimiter,
  validateBody(changePinSchema),
  async (req, res, next) => {
    try {
      const { currentPin, newPin } = req.body as {
        currentPin?: string;
        newPin: string;
      };

      const owner = await prisma.user.findUniqueOrThrow({
        where: { id: req.user!.id },
        select: { pinHash: true },
      });

      if (owner.pinHash) {
        if (!currentPin) {
          throw new AppError(403, 'CURRENT_PIN_REQUIRED', 'Enter your current 4-digit PIN');
        }
        const ok = await verifySecret(currentPin, owner.pinHash, env.OWNER_PIN_PEPPER);
        if (!ok) {
          throw new AppError(403, 'INVALID_OWNER_PIN', 'Current security PIN is incorrect');
        }
      }

      const newPinHash = await hashSecret(newPin, env.OWNER_PIN_PEPPER);
      await prisma.user.update({
        where: { id: req.user!.id },
        data: { pinHash: newPinHash },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: req.user!.branchId,
        action: 'OWNER_PIN_UPDATED',
        entityType: 'User',
        entityId: req.user!.id,
        req,
      });

      res.json({ success: true, message: '4-digit Owner security PIN updated' });
    } catch (err) {
      next(err);
    }
  },
);
