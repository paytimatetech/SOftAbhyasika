import type { Prisma, UserRole } from '@prisma/client';
import type { Request } from 'express';
import { prisma } from '../lib/prisma.js';

interface AuditEntryInput {
  actorId?: string | null;
  actorRole?: UserRole | null;
  branchId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  req?: Request;
  metadata?: Prisma.InputJsonValue;
}

/**
 * Appends an immutable security or operational event to `AuditLog`.
 */
export async function writeAuditLog(input: AuditEntryInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: input.actorId ?? null,
        actorRole: input.actorRole ?? null,
        branchId: input.branchId ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        ipAddress: input.req?.ip ?? null,
        userAgent: input.req?.get('user-agent')?.slice(0, 250) ?? null,
        metadata: input.metadata ?? undefined,
      },
    });
  } catch (err) {
    console.error('[AuditLog Write Warning]', err);
  }
}
