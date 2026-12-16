import type { Request } from 'express';
import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../middleware/errorHandler.js';

/**
 * Resolves the target branch ID while enforcing strict branch isolation for STAFF users.
 * OWNER users may inspect or switch branches via `?branch=...`; STAFF users are pinned
 * to their authenticated `req.user.branchId`.
 */
export async function resolveScopedBranch(
  req: Request,
  requestedBranch?: string,
): Promise<{ id: string; code: string; name: string; branchOptions: string[] }> {
  const actor = req.user;
  if (!actor) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  }

  const allBranches = await prisma.branch.findMany({
    orderBy: [{ isPrimaryHq: 'desc' }, { createdAt: 'asc' }],
    select: { id: true, code: true, name: true },
  });

  if (allBranches.length === 0) {
    throw new AppError(404, 'BRANCH_NOT_FOUND', 'No branches configured');
  }

  const actorBranch =
    allBranches.find((b) => b.id === actor.branchId) ?? allBranches[0];

  if (actor.role === 'STAFF') {
    return {
      id: actorBranch.id,
      code: actorBranch.code,
      name: actorBranch.name,
      branchOptions: [actorBranch.name],
    };
  }

  // OWNER role can switch across configured branches
  const q = requestedBranch?.trim().toLowerCase();
  const matched = q
    ? allBranches.find(
        (b) =>
          b.id.toLowerCase() === q ||
          b.code.toLowerCase() === q ||
          b.name.toLowerCase() === q,
      )
    : undefined;

  const chosen = matched ?? actorBranch;
  return {
    id: chosen.id,
    code: chosen.code,
    name: chosen.name,
    branchOptions: allBranches.map((b) => b.name),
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
