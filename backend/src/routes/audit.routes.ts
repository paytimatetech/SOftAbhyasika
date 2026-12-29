import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth, requireOwnerPin, requireRole } from '../middleware/auth.js';
import { pinRateLimiter } from '../middleware/rateLimiters.js';
import { validateQuery } from '../middleware/validate.js';

export const auditRouter = Router();

const listAuditSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

/**
 * GET /api/audit-logs
 * Strictly restricted to OWNER role — demonstrates server-side RBAC enforcement.
 */
auditRouter.get(
  '/',
  requireAuth,
  requireRole('OWNER'),
  validateQuery(listAuditSchema),
  async (req, res, next) => {
    try {
      const { limit } = req.query as unknown as { limit: number };
      const logs = await prisma.auditLog.findMany({
        where: { branchId: req.user!.branchId },
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          actorId: true,
          actorRole: true,
          branchId: true,
          action: true,
          entityType: true,
          entityId: true,
          ipAddress: true,
          metadata: true,
          createdAt: true,
        },
      });

      res.status(200).json({
        success: true,
        count: logs.length,
        logs,
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * POST /api/audit-logs/security-check
 * Example high-impact Owner endpoint protected by BOTH Role Check + 4-Digit Owner PIN.
 */
auditRouter.post(
  '/security-check',
  requireAuth,
  requireRole('OWNER'),
  pinRateLimiter,
  requireOwnerPin,
  (_req, res) => {
    res.status(200).json({
      success: true,
      message: 'Owner role + 4-digit security PIN verified cleanly',
    });
  },
);
