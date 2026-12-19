import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import {
  requireAuth,
  requireOwnerPin,
  requireRole,
} from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { pinRateLimiter } from '../../middleware/rateLimiters.js';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../../middleware/validate.js';
import { writeAuditLog } from '../../services/audit.service.js';

export const ownerPlansConfigRouter = Router();

ownerPlansConfigRouter.use(requireAuth, requireRole('OWNER'));

const uuidParam = z.object({ id: z.string().uuid('Invalid record ID') });

const branchQuery = z.object({
  branchCode: z.string().trim().optional(),
});

const planSchema = z.object({
  branchId: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(100),
  categoryLabel: z.string().trim().min(2).max(100),
  durationDays: z.coerce.number().int().min(1).max(730),
  priceInr: z.coerce.number().int().min(100).max(500000),
  amenities: z.array(z.string().trim().min(1)).max(12).optional(),
  isActive: z.boolean().optional(),
});

const planPatchSchema = planSchema.partial();

const feePolicySchema = z.object({
  branchId: z.string().uuid().optional(),
  securityDeposit: z.coerce.number().int().min(0).max(50000),
  registrationFee: z.coerce.number().int().min(0).max(25000),
  gracePeriodDays: z.coerce.number().int().min(0).max(30),
  latePenaltyPerDay: z.coerce.number().int().min(0).max(5000),
  annualDiscountPercent: z.coerce.number().int().min(0).max(75),
  gstEnabled: z.boolean(),
  gstPercent: z.coerce.number().int().min(0).max(28),
  autoSmsReminderHours: z.coerce.number().int().min(1).max(336),
});

const shiftSchema = z.object({
  branchId: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(100),
  startTime: z.string().trim().min(3).max(20),
  endTime: z.string().trim().min(3).max(20),
  maxCapacity: z.coerce.number().int().min(0).max(2000),
  leadStaffName: z.string().trim().max(80).optional(),
  isMaintenanceBreak: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

const shiftPatchSchema = shiftSchema.partial();

async function resolveBranch(branchCode?: string, branchId?: string) {
  if (branchId) {
    return prisma.branch.findUnique({ where: { id: branchId } });
  }
  if (branchCode) {
    return prisma.branch.findUnique({ where: { code: branchCode } });
  }
  return prisma.branch.findFirst({
    orderBy: [{ isPrimaryHq: 'desc' }, { createdAt: 'asc' }],
  });
}

/**
 * GET /api/owner/config
 * Returns Membership Plans, Fee Policy, and Shift Slots for the branch.
 */
ownerPlansConfigRouter.get(
  '/',
  validateQuery(branchQuery),
  async (req, res, next) => {
    try {
      const { branchCode } = req.query as { branchCode?: string };
      const branch = await resolveBranch(branchCode);
      if (!branch) {
        next(new AppError(404, 'BRANCH_NOT_FOUND', 'Study branch not found'));
        return;
      }

      const [plans, policy, shifts] = await Promise.all([
        prisma.membershipPlan.findMany({
          where: { branchId: branch.id },
          orderBy: { createdAt: 'asc' },
          include: {
            _count: { select: { memberships: { where: { isCurrent: true } } } },
          },
        }),
        prisma.feePolicy.upsert({
          where: { branchId: branch.id },
          update: {},
          create: { branchId: branch.id },
        }),
        prisma.shiftSlot.findMany({
          where: { branchId: branch.id },
          orderBy: { createdAt: 'asc' },
          include: {
            _count: { select: { admissions: { where: { isCurrent: true } } } },
          },
        }),
      ]);

      res.status(200).json({
        success: true,
        branch: { id: branch.id, code: branch.code, name: branch.name },
        plans: plans.map((p) => ({
          id: p.id,
          name: p.name,
          categoryLabel: p.categoryLabel,
          durationDays: p.durationDays,
          priceInr: p.priceInr,
          activeMembers: p._count.memberships,
          isActive: p.isActive,
          amenities: p.amenities,
        })),
        feePolicy: {
          securityDeposit: policy.securityDeposit,
          registrationFee: policy.registrationFee,
          gracePeriodDays: policy.gracePeriodDays,
          latePenaltyPerDay: policy.latePenaltyPerDay,
          annualDiscountPercent: policy.annualDiscountPercent,
          gstEnabled: policy.gstEnabled,
          gstPercent: policy.gstPercent,
          autoSmsReminderHours: policy.autoSmsReminderHours,
        },
        shifts: shifts.map((s) => ({
          id: s.id,
          name: s.name,
          startTime: s.startTime,
          endTime: s.endTime,
          maxCapacity: s.maxCapacity,
          enrolledCount: s._count.admissions,
          leadStaff: s.leadStaffName,
          isActive: s.isActive,
          isMaintenanceBreak: s.isMaintenanceBreak,
        })),
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * POST /api/owner/config/plans
 */
ownerPlansConfigRouter.post(
  '/plans',
  validateBody(planSchema),
  async (req, res, next) => {
    try {
      const payload = req.body as z.infer<typeof planSchema>;
      const branch = await resolveBranch(undefined, payload.branchId);
      if (!branch) {
        next(new AppError(404, 'BRANCH_NOT_FOUND', 'Branch not found'));
        return;
      }

      const plan = await prisma.membershipPlan.create({
        data: {
          branchId: branch.id,
          name: payload.name,
          categoryLabel: payload.categoryLabel,
          durationDays: payload.durationDays,
          priceInr: payload.priceInr,
          amenities: payload.amenities ?? ['Wi-Fi 6 Access', 'Power Socket'],
          isActive: payload.isActive ?? true,
        },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: 'PLAN_CREATED',
        entityType: 'MembershipPlan',
        entityId: plan.id,
        req,
        metadata: { name: plan.name, priceInr: plan.priceInr },
      });

      res.status(201).json({
        success: true,
        plan: {
          id: plan.id,
          name: plan.name,
          categoryLabel: plan.categoryLabel,
          durationDays: plan.durationDays,
          priceInr: plan.priceInr,
          activeMembers: 0,
          isActive: plan.isActive,
          amenities: plan.amenities,
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * PATCH /api/owner/config/plans/:id
 */
ownerPlansConfigRouter.patch(
  '/plans/:id',
  validateParams(uuidParam),
  validateBody(planPatchSchema),
  async (req, res, next) => {
    try {
      const { id } = req.params as { id: string };
      const payload = req.body as z.infer<typeof planPatchSchema>;

      const existing = await prisma.membershipPlan.findUnique({ where: { id } });
      if (!existing) {
        next(new AppError(404, 'PLAN_NOT_FOUND', 'Membership plan not found'));
        return;
      }

      const updated = await prisma.membershipPlan.update({
        where: { id },
        data: {
          ...(payload.name !== undefined ? { name: payload.name } : {}),
          ...(payload.categoryLabel !== undefined
            ? { categoryLabel: payload.categoryLabel }
            : {}),
          ...(payload.durationDays !== undefined
            ? { durationDays: payload.durationDays }
            : {}),
          ...(payload.priceInr !== undefined ? { priceInr: payload.priceInr } : {}),
          ...(payload.amenities !== undefined ? { amenities: payload.amenities } : {}),
          ...(payload.isActive !== undefined ? { isActive: payload.isActive } : {}),
        },
        include: {
          _count: { select: { memberships: { where: { isCurrent: true } } } },
        },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: updated.branchId,
        action: 'PLAN_UPDATED',
        entityType: 'MembershipPlan',
        entityId: updated.id,
        req,
      });

      res.status(200).json({
        success: true,
        plan: {
          id: updated.id,
          name: updated.name,
          categoryLabel: updated.categoryLabel,
          durationDays: updated.durationDays,
          priceInr: updated.priceInr,
          activeMembers: updated._count.memberships,
          isActive: updated.isActive,
          amenities: updated.amenities,
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * PUT /api/owner/config/fee-policy
 * PIN-protected endpoint for modifying fees, deposits, late penalties, and GST settings.
 */
ownerPlansConfigRouter.put(
  '/fee-policy',
  pinRateLimiter,
  requireOwnerPin,
  validateBody(feePolicySchema),
  async (req, res, next) => {
    try {
      const payload = req.body as z.infer<typeof feePolicySchema>;
      const branch = await resolveBranch(undefined, payload.branchId);
      if (!branch) {
        next(new AppError(404, 'BRANCH_NOT_FOUND', 'Branch not found'));
        return;
      }

      const saved = await prisma.feePolicy.upsert({
        where: { branchId: branch.id },
        update: {
          securityDeposit: payload.securityDeposit,
          registrationFee: payload.registrationFee,
          gracePeriodDays: payload.gracePeriodDays,
          latePenaltyPerDay: payload.latePenaltyPerDay,
          annualDiscountPercent: payload.annualDiscountPercent,
          gstEnabled: payload.gstEnabled,
          gstPercent: payload.gstPercent,
          autoSmsReminderHours: payload.autoSmsReminderHours,
        },
        create: {
          branchId: branch.id,
          securityDeposit: payload.securityDeposit,
          registrationFee: payload.registrationFee,
          gracePeriodDays: payload.gracePeriodDays,
          latePenaltyPerDay: payload.latePenaltyPerDay,
          annualDiscountPercent: payload.annualDiscountPercent,
          gstEnabled: payload.gstEnabled,
          gstPercent: payload.gstPercent,
          autoSmsReminderHours: payload.autoSmsReminderHours,
        },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: 'FEE_POLICY_UPDATED',
        entityType: 'FeePolicy',
        entityId: saved.id,
        req,
      });

      res.status(200).json({
        success: true,
        feePolicy: {
          securityDeposit: saved.securityDeposit,
          registrationFee: saved.registrationFee,
          gracePeriodDays: saved.gracePeriodDays,
          latePenaltyPerDay: saved.latePenaltyPerDay,
          annualDiscountPercent: saved.annualDiscountPercent,
          gstEnabled: saved.gstEnabled,
          gstPercent: saved.gstPercent,
          autoSmsReminderHours: saved.autoSmsReminderHours,
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * POST /api/owner/config/shifts
 */
ownerPlansConfigRouter.post(
  '/shifts',
  validateBody(shiftSchema),
  async (req, res, next) => {
    try {
      const payload = req.body as z.infer<typeof shiftSchema>;
      const branch = await resolveBranch(undefined, payload.branchId);
      if (!branch) {
        next(new AppError(404, 'BRANCH_NOT_FOUND', 'Branch not found'));
        return;
      }

      const shift = await prisma.shiftSlot.create({
        data: {
          branchId: branch.id,
          name: payload.name,
          startTime: payload.startTime,
          endTime: payload.endTime,
          maxCapacity: payload.maxCapacity,
          leadStaffName: payload.leadStaffName ?? 'Front Desk Staff',
          isMaintenanceBreak: payload.isMaintenanceBreak ?? false,
          isActive: payload.isActive ?? true,
        },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: 'SHIFT_CREATED',
        entityType: 'ShiftSlot',
        entityId: shift.id,
        req,
      });

      res.status(201).json({
        success: true,
        shift: {
          id: shift.id,
          name: shift.name,
          startTime: shift.startTime,
          endTime: shift.endTime,
          maxCapacity: shift.maxCapacity,
          enrolledCount: 0,
          leadStaff: shift.leadStaffName,
          isActive: shift.isActive,
          isMaintenanceBreak: shift.isMaintenanceBreak,
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * PATCH /api/owner/config/shifts/:id
 */
ownerPlansConfigRouter.patch(
  '/shifts/:id',
  validateParams(uuidParam),
  validateBody(shiftPatchSchema),
  async (req, res, next) => {
    try {
      const { id } = req.params as { id: string };
      const payload = req.body as z.infer<typeof shiftPatchSchema>;

      const existing = await prisma.shiftSlot.findUnique({ where: { id } });
      if (!existing) {
        next(new AppError(404, 'SHIFT_NOT_FOUND', 'Shift slot not found'));
        return;
      }

      const updated = await prisma.shiftSlot.update({
        where: { id },
        data: {
          ...(payload.name !== undefined ? { name: payload.name } : {}),
          ...(payload.startTime !== undefined ? { startTime: payload.startTime } : {}),
          ...(payload.endTime !== undefined ? { endTime: payload.endTime } : {}),
          ...(payload.maxCapacity !== undefined
            ? { maxCapacity: payload.maxCapacity }
            : {}),
          ...(payload.leadStaffName !== undefined
            ? { leadStaffName: payload.leadStaffName }
            : {}),
          ...(payload.isActive !== undefined ? { isActive: payload.isActive } : {}),
        },
        include: {
          _count: { select: { admissions: { where: { isCurrent: true } } } },
        },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: updated.branchId,
        action: 'SHIFT_UPDATED',
        entityType: 'ShiftSlot',
        entityId: updated.id,
        req,
      });

      res.status(200).json({
        success: true,
        shift: {
          id: updated.id,
          name: updated.name,
          startTime: updated.startTime,
          endTime: updated.endTime,
          maxCapacity: updated.maxCapacity,
          enrolledCount: updated._count.admissions,
          leadStaff: updated.leadStaffName,
          isActive: updated.isActive,
          isMaintenanceBreak: updated.isMaintenanceBreak,
        },
      });
    } catch (err) {
      next(err);
    }
  },
);
