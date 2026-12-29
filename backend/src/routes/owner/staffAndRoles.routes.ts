import crypto from 'node:crypto';
import { type Prisma } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { prisma } from '../../lib/prisma.js';
import { provisionSupabaseAuthUserDetailed } from '../../lib/supabase.js';
import {
  requireAuth,
  requireOwnerPin,
  requireRole,
} from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { pinRateLimiter } from '../../middleware/rateLimiters.js';
import { validateBody, validateParams } from '../../middleware/validate.js';
import { writeAuditLog } from '../../services/audit.service.js';
import { hashSecret } from '../../utils/crypto.js';
import { normalizeIndianPhone } from '../../validators/auth.schemas.js';

export const ownerStaffRouter = Router();
export const ownerRolesRouter = Router();

ownerStaffRouter.use(requireAuth, requireRole('OWNER'));
ownerRolesRouter.use(requireAuth, requireRole('OWNER'));

const idParamSchema = z.object({ id: z.string().uuid('Invalid record ID') });

const createStaffSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, '').length >= 10, 'Valid 10-digit mobile required')
    .transform(normalizeIndianPhone),
  email: z.string().trim().email().optional().or(z.literal('')),
  roleTitle: z.string().trim().min(2).max(80),
  roleCategory: z.enum(['front-desk', 'cashier', 'supervisor', 'maintenance']),
  branchName: z.string().trim().optional(),
  shiftId: z.string().optional(),
  terminal: z.string().trim().max(80).optional(),
  monthlySalary: z.coerce.number().int().min(3000).max(200000),
  tempPassword: z.string().min(8).max(72).optional(),
});

const patchStaffSchema = z.object({
  fullName: z.string().trim().min(2).max(80).optional(),
  phone: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, '').length >= 10, 'Valid 10-digit mobile required')
    .transform(normalizeIndianPhone)
    .optional(),
  email: z.string().trim().email().optional().or(z.literal('')),
  roleTitle: z.string().trim().min(2).max(80).optional(),
  roleCategory: z.enum(['front-desk', 'cashier', 'supervisor', 'maintenance']).optional(),
  monthlySalary: z.coerce.number().int().min(3000).max(200000).optional(),
  branchName: z.string().trim().optional(),
  shiftId: z.string().optional(),
  status: z.enum(['On Duty', 'Scheduled', 'Break', 'Off Duty']).optional(),
  terminal: z.string().trim().max(80).optional(),
  permissions: z
    .object({
      collectFees: z.boolean(),
      seatAllocation: z.boolean(),
      manualAttendance: z.boolean(),
      exportReports: z.boolean(),
    })
    .optional(),
});

function dbDutyToUi(
  status: string,
): 'On Duty' | 'Scheduled' | 'Break' | 'Off Duty' {
  if (status === 'OFF_DUTY') return 'Off Duty';
  if (status === 'BREAK') return 'Break';
  if (status === 'SCHEDULED') return 'Scheduled';
  return 'On Duty';
}

function uiDutyToDb(
  status: 'On Duty' | 'Scheduled' | 'Break' | 'Off Duty',
): string {
  if (status === 'Off Duty') return 'OFF_DUTY';
  if (status === 'Break') return 'BREAK';
  if (status === 'Scheduled') return 'SCHEDULED';
  return 'ON_DUTY';
}

function shiftSlotToScheduleId(name: string): 'shift-1' | 'shift-2' | 'shift-3' {
  const lower = name.toLowerCase();
  if (lower.includes('evening') || lower.includes('shift 2')) return 'shift-2';
  if (lower.includes('night') || lower.includes('shift 3')) return 'shift-3';
  return 'shift-1';
}

/**
 * GET /api/owner/staff
 */
ownerStaffRouter.get('/', async (req, res, next) => {
  try {
    const branchId = req.user!.branchId;
    const [profiles, shifts, branches] = await Promise.all([
      prisma.staffProfile.findMany({
        where: { branchId },
        orderBy: { empCode: 'asc' },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              phone: true,
              email: true,
              supabaseUid: true,
            },
          },
          branch: { select: { id: true, name: true, code: true } },
          shiftSlot: { select: { id: true, name: true, startTime: true, endTime: true } },
        },
      }),
      prisma.shiftSlot.findMany({
        where: { branchId, isMaintenanceBreak: false },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.branch.findMany({
        where: { id: branchId },
        select: { id: true, name: true, code: true },
      }),
    ]);

    const roster = profiles.map((p) => {
      const initials = p.user.fullName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase() ?? '')
        .join('');
      const shiftName = p.shiftSlot?.name ?? 'Shift 1 • Morning';
      const timing = p.shiftSlot
        ? `${p.shiftSlot.startTime} – ${p.shiftSlot.endTime}`
        : '06:00 AM – 02:00 PM';
      const perms = (p.permissions ?? {}) as Record<string, boolean>;

      return {
        id: p.id,
        empCode: p.empCode,
        initials,
        name: p.user.fullName,
        phone: p.user.phone,
        email: p.user.email,
        loginActive: Boolean(p.user.supabaseUid),
        roleTitle: p.roleTitle,
        roleCategory: p.roleCategory,
        branch: p.branch.name,
        terminal: p.terminalLabel,
        shiftId: shiftSlotToScheduleId(shiftName),
        shiftLabel: shiftName,
        shiftTiming: timing,
        status: dbDutyToUi(p.dutyStatus),
        monthlySalary: p.monthlySalary,
        attendanceDays: p.attendanceDays,
        permissions: {
          collectFees: Boolean(perms.collectFees ?? true),
          seatAllocation: Boolean(perms.seatAllocation ?? perms.assignSeats ?? true),
          manualAttendance: Boolean(perms.manualAttendance ?? perms.manualOverride ?? false),
          exportReports: Boolean(perms.exportReports ?? perms.viewReports ?? false),
        },
      };
    });

    res.status(200).json({
      success: true,
      roster,
      branches,
      shifts: shifts.map((s) => ({
        id: shiftSlotToScheduleId(s.name),
        dbId: s.id,
        title: s.name,
        timing: `${s.startTime} – ${s.endTime}`,
        assignedCount: profiles.filter((p) => p.shiftSlotId === s.id).length,
        leadName: s.leadStaffName,
        statusLabel: s.name.toLowerCase().includes('morning')
          ? 'Live'
          : s.name.toLowerCase().includes('night')
            ? 'Standby'
            : 'Scheduled',
      })),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/owner/staff
 * Owner provisions a new Staff user + StaffProfile cleanly in PostgreSQL.
 */
ownerStaffRouter.post(
  '/',
  validateBody(createStaffSchema),
  async (req, res, next) => {
    try {
      const payload = req.body as z.infer<typeof createStaffSchema>;

      const normalizedEmail = payload.email ? payload.email.toLowerCase() : null;

      const existingPhone = await prisma.user.findUnique({
        where: { phone: payload.phone },
        select: { id: true },
      });
      if (existingPhone) {
        next(
          new AppError(
            409,
            'STAFF_PHONE_EXISTS',
            'A user account with this mobile number already exists',
          ),
        );
        return;
      }

      if (normalizedEmail) {
        const existingEmail = await prisma.user.findUnique({
          where: { email: normalizedEmail },
          select: { id: true },
        });
        if (existingEmail) {
          next(
            new AppError(
              409,
              'STAFF_EMAIL_EXISTS',
              'A user account with this email address already exists',
            ),
          );
          return;
        }
      }

      const targetBranch = await prisma.branch.findUnique({
        where: { id: req.user!.branchId },
      });

      if (!targetBranch) {
        next(new AppError(404, 'BRANCH_NOT_FOUND', 'Branch not found'));
        return;
      }

      const branchShifts = await prisma.shiftSlot.findMany({
        where: { branchId: targetBranch.id, isMaintenanceBreak: false },
        orderBy: { createdAt: 'asc' },
      });
      const matchedShift =
        branchShifts.find((s) => shiftSlotToScheduleId(s.name) === payload.shiftId) ??
        branchShifts[0] ??
        null;

      const resolvedTempPassword =
        payload.tempPassword ?? `Ams!${crypto.randomBytes(6).toString('base64url')}9`;
      const passwordHash = await hashSecret(resolvedTempPassword);
      // Matches AUTO_CONFIRM_REGISTER (defaults to true in dev/test, false in production).
      // When true and admin key is absent, skips auth.signUp so no verification email is sent.
      const skipEmailSignupFallback =
        env.AUTO_CONFIRM_REGISTER !== undefined
          ? env.AUTO_CONFIRM_REGISTER === 'true'
          : env.NODE_ENV !== 'production';
      const provisionResult = await provisionSupabaseAuthUserDetailed({
        email: normalizedEmail,
        phone: payload.phone,
        password: resolvedTempPassword,
        fullName: payload.fullName,
        role: 'STAFF',
        skipEmailSignupFallback,
      });
      const supabaseUid = provisionResult.uid;

      if (supabaseUid) {
        const existingUid = await prisma.user.findUnique({
          where: { supabaseUid },
          select: { id: true },
        });
        if (existingUid) {
          next(
            new AppError(
              409,
              'STAFF_LOGIN_EXISTS',
              'This Supabase login account is already linked to another user',
            ),
          );
          return;
        }
      }

      const created = await prisma.$transaction(
        async (tx: Prisma.TransactionClient) => {
          const allCodes = await tx.staffProfile.findMany({
            select: { empCode: true },
          });
          const maxNum = allCodes.reduce((max, row) => {
            const match = /(\d+)$/.exec(row.empCode);
            const num = match ? Number(match[1]) : 100;
            return num > max ? num : max;
          }, 100);
          const empCode = `EMP-${maxNum + 1}`;

          const user = await tx.user.create({
            data: {
              supabaseUid: supabaseUid ?? undefined,
              fullName: payload.fullName,
              phone: payload.phone,
              email: normalizedEmail,
              role: 'STAFF',
              branchId: targetBranch.id,
              passwordHash,
            },
          });

          const profile = await tx.staffProfile.create({
            data: {
              userId: user.id,
              branchId: targetBranch.id,
              empCode,
              roleTitle: payload.roleTitle,
              roleCategory: payload.roleCategory,
              terminalLabel: payload.terminal ?? `${targetBranch.code} Desk #01`,
              shiftSlotId: matchedShift?.id ?? null,
              dutyStatus: 'ON_DUTY',
              monthlySalary: payload.monthlySalary,
              attendanceDays: '0/24 days',
              permissions: {
                collectFees: payload.roleCategory !== 'maintenance',
                seatAllocation:
                  payload.roleCategory === 'front-desk' ||
                  payload.roleCategory === 'supervisor',
                manualAttendance: payload.roleCategory === 'supervisor',
                exportReports: payload.roleCategory === 'supervisor',
              },
            },
          });

          return { user, profile };
        },
      );

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: targetBranch.id,
        action: 'STAFF_PROVISIONED',
        entityType: 'StaffProfile',
        entityId: created.profile.id,
        req,
        metadata: { empCode: created.profile.empCode, role: payload.roleTitle },
      });

      const initials = created.user.fullName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase() ?? '')
        .join('');
      const perms = created.profile.permissions as Record<string, boolean>;

      res.status(201).json({
        success: true,
        supabaseProvisioned: Boolean(supabaseUid),
        provisionMode: provisionResult.mode,
        provisionError: provisionResult.error ?? null,
        generatedTempPassword: payload.tempPassword ? null : resolvedTempPassword,
        staff: {
          id: created.profile.id,
          empCode: created.profile.empCode,
          initials,
          name: created.user.fullName,
          phone: created.user.phone,
          email: created.user.email,
          loginActive: Boolean(supabaseUid),
          roleTitle: created.profile.roleTitle,
          roleCategory: created.profile.roleCategory,
          branch: targetBranch.name,
          terminal: created.profile.terminalLabel,
          shiftId: matchedShift
            ? shiftSlotToScheduleId(matchedShift.name)
            : 'shift-1',
          shiftLabel: matchedShift?.name ?? 'Shift 1 • Morning',
          shiftTiming: matchedShift
            ? `${matchedShift.startTime} – ${matchedShift.endTime}`
            : '06:00 AM – 02:00 PM',
          status: 'On Duty',
          monthlySalary: created.profile.monthlySalary,
          attendanceDays: created.profile.attendanceDays,
          permissions: {
            collectFees: Boolean(perms.collectFees),
            seatAllocation: Boolean(perms.seatAllocation),
            manualAttendance: Boolean(perms.manualAttendance),
            exportReports: Boolean(perms.exportReports),
          },
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * PATCH /api/owner/staff/:id
 */
ownerStaffRouter.patch(
  '/:id',
  validateParams(idParamSchema),
  validateBody(patchStaffSchema),
  async (req, res, next) => {
    try {
      const { id } = req.params as { id: string };
      const payload = req.body as z.infer<typeof patchStaffSchema>;

      const existing = await prisma.staffProfile.findFirst({
        where: { id, branchId: req.user!.branchId },
        include: {
          user: { select: { fullName: true, phone: true } },
          branch: { select: { name: true } },
          shiftSlot: true,
        },
      });

      if (!existing) {
        next(new AppError(404, 'STAFF_NOT_FOUND', 'Staff member not found'));
        return;
      }

      const nextBranchId = existing.branchId;

      let nextShiftSlotId = existing.shiftSlotId;
      if (payload.shiftId) {
        const shifts = await prisma.shiftSlot.findMany({
          where: { branchId: nextBranchId, isMaintenanceBreak: false },
        });
        const matched = shifts.find(
          (s) => shiftSlotToScheduleId(s.name) === payload.shiftId,
        );
        if (matched) nextShiftSlotId = matched.id;
      }

      const updated = await prisma.$transaction(async (tx) => {
        if (
          payload.fullName !== undefined ||
          payload.phone !== undefined ||
          payload.email !== undefined ||
          nextBranchId !== existing.branchId
        ) {
          const normalizedEmail =
            payload.email === ''
              ? null
              : payload.email !== undefined
                ? payload.email.toLowerCase()
                : undefined;
          await tx.user.update({
            where: { id: existing.userId },
            data: {
              ...(payload.fullName !== undefined ? { fullName: payload.fullName } : {}),
              ...(payload.phone !== undefined ? { phone: payload.phone } : {}),
              ...(normalizedEmail !== undefined ? { email: normalizedEmail } : {}),
              ...(nextBranchId !== existing.branchId ? { branchId: nextBranchId } : {}),
            },
          });
        }

        return tx.staffProfile.update({
          where: { id },
          data: {
            ...(nextBranchId !== existing.branchId ? { branchId: nextBranchId } : {}),
            ...(nextShiftSlotId ? { shiftSlotId: nextShiftSlotId } : {}),
            ...(payload.roleTitle !== undefined ? { roleTitle: payload.roleTitle } : {}),
            ...(payload.roleCategory !== undefined
              ? { roleCategory: payload.roleCategory }
              : {}),
            ...(payload.monthlySalary !== undefined
              ? { monthlySalary: payload.monthlySalary }
              : {}),
            ...(payload.status ? { dutyStatus: uiDutyToDb(payload.status) } : {}),
            ...(payload.terminal !== undefined ? { terminalLabel: payload.terminal } : {}),
            ...(payload.permissions !== undefined
              ? { permissions: payload.permissions }
              : {}),
          },
          include: {
            user: {
              select: { fullName: true, phone: true, email: true, supabaseUid: true },
            },
            branch: { select: { name: true } },
            shiftSlot: true,
          },
        });
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: updated.branchId,
        action: 'STAFF_UPDATED',
        entityType: 'StaffProfile',
        entityId: updated.id,
        req,
      });

      const initials = updated.user.fullName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase() ?? '')
        .join('');
      const shiftName = updated.shiftSlot?.name ?? 'Shift 1 • Morning';
      const perms = (updated.permissions ?? {}) as Record<string, boolean>;

      res.status(200).json({
        success: true,
        staff: {
          id: updated.id,
          empCode: updated.empCode,
          initials,
          name: updated.user.fullName,
          phone: updated.user.phone,
          email: updated.user.email,
          loginActive: Boolean(updated.user.supabaseUid),
          roleTitle: updated.roleTitle,
          roleCategory: updated.roleCategory,
          branch: updated.branch.name,
          terminal: updated.terminalLabel,
          shiftId: shiftSlotToScheduleId(shiftName),
          shiftLabel: shiftName,
          shiftTiming: updated.shiftSlot
            ? `${updated.shiftSlot.startTime} – ${updated.shiftSlot.endTime}`
            : '06:00 AM – 02:00 PM',
          status: dbDutyToUi(updated.dutyStatus),
          monthlySalary: updated.monthlySalary,
          attendanceDays: updated.attendanceDays,
          permissions: {
            collectFees: Boolean(perms.collectFees),
            seatAllocation: Boolean(perms.seatAllocation ?? perms.assignSeats),
            manualAttendance: Boolean(perms.manualAttendance ?? perms.manualOverride),
            exportReports: Boolean(perms.exportReports ?? perms.viewReports),
          },
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * DELETE /api/owner/staff/:id — Removes staff profile and its linked User account cleanly.
 */
ownerStaffRouter.delete(
  '/:id',
  validateParams(idParamSchema),
  async (req, res, next) => {
    try {
      const { id } = req.params as { id: string };
      const existing = await prisma.staffProfile.findFirst({
        where: { id, branchId: req.user!.branchId },
        include: {
          user: { select: { id: true, fullName: true, role: true } },
        },
      });
      if (!existing) {
        next(new AppError(404, 'STAFF_NOT_FOUND', 'Staff member not found'));
        return;
      }
      if (existing.user.role === 'OWNER') {
        next(new AppError(403, 'CANNOT_DELETE_OWNER', 'Owner accounts cannot be deleted here'));
        return;
      }

      await prisma.$transaction(async (tx) => {
        await tx.staffProfile.delete({ where: { id: existing.id } });
        await tx.user.delete({ where: { id: existing.userId } });
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: existing.branchId,
        action: 'STAFF_DELETED',
        entityType: 'StaffProfile',
        entityId: existing.id,
        req,
        metadata: { empCode: existing.empCode, name: existing.user.fullName },
      });

      res.status(200).json({
        success: true,
        deletedId: existing.id,
        empCode: existing.empCode,
        name: existing.user.fullName,
      });
    } catch (err) {
      next(err);
    }
  },
);

// ============================================================
// ROLES & PERMISSIONS TEMPLATES (`/api/owner/roles`)
// ============================================================

const createRoleSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(200).default('Custom staff permission profile'),
  enabledPermissionIds: z.array(z.string().trim().min(1)).default([]),
});

const patchRoleSchema = z.object({
  enabledPermissionIds: z.array(z.string().trim().min(1)),
});

function formatRoleTemplate(tpl: {
  id: string;
  name: string;
  description: string;
  baseRole: string;
  permissions: unknown;
  users?: { fullName: string }[];
  _count?: { users: number };
}) {
  const permsObj = (tpl.permissions ?? {}) as Record<string, boolean>;
  const enabledPermissionIds = Object.entries(permsObj)
    .filter(([, val]) => Boolean(val))
    .map(([key]) => key);

  return {
    id: tpl.id,
    name: tpl.name,
    description: tpl.description || 'Managed staff RBAC template',
    badgeText: tpl.baseRole === 'OWNER' ? 'System Master' : 'Staff RBAC',
    isSystemLocked: tpl.baseRole === 'OWNER',
    assignedStaffCount: tpl._count?.users ?? tpl.users?.length ?? 0,
    assignedStaffNames: tpl.users?.map((u) => u.fullName) ?? [],
    enabledPermissionIds,
  };
}

/**
 * GET /api/owner/roles
 */
ownerRolesRouter.get('/', async (req, res, next) => {
  try {
    const branchId = req.user!.branchId;
    const templates = await prisma.rolePermissionTemplate.findMany({
      orderBy: { createdAt: 'asc' },
      include: {
        users: { where: { branchId }, select: { fullName: true } },
        _count: { select: { users: { where: { branchId } } } },
      },
    });

    res.status(200).json({
      success: true,
      roles: templates.map(formatRoleTemplate),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/owner/roles (PIN-guarded)
 */
ownerRolesRouter.post(
  '/',
  pinRateLimiter,
  requireOwnerPin,
  validateBody(createRoleSchema),
  async (req, res, next) => {
    try {
      const payload = req.body as z.infer<typeof createRoleSchema>;
      const permsMap: Record<string, boolean> = {};
      for (const id of payload.enabledPermissionIds) {
        permsMap[id] = true;
      }

      const created = await prisma.rolePermissionTemplate.create({
        data: {
          name: payload.name,
          description: payload.description,
          baseRole: 'STAFF',
          permissions: permsMap,
          updatedBy: req.user!.fullName,
        },
        include: { _count: { select: { users: true } } },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: req.user!.branchId,
        action: 'ROLE_TEMPLATE_CREATED',
        entityType: 'RolePermissionTemplate',
        entityId: created.id,
        req,
        metadata: { name: created.name },
      });

      res.status(201).json({
        success: true,
        role: formatRoleTemplate(created),
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * PATCH /api/owner/roles/:id (PIN-guarded)
 */
ownerRolesRouter.patch(
  '/:id',
  validateParams(idParamSchema),
  pinRateLimiter,
  requireOwnerPin,
  validateBody(patchRoleSchema),
  async (req, res, next) => {
    try {
      const { id } = req.params as { id: string };
      const { enabledPermissionIds } = req.body as z.infer<typeof patchRoleSchema>;

      const existing = await prisma.rolePermissionTemplate.findUnique({
        where: { id },
      });
      if (!existing) {
        next(new AppError(404, 'ROLE_NOT_FOUND', 'Role template not found'));
        return;
      }
      if (existing.baseRole === 'OWNER') {
        next(
          new AppError(
            403,
            'SYSTEM_ROLE_LOCKED',
            'Master Owner role permissions are immutable',
          ),
        );
        return;
      }

      const permsMap: Record<string, boolean> = {};
      for (const permId of enabledPermissionIds) {
        permsMap[permId] = true;
      }

      const updated = await prisma.rolePermissionTemplate.update({
        where: { id },
        data: {
          permissions: permsMap,
          updatedBy: req.user!.fullName,
        },
        include: { _count: { select: { users: true } } },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: req.user!.branchId,
        action: 'ROLE_PERMISSIONS_UPDATED',
        entityType: 'RolePermissionTemplate',
        entityId: updated.id,
        req,
        metadata: { name: updated.name, count: enabledPermissionIds.length },
      });

      res.status(200).json({
        success: true,
        role: formatRoleTemplate(updated),
      });
    } catch (err) {
      next(err);
    }
  },
);
