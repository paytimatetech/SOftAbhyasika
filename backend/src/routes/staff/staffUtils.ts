import type { Request } from 'express';
import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../middleware/errorHandler.js';

/**
 * Resolves the caller's strictly scoped study branch.
 * All roles (OWNER, STAFF, STUDENT) are pinned to their authenticated `req.user.branchId`
 * so no user can ever read or mutate another library center's data.
 */
export async function resolveScopedBranch(
  req: Request,
  _requestedBranch?: string,
): Promise<{ id: string; code: string; name: string; branchOptions: string[] }> {
  const actor = req.user;
  if (!actor) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  }

  const actorBranch = await prisma.branch.findUnique({
    where: { id: actor.branchId },
    select: { id: true, code: true, name: true },
  });

  if (!actorBranch) {
    throw new AppError(404, 'BRANCH_NOT_FOUND', 'Assigned study branch not found');
  }

  return {
    id: actorBranch.id,
    code: actorBranch.code,
    name: actorBranch.name,
    branchOptions: [actorBranch.name],
  };
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function maskPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length >= 10) {
    const local = digits.slice(-10);
    return `+91 ${local.slice(0, 5)} •••••`;
  }
  return phone;
}

export function formatTimeAgo(date: Date): string {
  const diffMs = Math.max(0, Date.now() - date.getTime());
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatIstTime(date: Date): string {
  return `${date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })} IST`;
}
