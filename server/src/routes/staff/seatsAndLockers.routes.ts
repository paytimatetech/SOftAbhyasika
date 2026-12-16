import { type LockerStatus, type SeatStatus } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { validateBody, validateParams } from '../../middleware/validate.js';
import { writeAuditLog } from '../../services/audit.service.js';
import {
  formatShortDate,
  formatTimeAgo,
  getInitials,
  maskPhoneDisplay,
  resolveScopedBranch,
} from './staffUtils.js';

export const staffSeatsRouter = Router();
export const staffLockersRouter = Router();

staffSeatsRouter.use(requireAuth, requireRole('STAFF', 'OWNER'));
staffLockersRouter.use(requireAuth, requireRole('STAFF', 'OWNER'));

const idParamSchema = z.object({ id: z.string().uuid('Invalid record ID') });

const toggleSeatMaintenanceSchema = z.object({
  maintenance: z.boolean(),
});

const allocateSeatSchema = z.object({
  studentCodeOrName: z.string().trim().min(2).max(100),
  shift: z.enum(['morning', 'evening', 'night']).default('morning'),
});

const assignLockerSchema = z.object({
  studentName: z.string().trim().min(2).max(100),
  seatCode: z.string().trim().max(12).optional(),
});

function mapHallId(hallName: string): 'hall-a' | 'hall-b' | 'silent-cubicles' {
  const lower = hallName.toLowerCase();
  if (lower.includes('hall b')) return 'hall-b';
  if (lower.includes('silent') || lower.includes('cubicle')) return 'silent-cubicles';
  return 'hall-a';
}

function mapSeatStatus(status: SeatStatus): 'available' | 'occupied' | 'reserved' | 'maintenance' {
  return status.toLowerCase() as 'available' | 'occupied' | 'reserved' | 'maintenance';
}

function mapLockerStatus(status: LockerStatus): 'available' | 'occupied' | 'pending' | 'maintenance' {
  return status.toLowerCase() as 'available' | 'occupied' | 'pending' | 'maintenance';
}

/**
 * GET /api/staff/seats — Live seat matrix grouped by Study Hall + stats.
 */
staffSeatsRouter.get('/', async (req, res, next) => {
  try {
    const requestedBranch =
      typeof req.query.branch === 'string' ? req.query.branch : undefined;
    const branch = await resolveScopedBranch(req, requestedBranch);

    const seats = await prisma.seat.findMany({
      where: { branchId: branch.id },
      orderBy: { code: 'asc' },
      include: {
        studentProfile: {
          include: {
            user: { select: { fullName: true, phone: true } },
            admissions: {
              where: { isCurrent: true },
              take: 1,
              include: { plan: { select: { name: true } }, shift: { select: { name: true } } },
            },
          },
        },
      },
    });

    const matrices: Record<'hall-a' | 'hall-b' | 'silent-cubicles', unknown[]> = {
      'hall-a': [],
      'hall-b': [],
      'silent-cubicles': [],
    };

    for (const s of seats) {
      const hallId = mapHallId(s.hallName);
      const st = mapSeatStatus(s.status);
      const stu = s.studentProfile;
      const firstName = stu ? stu.user.fullName.split(' ')[0] : st === 'maintenance' ? 'Fix' : st === 'reserved' ? 'Hold' : 'Free';
      const shiftName = stu?.admissions[0]?.shift?.name?.toLowerCase() ?? 'morning';
      const planName = stu?.admissions[0]?.plan?.name ?? 'Monthly AC';

      matrices[hallId].push({
        id: s.id,
        code: s.code.replace('-', ''),
        displayCode: s.code,
        shortLabel: firstName,
        status: st,
        zoneLabel: `${s.hallName} • ${s.isAcZone ? 'AC Zone' : 'Standard'}`,
        assignedStudent: stu
          ? {
              initials: getInitials(stu.user.fullName),
              name: stu.user.fullName,
              studentId: stu.studentCode,
              membership: planName,
              phone: maskPhoneDisplay(stu.user.phone),
            }
          : undefined,
        maintenanceNote:
          st === 'maintenance' ? 'Marked offline for desk hardware or power inspection.' : undefined,
        reservedNote:
          st === 'reserved' ? `Reserved for upcoming shift check-in (${s.code}).` : undefined,
        shiftSlots: {
          morning:
            stu && shiftName.includes('morning')
              ? { assignee: stu.user.fullName, subStatus: planName, tone: 'active' }
              : st === 'maintenance'
                ? { assignee: 'Maintenance', subStatus: 'Offline', tone: 'maintenance' }
                : st === 'occupied' && stu
                  ? { assignee: stu.user.fullName, subStatus: planName, tone: 'active' }
                  : { assignee: 'Vacant Desk', subStatus: 'Ready to assign', tone: 'vacant' },
          evening:
            stu && shiftName.includes('evening')
              ? { assignee: stu.user.fullName, subStatus: planName, tone: 'active' }
              : st === 'maintenance'
                ? { assignee: 'Maintenance', subStatus: 'Offline', tone: 'maintenance' }
                : st === 'reserved'
                  ? { assignee: 'Hold Allocation', subStatus: 'Evening Reserve', tone: 'reserved' }
                  : { assignee: 'Vacant Desk', subStatus: 'Ready to assign', tone: 'vacant' },
          night:
            stu && shiftName.includes('night')
              ? { assignee: stu.user.fullName, subStatus: planName, tone: 'active' }
              : st === 'maintenance'
                ? { assignee: 'Maintenance', subStatus: 'Offline', tone: 'maintenance' }
                : { assignee: 'Vacant Desk', subStatus: 'Night Slot Free', tone: 'vacant' },
        },
      });
    }

    const total = seats.length;
    const available = seats.filter((s) => s.status === 'AVAILABLE').length;
    const occupied = seats.filter((s) => s.status === 'OCCUPIED').length;
    const maintenance = seats.filter((s) => s.status === 'MAINTENANCE').length;

    res.json({
      branch: branch.name,
      branchOptions: branch.branchOptions,
      summary: { total, available, occupied, maintenance },
      matrices,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/staff/seats/:id/maintenance — Toggle maintenance flag on a seat.
 */
staffSeatsRouter.patch(
  '/:id/maintenance',
  validateParams(idParamSchema),
  validateBody(toggleSeatMaintenanceSchema),
  async (req, res, next) => {
    try {
      const branch = await resolveScopedBranch(req);
      const { id } = req.params as z.infer<typeof idParamSchema>;
      const { maintenance } = req.body as z.infer<typeof toggleSeatMaintenanceSchema>;

      const seat = await prisma.seat.findFirst({
        where: { id, branchId: branch.id },
        include: { studentProfile: true },
      });
      if (!seat) {
        throw new AppError(404, 'SEAT_NOT_FOUND', 'Seat not found in this branch');
      }

      const nextStatus: SeatStatus = maintenance
        ? 'MAINTENANCE'
        : seat.studentProfile
          ? 'OCCUPIED'
          : 'AVAILABLE';

      const updated = await prisma.seat.update({
        where: { id: seat.id },
        data: { status: nextStatus },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: maintenance ? 'SEAT_MAINTENANCE_ON' : 'SEAT_MAINTENANCE_OFF',
        entityType: 'Seat',
        entityId: seat.id,
        req,
        metadata: { code: seat.code, status: nextStatus },
      });

      res.json({ id: updated.id, code: updated.code, status: mapSeatStatus(updated.status) });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * POST /api/staff/seats/:id/allocate — Quick allocate an available seat to an existing student.
 */
staffSeatsRouter.post(
  '/:id/allocate',
  validateParams(idParamSchema),
  validateBody(allocateSeatSchema),
  async (req, res, next) => {
    try {
      const branch = await resolveScopedBranch(req);
      const { id } = req.params as z.infer<typeof idParamSchema>;
      const { studentCodeOrName } = req.body as z.infer<typeof allocateSeatSchema>;

      const [seat, student] = await Promise.all([
        prisma.seat.findFirst({ where: { id, branchId: branch.id } }),
        prisma.studentProfile.findFirst({
          where: {
            branchId: branch.id,
            OR: [
              { studentCode: { equals: studentCodeOrName, mode: 'insensitive' } },
              { user: { fullName: { contains: studentCodeOrName, mode: 'insensitive' } } },
            ],
          },
          include: { user: { select: { fullName: true } } },
        }),
      ]);

      if (!seat) throw new AppError(404, 'SEAT_NOT_FOUND', 'Seat not found');
      if (seat.status === 'MAINTENANCE') {
        throw new AppError(409, 'SEAT_MAINTENANCE', 'Seat is currently under maintenance');
      }
      if (!student) {
        throw new AppError(
          404,
          'STUDENT_NOT_FOUND',
          'No matching student found in branch — register first via Add Student',
        );
      }

      await prisma.$transaction(async (tx) => {
        if (student.seatId && student.seatId !== seat.id) {
          await tx.seat.update({
            where: { id: student.seatId },
            data: { status: 'AVAILABLE' },
          });
        }
        await tx.seat.update({
          where: { id: seat.id },
          data: { status: 'OCCUPIED' },
        });
        await tx.studentProfile.update({
          where: { id: student.id },
          data: { seatId: seat.id, status: 'ACTIVE' },
        });
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: 'SEAT_ALLOCATED',
        entityType: 'Seat',
        entityId: seat.id,
        req,
        metadata: { code: seat.code, studentCode: student.studentCode },
      });

      res.json({ assignedTo: student.user.fullName, studentCode: student.studentCode, seatCode: seat.code });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * GET /api/staff/lockers — Live locker vault grid & pending locker requests.
 */
staffLockersRouter.get('/', async (req, res, next) => {
  try {
    const requestedBranch =
      typeof req.query.branch === 'string' ? req.query.branch : undefined;
    const branch = await resolveScopedBranch(req, requestedBranch);

    const [lockers, pendingReqs] = await Promise.all([
      prisma.locker.findMany({
        where: { branchId: branch.id },
        orderBy: { code: 'asc' },
        include: {
          studentProfile: {
            include: {
              user: { select: { fullName: true } },
              seat: { select: { code: true } },
            },
          },
        },
      }),
      prisma.studentRequest.findMany({
        where: { branchId: branch.id, type: 'LOCKER_REQUEST', status: 'PENDING' },
        orderBy: { createdAt: 'desc' },
        include: {
          student: {
            include: {
              user: { select: { fullName: true } },
              seat: { select: { code: true } },
            },
          },
        },
      }),
    ]);

    res.json({
      branch: branch.name,
      lockers: lockers.map((l) => ({
        id: l.id,
        code: l.code,
        tier: l.tier === 'UPPER' ? 'upper' : 'lower',
        tierLabel: l.tier === 'UPPER' ? 'Upper Tier' : 'Lower Tier',
        status: mapLockerStatus(l.status),
        keyTag: l.keyTag,
        depositAmount: l.depositAmount,
        monthlyRent: l.monthlyRent,
        studentName: l.studentProfile?.user.fullName,
        studentId: l.studentProfile?.studentCode,
        seatCode: l.studentProfile?.seat?.code,
        validUntil: l.validUntil ?? undefined,
        issueNote: l.issueNote ?? undefined,
      })),
      requests: pendingReqs.map((r) => ({
        id: r.id,
        requestCode: r.requestCode,
        studentName: r.student.user.fullName,
        initials: getInitials(r.student.user.fullName),
        studentId: r.student.studentCode,
        seatCode: r.student.seat?.code ?? 'Unassigned',
        requestedLockerCode: r.targetSeat ?? 'L-08',
        preferredTier: 'upper' as const,
        requestedAt: formatTimeAgo(r.createdAt),
        depositStatus: '₹500 Deposit Due',
        note: r.reason,
      })),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/staff/lockers/requests/:id/approve — Approve pending locker request & issue key atomically.
 */
staffLockersRouter.post(
  '/requests/:id/approve',
  validateParams(idParamSchema),
  async (req, res, next) => {
    try {
      const branch = await resolveScopedBranch(req);
      const { id } = req.params as z.infer<typeof idParamSchema>;

      const reqRow = await prisma.studentRequest.findFirst({
        where: { id, branchId: branch.id, type: 'LOCKER_REQUEST', status: 'PENDING' },
        include: {
          student: { include: { user: { select: { fullName: true } } } },
        },
      });
      if (!reqRow) {
        throw new AppError(404, 'REQUEST_NOT_FOUND', 'Pending locker request not found');
      }

      const targetCode = reqRow.targetSeat ?? 'L-08';
      const locker = await prisma.locker.findUnique({
        where: { branchId_code: { branchId: branch.id, code: targetCode } },
      });
      if (!locker || locker.status === 'OCCUPIED' || locker.status === 'MAINTENANCE') {
        throw new AppError(409, 'LOCKER_UNAVAILABLE', `Locker ${targetCode} is unavailable`);
      }

      const validUntil = formatShortDate(new Date(Date.now() + 30 * 86400000));
      const total = locker.depositAmount + locker.monthlyRent;

      await prisma.$transaction(async (tx) => {
        await tx.locker.update({
          where: { id: locker.id },
          data: { status: 'OCCUPIED', validUntil, issueNote: null },
        });
        await tx.studentProfile.update({
          where: { id: reqRow.studentId },
          data: { lockerId: locker.id },
        });
        await tx.studentRequest.update({
          where: { id: reqRow.id },
          data: {
            status: 'APPROVED',
            reviewedById: req.user!.id,
            reviewComment: `Issued ${locker.code} (${locker.keyTag}) by ${req.user!.fullName}`,
          },
        });

        const invCount = await tx.invoice.count();
        const inv = await tx.invoice.create({
          data: {
            invoiceNumber: `AMS-INV-${300 + invCount}`,
            branchId: branch.id,
            studentId: reqRow.studentId,
            totalAmount: total,
            paidAmount: total,
            status: 'PAID',
            dueDate: new Date(),
          },
        });
        await tx.payment.create({
          data: {
            receiptNumber: `RCP-LK-${1000 + invCount}`,
            invoiceId: inv.id,
            amount: total,
            method: 'UPI',
            collectedById: req.user!.id,
          },
        });
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: 'LOCKER_REQUEST_APPROVED',
        entityType: 'Locker',
        entityId: locker.id,
        req,
        metadata: { requestCode: reqRow.requestCode, lockerCode: locker.code, depositAndRent: total },
      });

      res.json({ approved: true, lockerCode: locker.code, amountCollected: total });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * POST /api/staff/lockers/requests/:id/decline — Decline pending locker request and release locker hold.
 */
staffLockersRouter.post(
  '/requests/:id/decline',
  validateParams(idParamSchema),
  async (req, res, next) => {
    try {
      const branch = await resolveScopedBranch(req);
      const { id } = req.params as z.infer<typeof idParamSchema>;

      const reqRow = await prisma.studentRequest.findFirst({
        where: { id, branchId: branch.id, type: 'LOCKER_REQUEST', status: 'PENDING' },
      });
      if (!reqRow) {
        throw new AppError(404, 'REQUEST_NOT_FOUND', 'Pending locker request not found');
      }

      await prisma.$transaction(async (tx) => {
        await tx.studentRequest.update({
          where: { id: reqRow.id },
          data: {
            status: 'REJECTED',
            reviewedById: req.user!.id,
            reviewComment: `Declined by ${req.user!.fullName}`,
          },
        });
        if (reqRow.targetSeat) {
          await tx.locker.updateMany({
            where: { branchId: branch.id, code: reqRow.targetSeat, status: 'PENDING' },
            data: { status: 'AVAILABLE', issueNote: null },
          });
        }
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: 'LOCKER_REQUEST_DECLINED',
        entityType: 'StudentRequest',
        entityId: reqRow.id,
        req,
      });

      res.json({ declined: true });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * POST /api/staff/lockers/:id/assign — Direct key issuance to a student from locker inspector.
 */
staffLockersRouter.post(
  '/:id/assign',
  validateParams(idParamSchema),
  validateBody(assignLockerSchema),
  async (req, res, next) => {
    try {
      const branch = await resolveScopedBranch(req);
      const { id } = req.params as z.infer<typeof idParamSchema>;
      const { studentName } = req.body as z.infer<typeof assignLockerSchema>;

      const [locker, student] = await Promise.all([
        prisma.locker.findFirst({ where: { id, branchId: branch.id } }),
        prisma.studentProfile.findFirst({
          where: {
            branchId: branch.id,
            OR: [
              { studentCode: { equals: studentName, mode: 'insensitive' } },
              { user: { fullName: { contains: studentName, mode: 'insensitive' } } },
            ],
          },
          include: { user: { select: { fullName: true } } },
        }),
      ]);

      if (!locker) throw new AppError(404, 'LOCKER_NOT_FOUND', 'Locker not found');
      if (locker.status === 'OCCUPIED' || locker.status === 'MAINTENANCE') {
        throw new AppError(409, 'LOCKER_UNAVAILABLE', `Locker ${locker.code} cannot be assigned right now`);
      }
      if (!student) {
        throw new AppError(404, 'STUDENT_NOT_FOUND', `Student "${studentName}" not found in branch`);
      }

      const validUntil = formatShortDate(new Date(Date.now() + 30 * 86400000));
      const total = locker.depositAmount + locker.monthlyRent;

      await prisma.$transaction(async (tx) => {
        if (student.lockerId && student.lockerId !== locker.id) {
          await tx.locker.update({
            where: { id: student.lockerId },
            data: { status: 'AVAILABLE', validUntil: null },
          });
        }
        await tx.locker.update({
          where: { id: locker.id },
          data: { status: 'OCCUPIED', validUntil, issueNote: null },
        });
        await tx.studentProfile.update({
          where: { id: student.id },
          data: { lockerId: locker.id },
        });
        const invCount = await tx.invoice.count();
        const inv = await tx.invoice.create({
          data: {
            invoiceNumber: `AMS-INV-${300 + invCount}`,
            branchId: branch.id,
            studentId: student.id,
            totalAmount: total,
            paidAmount: total,
            status: 'PAID',
            dueDate: new Date(),
          },
        });
        await tx.payment.create({
          data: {
            receiptNumber: `RCP-LK-${1000 + invCount}`,
            invoiceId: inv.id,
            amount: total,
            method: 'CASH',
            collectedById: req.user!.id,
          },
        });
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: 'LOCKER_ASSIGNED',
        entityType: 'Locker',
        entityId: locker.id,
        req,
        metadata: { lockerCode: locker.code, studentCode: student.studentCode, total },
      });

      res.json({ assignedTo: student.user.fullName, lockerCode: locker.code, validUntil, total });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * POST /api/staff/lockers/:id/release — Return locker key & refund deposit.
 */
staffLockersRouter.post(
  '/:id/release',
  validateParams(idParamSchema),
  async (req, res, next) => {
    try {
      const branch = await resolveScopedBranch(req);
      const { id } = req.params as z.infer<typeof idParamSchema>;

      const locker = await prisma.locker.findFirst({
        where: { id, branchId: branch.id },
        include: { studentProfile: true },
      });
      if (!locker) throw new AppError(404, 'LOCKER_NOT_FOUND', 'Locker not found');

      await prisma.$transaction(async (tx) => {
        if (locker.studentProfile) {
          await tx.studentProfile.update({
            where: { id: locker.studentProfile.id },
            data: { lockerId: null },
          });
        }
        await tx.locker.update({
          where: { id: locker.id },
          data: { status: 'AVAILABLE', validUntil: null, issueNote: null },
        });
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: 'LOCKER_RELEASED',
        entityType: 'Locker',
        entityId: locker.id,
        req,
        metadata: { code: locker.code, depositRefund: locker.depositAmount },
      });

      res.json({ released: true, code: locker.code, refundInr: locker.depositAmount });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * PATCH /api/staff/lockers/:id/maintenance — Toggle locker maintenance state.
 */
staffLockersRouter.patch(
  '/:id/maintenance',
  validateParams(idParamSchema),
  validateBody(toggleSeatMaintenanceSchema),
  async (req, res, next) => {
    try {
      const branch = await resolveScopedBranch(req);
      const { id } = req.params as z.infer<typeof idParamSchema>;
      const { maintenance } = req.body as z.infer<typeof toggleSeatMaintenanceSchema>;

      const locker = await prisma.locker.findFirst({ where: { id, branchId: branch.id } });
      if (!locker) throw new AppError(404, 'LOCKER_NOT_FOUND', 'Locker not found');

      const updated = await prisma.locker.update({
        where: { id: locker.id },
        data: {
          status: maintenance ? 'MAINTENANCE' : 'AVAILABLE',
          issueNote: maintenance ? 'Flagged for latch / duplicate key servicing' : null,
        },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: maintenance ? 'LOCKER_MAINTENANCE_ON' : 'LOCKER_MAINTENANCE_OFF',
        entityType: 'Locker',
        entityId: locker.id,
        req,
      });

      res.json({ id: updated.id, status: mapLockerStatus(updated.status) });
    } catch (err) {
      next(err);
    }
  },
);
