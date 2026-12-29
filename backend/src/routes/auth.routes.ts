import type { Prisma } from '@prisma/client';
import { Router } from 'express';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import {
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
  supabaseServerClient,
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
import { initializeBranchDefaults } from '../services/branchInit.service.js';
import { hashSecret, verifySecret } from '../utils/crypto.js';
import {
  autoConfirmRegisterSchema,
  changePinSchema,
  normalizeIndianPhone,
  supabaseSyncSchema,
} from '../validators/auth.schemas.js';

const isAutoConfirmRegisterEnabled =
  env.AUTO_CONFIRM_REGISTER !== undefined
    ? env.AUTO_CONFIRM_REGISTER === 'true'
    : env.NODE_ENV !== 'production';

async function provisionLocalUserAccount(input: {
  supabaseUid: string;
  fullName: string;
  phone: string;
  email: string | null;
  role: 'STUDENT' | 'OWNER';
  branchCode?: string;
  libraryName?: string;
  libraryAddress?: string;
  pinHash: string | null;
  examGoal?: string;
}) {
  return prisma.$transaction(
    async (tx: Prisma.TransactionClient) => {
      let targetBranchId: string;

      if (input.role === 'OWNER') {
        const existingBranches = await tx.branch.findMany({
          select: { code: true },
        });
        const maxBranchNum = existingBranches.reduce((max, row) => {
          const m = /(\d+)$/.exec(row.code);
          const n = m ? Number(m[1]) : 0;
          return n > max ? n : max;
        }, 0);
        const code = `BR-${String(maxBranchNum + 1).padStart(2, '0')}`;
        const branch = await tx.branch.create({
          data: {
            code,
            name: input.libraryName?.trim() || `${input.fullName} Study Hall`,
            address: input.libraryAddress?.trim() || 'Main Study Hall Road',
            phone: input.phone,
            supportEmail: input.email ?? 'support@abhyasika.com',
            managerName: input.fullName,
            openingHours: '06:00 AM – 11:00 PM',
            seatCapacity: 120,
            lockerCapacity: 24,
            isPrimaryHq: existingBranches.length === 0,
          },
        });
        await tx.feePolicy.create({
          data: { branchId: branch.id },
        });
        await initializeBranchDefaults(tx, branch.id, { isNewBranch: true });
        targetBranchId = branch.id;
      } else {
        const preferredCode = input.branchCode || 'BR-01';
        const branch =
          (await tx.branch.findUnique({ where: { code: preferredCode } })) ??
          (await tx.branch.findFirst({ orderBy: { createdAt: 'asc' } }));
        if (!branch) {
          throw new AppError(400, 'BRANCH_NOT_FOUND', 'No active library branch found');
        }
        targetBranchId = branch.id;
      }

      const user = await tx.user.create({
        data: {
          supabaseUid: input.supabaseUid,
          fullName: input.fullName,
          phone: input.phone,
          email: input.email,
          role: input.role,
          branchId: targetBranchId,
          passwordHash: 'SUPABASE_MANAGED',
          pinHash: input.pinHash,
          twoFactorEnabled: false,
          lastLoginAt: new Date(),
        },
      });

      if (input.role === 'STUDENT') {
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
            examGoal: input.examGoal ?? null,
            status: 'ENQUIRY',
          },
        });
      }

      return tx.user.findUniqueOrThrow({
        where: { id: user.id },
        include: {
          branch: { select: { id: true, code: true, name: true } },
          studentProfile: { select: { id: true, studentCode: true, status: true } },
        },
      });
    },
    { maxWait: 10000, timeout: 30000 },
  );
}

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
    autoConfirmRegisterEnabled: isAutoConfirmRegisterEnabled && isSupabaseAdminConfigured,
  });
});

/**
 * POST /api/auth/register — Testing bypass that auto-confirms email via Supabase Admin API
 * so signup does not hit default SMTP email rate limits. Disable with AUTO_CONFIRM_REGISTER=false.
 */
authRouter.post(
  '/register',
  authRateLimiter,
  validateBody(autoConfirmRegisterSchema),
  async (req, res, next) => {
    let createdSupabaseUid: string | null = null;
    try {
      if (!isAutoConfirmRegisterEnabled) {
        throw new AppError(
          403,
          'AUTO_CONFIRM_DISABLED',
          'Direct registration bypass is disabled. Use email verification signup.',
        );
      }
      if (!isSupabaseAdminConfigured || !supabaseServerClient) {
        throw new AppError(
          503,
          'SUPABASE_ADMIN_NOT_CONFIGURED',
          'Supabase admin provisioning is not configured on backend.',
        );
      }

      const body = req.body as {
        fullName: string;
        phone: string;
        email: string;
        password: string;
        role: 'STUDENT' | 'OWNER';
        branchCode?: string;
        libraryName?: string;
        libraryAddress?: string;
        ownerPin?: string;
        examGoal?: string;
      };

      if (body.role === 'OWNER' && !body.libraryName) {
        throw new AppError(
          400,
          'LIBRARY_NAME_REQUIRED',
          'Enter your Library / Study Center name (min 3 characters)',
        );
      }

      const cleanEmail = body.email.toLowerCase();
      const dupEmail = await prisma.user.findUnique({
        where: { email: cleanEmail },
        select: { id: true },
      });
      if (dupEmail) {
        throw new AppError(
          409,
          'DUPLICATE_EMAIL',
          'An account with this email already exists. Sign in with your existing credentials.',
        );
      }
      const dupPhone = await prisma.user.findUnique({
        where: { phone: body.phone },
        select: { id: true },
      });
      if (dupPhone) {
        throw new AppError(
          409,
          'DUPLICATE_PHONE',
          'This mobile number is already registered with another account. Please use a different mobile number.',
        );
      }

      const { data: sbData, error: sbError } =
        await supabaseServerClient.auth.admin.createUser({
          email: cleanEmail,
          password: body.password,
          email_confirm: true,
          user_metadata: {
            full_name: body.fullName,
            phone: body.phone,
            requested_role: body.role,
            ...(body.role === 'OWNER'
              ? {
                  library_name: body.libraryName,
                  library_address: body.libraryAddress || 'Main Study Hall Road',
                }
              : {
                  branch_code: body.branchCode || 'BR-01',
                }),
          },
        });

      if (sbError || !sbData.user?.id) {
        const msg = sbError?.message || 'Unable to create Supabase user';
        const isDup = msg.toLowerCase().includes('already') || sbError?.status === 422;
        throw new AppError(
          isDup ? 409 : 400,
          isDup ? 'DUPLICATE_EMAIL' : 'SUPABASE_CREATE_FAILED',
          isDup
            ? 'This email is already registered in Supabase Auth. Sign in with your existing password or use a new email.'
            : msg,
        );
      }

      createdSupabaseUid = sbData.user.id;
      const pinHash =
        body.role === 'OWNER' && body.ownerPin
          ? await hashSecret(body.ownerPin, env.OWNER_PIN_PEPPER)
          : null;

      const createdUser = await provisionLocalUserAccount({
        supabaseUid: createdSupabaseUid,
        fullName: body.fullName,
        phone: body.phone,
        email: cleanEmail,
        role: body.role,
        branchCode: body.branchCode,
        libraryName: body.libraryName,
        libraryAddress: body.libraryAddress,
        pinHash,
        examGoal: body.examGoal,
      });

      await writeAuditLog({
        actorId: createdUser.id,
        actorRole: createdUser.role,
        branchId: createdUser.branchId,
        action: 'AUTH_REGISTER_AUTO_CONFIRMED',
        entityType: 'User',
        entityId: createdUser.id,
        req,
        metadata: { role: body.role, supabaseUid: createdSupabaseUid },
      });

      res.status(201).json({
        success: true,
        user: sanitizeUser(createdUser),
      });
    } catch (err) {
      // Prevent orphaned Supabase Auth user if local DB provisioning failed
      if (createdSupabaseUid && supabaseServerClient) {
        await supabaseServerClient.auth.admin
          .deleteUser(createdSupabaseUid)
          .catch(() => {});
      }
      next(err);
    }
  },
);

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
        role?: 'STUDENT' | 'OWNER';
        branchCode?: string;
        libraryName?: string;
        libraryAddress?: string;
        ownerPin?: string;
        examGoal?: string;
      };

      const meta = (sbUser.user_metadata ?? {}) as Record<string, unknown>;
      // Public self-registration allows STUDENT or new-branch OWNER only.
      // Existing OWNER accounts are resolved earlier via resolvePrismaUserForSupabase().
      // STAFF accounts can only be provisioned by an OWNER.
      const requestedRole: 'STUDENT' | 'OWNER' =
        meta.requested_role === 'OWNER' || body.role === 'OWNER'
          ? 'OWNER'
          : 'STUDENT';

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

      if (requestedRole === 'OWNER' && body.ownerPin && !/^\d{4}$/.test(body.ownerPin)) {
        throw new AppError(
          400,
          'OWNER_PIN_INVALID',
          'Owner security PIN must be exactly 4 digits',
        );
      }
      // If registering across a fresh browser tab after email confirm without sessionStorage PIN,
      // leave pinHash null rather than falling back to a weak default like '1234'.
      const pinHash =
        requestedRole === 'OWNER' && body.ownerPin
          ? await hashSecret(body.ownerPin, env.OWNER_PIN_PEPPER)
          : null;

      const metaLibraryName =
        typeof meta.library_name === 'string' ? meta.library_name.trim() : '';
      const metaLibraryAddress =
        typeof meta.library_address === 'string' ? meta.library_address.trim() : '';

      const createdUser = await provisionLocalUserAccount({
        supabaseUid: sbUser.id,
        fullName: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        role: requestedRole,
        branchCode:
          body.branchCode ||
          (typeof meta.branch_code === 'string' ? meta.branch_code.trim() : undefined),
        libraryName: body.libraryName?.trim() || metaLibraryName || undefined,
        libraryAddress: body.libraryAddress?.trim() || metaLibraryAddress || undefined,
        pinHash,
        examGoal: body.examGoal,
      });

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
