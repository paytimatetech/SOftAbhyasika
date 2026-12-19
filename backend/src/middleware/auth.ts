import type { UserRole } from '@prisma/client';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import { verifySupabaseAccessToken } from '../lib/supabase.js';
import { writeAuditLog } from '../services/audit.service.js';
import { verifySecret } from '../utils/crypto.js';
import { AppError } from './errorHandler.js';

export interface AuthenticatedUser {
  id: string;
  supabaseUid: string | null;
  role: UserRole;
  branchId: string;
  fullName: string;
  phone: string;
  email: string | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      supabaseUser?: {
        id: string;
        email: string | null;
        phone: string | null;
        userMetadata: Record<string, unknown>;
      };
    }
  }
}

/**
 * Extracts and validates the Supabase Bearer access token cleanly.
 */
export function extractBearerToken(req: Request): string {
  const authHeader = req.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError(401, 'UNAUTHORIZED', 'Missing or malformed Bearer token');
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication token is empty');
  }
  return token;
}

/**
 * Resolves a local Prisma User from a verified Supabase Auth identity, safely linking
 * existing seeded/internal accounts on first Supabase sign-in when email or phone matches.
 */
export async function resolvePrismaUserForSupabase(sbUser: {
  id: string;
  email?: string;
  phone?: string;
}) {
  const selectFields = {
    id: true,
    supabaseUid: true,
    role: true,
    branchId: true,
    fullName: true,
    phone: true,
    email: true,
    isActive: true,
    lockedUntil: true,
  } as const;

  const byUid = await prisma.user.findUnique({
    where: { supabaseUid: sbUser.id },
    select: selectFields,
  });
  if (byUid) return byUid;

  const normalizedEmail = sbUser.email?.trim().toLowerCase();
  const normalizedPhone = sbUser.phone
    ? sbUser.phone.startsWith('+')
      ? sbUser.phone
      : `+${sbUser.phone}`
    : undefined;

  if (!normalizedEmail && !normalizedPhone) {
    return null;
  }

  const candidate = await prisma.user.findFirst({
    where: {
      supabaseUid: null,
      OR: [
        ...(normalizedEmail ? [{ email: normalizedEmail }] : []),
        ...(normalizedPhone ? [{ phone: normalizedPhone }] : []),
      ],
    },
    select: selectFields,
  });

  if (!candidate) return null;

  return prisma.user.update({
    where: { id: candidate.id },
    data: {
      supabaseUid: sbUser.id,
      lastLoginAt: new Date(),
    },
    select: selectFields,
  });
}

/**
 * Verifies Supabase Access JWT and confirms corresponding user account is active in PostgreSQL.
 */
export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = extractBearerToken(req);
    const sbUser = await verifySupabaseAccessToken(token);

    req.supabaseUser = {
      id: sbUser.id,
      email: sbUser.email ?? null,
      phone: sbUser.phone ?? null,
      userMetadata: (sbUser.user_metadata ?? {}) as Record<string, unknown>,
    };

    const user = await resolvePrismaUserForSupabase(sbUser);

    if (!user) {
      next(
        new AppError(
          401,
          'PROFILE_NOT_SYNCED',
          'Account verified with Supabase but library profile is not provisioned yet',
        ),
      );
      return;
    }

    if (!user.isActive) {
      next(new AppError(401, 'ACCOUNT_INACTIVE', 'Account is deactivated or does not exist'));
      return;
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      next(new AppError(423, 'ACCOUNT_LOCKED', 'Account is temporarily locked'));
      return;
    }

    req.user = {
      id: user.id,
      supabaseUid: user.supabaseUid,
      role: user.role,
      branchId: user.branchId,
      fullName: user.fullName,
      phone: user.phone,
      email: user.email,
    };
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Enforces strict server-side Role-Based Access Control (RBAC).
 */
export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'UNAUTHORIZED', 'Authentication required'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new AppError(
          403,
          'FORBIDDEN_ROLE',
          `Role ${req.user.role} is not permitted to perform this action`,
        ),
      );
      return;
    }

    next();
  };
}

/**
 * Prevents cross-branch data access by non-OWNER accounts (IDOR / tenant isolation).
 */
export function assertBranchAccess(req: Request, targetBranchId: string): void {
  if (!req.user) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  }
  if (req.user.role === 'OWNER') {
    return;
  }
  if (req.user.branchId !== targetBranchId) {
    throw new AppError(
      403,
      'BRANCH_ACCESS_DENIED',
      'Access restricted to your assigned study branch',
    );
  }
}

/**
 * Verifies the 4-digit Owner Security PIN via `X-Owner-Pin` header on high-impact routes.
 */
export async function requireOwnerPin(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user || req.user.role !== 'OWNER') {
      next(new AppError(403, 'OWNER_ONLY', 'Owner authorization is required'));
      return;
    }

    const pin = req.get('x-owner-pin')?.trim();
    if (!pin || !/^\d{4}$/.test(pin)) {
      next(new AppError(403, 'PIN_REQUIRED', 'Valid 4-digit X-Owner-Pin header is required'));
      return;
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { pinHash: true },
    });

    if (!dbUser?.pinHash) {
      next(new AppError(403, 'PIN_NOT_SET', 'Owner security PIN has not been configured'));
      return;
    }

    const valid = await verifySecret(pin, dbUser.pinHash, env.OWNER_PIN_PEPPER);
    if (!valid) {
      await writeAuditLog({
        actorId: req.user.id,
        actorRole: req.user.role,
        branchId: req.user.branchId,
        action: 'OWNER_PIN_FAILED',
        entityType: 'SecurityPin',
        req,
      });
      next(new AppError(403, 'INVALID_OWNER_PIN', 'Incorrect 4-digit Owner security PIN'));
      return;
    }

    await writeAuditLog({
      actorId: req.user.id,
      actorRole: req.user.role,
      branchId: req.user.branchId,
      action: 'OWNER_PIN_VERIFIED',
      entityType: 'SecurityPin',
      req,
    });

    next();
  } catch (err) {
    next(err);
  }
}
