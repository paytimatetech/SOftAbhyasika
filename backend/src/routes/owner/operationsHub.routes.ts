import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../../middleware/validate.js';
import { writeAuditLog } from '../../services/audit.service.js';

const uuidParamSchema = z.object({ id: z.string().uuid('Invalid record ID') });

/**
 * Neutralizes spreadsheet formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`) in CSV cells.
 */
function sanitizeCsvCell(raw: string | number | null | undefined): string {
  const str = String(raw ?? '');
  const trimmed = str.replace(/\r?\n/g, ' ');
  const safe = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return `"${safe.replace(/"/g, '""')}"`;
}

// ============================================================
// 1. OWNER ATTENDANCE LOG (`/api/owner/attendance`)
// ============================================================
export const ownerAttendanceRouter = Router();
ownerAttendanceRouter.use(requireAuth, requireRole('OWNER'));

const correctAttendanceSchema = z.object({
  status: z.enum(['Present', 'In Hall', 'Absent']),
  overrideNote: z.string().trim().max(240).optional(),
  checkOutLabel: z.string().trim().max(40).optional(),
});

function dbAttStatusToUi(statusLabel: string | null): 'Present' | 'In Hall' | 'Absent' {
  if (statusLabel === 'IN_HALL') return 'In Hall';
  if (statusLabel === 'ABSENT') return 'Absent';
  return 'Present';
}

function uiAttStatusToDb(status: 'Present' | 'In Hall' | 'Absent'): string {
  if (status === 'In Hall') return 'IN_HALL';
  if (status === 'Absent') return 'ABSENT';
  return 'PRESENT';
}

ownerAttendanceRouter.get('/', async (req, res, next) => {
  try {
    const logs = await prisma.attendanceLog.findMany({
      where: { branchId: req.user!.branchId },
      orderBy: { recordedAt: 'desc' },
      take: 60,
      include: {
        student: {
          include: {
            user: { select: { fullName: true } },
            seat: { select: { code: true } },
          },
        },
      },
    });

    const records = logs.map((l) => {
      const name = l.student.user.fullName;
      const initials = name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? '')
        .join('');
      const shiftStr = l.shiftLabel ?? 'Morning Shift (06:00 AM – 12:00 PM)';
      const shiftCategory = shiftStr.toLowerCase().includes('eve')
        ? ('eve' as const)
        : shiftStr.toLowerCase().includes('night')
          ? ('night' as const)
          : ('morning' as const);
      const uiStatus = dbAttStatusToUi(l.statusLabel);

      return {
        id: l.id,
        initials,
        name,
        studentId: l.student.studentCode,
        desk: l.seatCode ?? l.student.seat?.code ?? 'N/A',
        status: uiStatus,
        statusBadgeText: uiStatus,
        shiftCategory,
        shiftName: shiftStr.split('(')[0].trim(),
        shiftTiming: '06:00 AM – 12:00 PM',
        inLabel: 'Turnstile In',
        inValue: l.recordedAt.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }),
        outLabel: uiStatus === 'In Hall' ? 'Live Status' : 'Check-out',
        outValue: l.checkOutAt
          ? l.checkOutAt.toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            })
          : uiStatus === 'In Hall'
            ? 'Currently Inside'
            : '—',
        durationLabel: 'Duration',
        durationValue: l.durationLabel ?? 'Active in Hall',
        ...(l.overrideNote
          ? {
              remarkTitle: 'Verification Note',
              remarkText: l.overrideNote,
              remarkTone: 'amber' as const,
            }
          : {}),
        actionType: uiStatus === 'In Hall' ? ('punch-out' as const) : ('correct' as const),
        actionButtonLabel: uiStatus === 'In Hall' ? 'Manual Punch Out' : 'Correct',
      };
    });

    const presentCount = records.filter((r) => r.status !== 'Absent').length;
    const absentCount = records.filter((r) => r.status === 'Absent').length;
    const insideCount = records.filter((r) => r.status === 'In Hall').length;

    res.status(200).json({
      success: true,
      summary: { presentCount, absentCount, insideCount, totalCount: records.length },
      records,
    });
  } catch (err) {
    next(err);
  }
});

ownerAttendanceRouter.post('/simulate-scan', async (req, res, next) => {
  try {
    const student = await prisma.studentProfile.findFirst({
      where: { branchId: req.user!.branchId },
      include: {
        user: { select: { fullName: true } },
        seat: { select: { code: true } },
      },
    });
    if (!student) {
      next(new AppError(404, 'NO_STUDENT', 'No student profile found'));
      return;
    }

    const log = await prisma.attendanceLog.create({
      data: {
        branchId: student.branchId,
        studentId: student.id,
        eventType: 'CHECK_IN',
        method: 'TURNSTILE',
        gateLabel: 'Turnstile #01',
        shiftLabel: 'Morning Shift (06:00 AM – 12:00 PM)',
        seatCode: student.seat?.code ?? 'A-12',
        statusLabel: 'IN_HALL',
        durationLabel: 'Active in Hall',
        recordedById: req.user!.id,
      },
    });

    await writeAuditLog({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      branchId: student.branchId,
      action: 'ATTENDANCE_SCAN_LOGGED',
      entityType: 'AttendanceLog',
      entityId: log.id,
      req,
    });

    res.status(201).json({
      success: true,
      id: log.id,
      studentName: student.user.fullName,
    });
  } catch (err) {
    next(err);
  }
});

ownerAttendanceRouter.patch(
  '/:id',
  validateParams(uuidParamSchema),
  validateBody(correctAttendanceSchema),
  async (req, res, next) => {
    try {
      const { id } = req.params as { id: string };
      const payload = req.body as z.infer<typeof correctAttendanceSchema>;

      const existing = await prisma.attendanceLog.findFirst({
        where: { id, branchId: req.user!.branchId },
      });
      if (!existing) {
        next(new AppError(404, 'LOG_NOT_FOUND', 'Attendance record not found'));
        return;
      }

      const updated = await prisma.attendanceLog.update({
        where: { id },
        data: {
          statusLabel: uiAttStatusToDb(payload.status),
          overrideNote: payload.overrideNote ?? 'Owner manual verification',
          ...(payload.status === 'Present' && !existing.checkOutAt
            ? { checkOutAt: new Date(), durationLabel: 'Checked Out (Verified)' }
            : {}),
        },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: updated.branchId,
        action: 'OWNER_ATTENDANCE_CORRECTED',
        entityType: 'AttendanceLog',
        entityId: updated.id,
        req,
        metadata: { status: payload.status },
      });

      res.status(200).json({ success: true, id: updated.id });
    } catch (err) {
      next(err);
    }
  },
);

// ============================================================
// 2. OWNER REMINDERS (`/api/owner/reminders`)
// ============================================================
export const ownerRemindersRouter = Router();
ownerRemindersRouter.use(requireAuth, requireRole('OWNER'));

const createReminderSchema = z.object({
  studentName: z.string().trim().min(2).max(80),
  studentCode: z.string().trim().min(2).max(30),
  deskCode: z.string().trim().min(1).max(20),
  category: z.enum(['renewals', 'dues']).default('renewals'),
  amountInr: z.coerce.number().int().min(1).max(200000),
  message: z.string().trim().min(3).max(240),
});

ownerRemindersRouter.get('/', async (req, res, next) => {
  try {
    const items = await prisma.reminderNotice.findMany({
      where: { branchId: req.user!.branchId },
      orderBy: { createdAt: 'desc' },
    });

    const mapped = items.map((r) => {
      const initials = r.studentName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? '')
        .join('');
      const status =
        r.status === 'OVERDUE'
          ? ('overdue' as const)
          : r.status === 'SCHEDULED'
            ? ('scheduled' as const)
            : r.status === 'SENT'
              ? ('completed' as const)
              : ('due-soon' as const);

      return {
        id: r.id,
        name: r.studentName,
        initials,
        studentId: r.studentCode,
        status,
        category:
          r.category === 'FEE_DUE' ? ('fee-dues' as const) : ('renewals' as const),
        desk: r.deskCode,
        location: r.location,
        shift: r.shiftLabel,
        dateInfoLabel: status === 'overdue' ? 'Overdue' : 'Expiry',
        dateInfoText: r.dueDateText,
        planOrInvoiceLabel: r.category === 'FEE_DUE' ? 'Invoice' : 'Plan',
        planOrInvoiceValue: r.planOrInv,
        amountLabel: r.category === 'FEE_DUE' ? 'Pending' : 'Amount',
        amountValue: `₹${r.amountInr.toLocaleString('en-IN')}`,
        primaryButtonLabel:
          r.category === 'FEE_DUE' ? ('View Invoice' as const) : ('View Student' as const),
        noticeButtonType:
          status === 'overdue'
            ? ('manual' as const)
            : status === 'scheduled'
              ? ('edit-schedule' as const)
              : ('prepare' as const),
        trailingIcon: 'check' as const,
      };
    });

    res.status(200).json({
      success: true,
      summary: {
        dueSoon: mapped.filter((m) => m.status === 'due-soon').length,
        overdue: mapped.filter((m) => m.status === 'overdue').length,
        scheduled: mapped.filter((m) => m.status === 'scheduled').length,
        sent: mapped.filter((m) => m.status === 'completed').length,
      },
      reminders: mapped,
    });
  } catch (err) {
    next(err);
  }
});

ownerRemindersRouter.post(
  '/:id/send',
  validateParams(uuidParamSchema),
  async (req, res, next) => {
    try {
      const { id } = req.params as { id: string };
      const existing = await prisma.reminderNotice.findFirst({
        where: { id, branchId: req.user!.branchId },
      });
      if (!existing) {
        next(new AppError(404, 'REMINDER_NOT_FOUND', 'Reminder record not found'));
        return;
      }

      const updated = await prisma.reminderNotice.update({
        where: { id },
        data: { status: 'SENT', sentAt: new Date() },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: updated.branchId,
        action: 'REMINDER_DISPATCHED',
        entityType: 'ReminderNotice',
        entityId: updated.id,
        req,
        metadata: { studentCode: updated.studentCode },
      });

      res.status(200).json({ success: true, id: updated.id, status: 'sent' });
    } catch (err) {
      next(err);
    }
  },
);

ownerRemindersRouter.post(
  '/',
  validateBody(createReminderSchema),
  async (req, res, next) => {
    try {
      const payload = req.body as z.infer<typeof createReminderSchema>;
      const branch = await prisma.branch.findUnique({
        where: { id: req.user!.branchId },
      });
      if (!branch) {
        next(new AppError(404, 'BRANCH_NOT_FOUND', 'No branch configured'));
        return;
      }

      const created = await prisma.reminderNotice.create({
        data: {
          branchId: branch.id,
          studentName: payload.studentName,
          studentCode: payload.studentCode,
          deskCode: payload.deskCode,
          location: branch.name,
          shiftLabel: 'Morning (06:00–12:00)',
          category: payload.category === 'dues' ? 'FEE_DUE' : 'RENEWAL',
          status: 'SCHEDULED',
          title: 'Scheduled Follow-Up Notice',
          message: payload.message,
          dueDateText: 'Queued Today',
          planOrInv: payload.category === 'dues' ? 'Manual Invoice' : 'Membership Plan',
          amountInr: payload.amountInr,
        },
      });

      res.status(201).json({ success: true, id: created.id });
    } catch (err) {
      next(err);
    }
  },
);

// ============================================================
// 3. OWNER REPORTS & SANITIZED CSV EXPORTS (`/api/owner/reports`)
// ============================================================
export const ownerReportsRouter = Router();
ownerReportsRouter.use(requireAuth, requireRole('OWNER'));

const exportQuerySchema = z.object({
  type: z
    .enum(['students', 'seats', 'attendance', 'collections', 'dues'])
    .default('collections'),
});

ownerReportsRouter.get('/summary', async (req, res, next) => {
  try {
    const branchId = req.user!.branchId;
    const [branches, studentCount, attendanceCount, invoices, expenses, remindersCount] =
      await Promise.all([
        prisma.branch.findMany({
          where: { id: branchId },
          include: {
            _count: {
              select: {
                studentProfiles: { where: { status: 'ACTIVE' } },
                seats: { where: { status: 'OCCUPIED' } },
              },
            },
          },
        }),
        prisma.studentProfile.count({ where: { branchId } }),
        prisma.attendanceLog.count({ where: { branchId } }),
        prisma.invoice.findMany({
          where: { branchId },
          select: { totalAmount: true, paidAmount: true },
        }),
        prisma.expense.findMany({
          where: { branchId },
          select: { amountInr: true },
        }),
        prisma.reminderNotice.count({ where: { branchId } }),
      ]);

    const totalCapacity = branches.reduce((s, b) => s + b.seatCapacity, 0);
    const totalOccupied = branches.reduce(
      (s, b) => s + Math.max(b._count.seats, b._count.studentProfiles),
      0,
    );
    const occupancyRate =
      totalCapacity > 0
        ? Number(((totalOccupied / totalCapacity) * 100).toFixed(1))
        : 0;
    const totalCollections = invoices.reduce((s, i) => s + i.paidAmount, 0);
    const totalOpex = expenses.reduce((s, e) => s + e.amountInr, 0);

    res.status(200).json({
      success: true,
      overview: {
        activeStudents: studentCount,
        totalCapacity,
        totalOccupied,
        occupancyRate,
        monthlyCollections: totalCollections,
        monthlyOpex: totalOpex,
        attendanceLogs: attendanceCount,
        invoicesTotal: invoices.length,
        remindersTotal: remindersCount,
      },
    });
  } catch (err) {
    next(err);
  }
});

ownerReportsRouter.get(
  '/export',
  validateQuery(exportQuerySchema),
  async (req, res, next) => {
    try {
      const { type } = req.query as { type: string };
      let csvLines: string[] = [];

      const branchId = req.user!.branchId;
      if (type === 'students') {
        const rows = await prisma.studentProfile.findMany({
          where: { branchId },
          include: {
            user: { select: { fullName: true, phone: true } },
            branch: { select: { name: true } },
            seat: { select: { code: true } },
          },
        });
        csvLines = [
          'StudentCode,FullName,Branch,Desk,Status',
          ...rows.map((r) =>
            [
              sanitizeCsvCell(r.studentCode),
              sanitizeCsvCell(r.user.fullName),
              sanitizeCsvCell(r.branch.name),
              sanitizeCsvCell(r.seat?.code ?? 'Unassigned'),
              sanitizeCsvCell(r.status),
            ].join(','),
          ),
        ];
      } else {
        const rows = await prisma.invoice.findMany({
          where: { branchId },
          include: {
            student: { include: { user: { select: { fullName: true } } } },
            branch: { select: { name: true } },
          },
        });
        csvLines = [
          'InvoiceNumber,Student,Branch,TotalINR,PaidINR,Status',
          ...rows.map((r) =>
            [
              sanitizeCsvCell(r.invoiceNumber),
              sanitizeCsvCell(r.student.user.fullName),
              sanitizeCsvCell(r.branch.name),
              sanitizeCsvCell(r.totalAmount),
              sanitizeCsvCell(r.paidAmount),
              sanitizeCsvCell(r.status),
            ].join(','),
          ),
        ];
      }

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: req.user!.branchId,
        action: 'REPORT_EXPORTED_CSV',
        entityType: 'Report',
        req,
        metadata: { type, rows: csvLines.length - 1 },
      });

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="abhyasika-${type}-report.csv"`,
      );
      res.status(200).send(csvLines.join('\n'));
    } catch (err) {
      next(err);
    }
  },
);

// ============================================================
// 4. OWNER HQ DASHBOARD & PROFILE (`/api/owner/dashboard`, `/api/owner/profile`)
// ============================================================
export const ownerDashboardRouter = Router();
ownerDashboardRouter.use(requireAuth, requireRole('OWNER'));

const approvalDecisionSchema = z.object({
  decision: z.enum(['APPROVED', 'REJECTED']),
});

ownerDashboardRouter.get('/', async (req, res, next) => {
  try {
    const branchId = req.user!.branchId;
    const [branches, invoices, expenses, pendingRequests, staffRoster, payments] =
      await Promise.all([
        prisma.branch.findMany({
          where: { id: branchId },
          include: {
            _count: {
              select: {
                studentProfiles: { where: { status: 'ACTIVE' } },
                seats: { where: { status: 'OCCUPIED' } },
              },
            },
            invoices: { select: { paidAmount: true, totalAmount: true } },
          },
        }),
        prisma.invoice.findMany({
          where: { branchId },
          select: { totalAmount: true, paidAmount: true, status: true },
        }),
        prisma.expense.findMany({
          where: { branchId },
          select: { amountInr: true },
        }),
        prisma.studentRequest.findMany({
          where: { branchId, status: 'PENDING' },
          orderBy: { createdAt: 'desc' },
          include: {
            student: { include: { user: { select: { fullName: true } } } },
            branch: { select: { name: true } },
          },
        }),
        prisma.staffProfile.findMany({
          where: { branchId },
          take: 6,
          include: {
            user: { select: { fullName: true } },
            branch: { select: { name: true } },
            shiftSlot: { select: { name: true } },
          },
        }),
        prisma.payment.findMany({
          where: { invoice: { branchId } },
          orderBy: { paidAt: 'desc' },
        }),
      ]);

    const totalRevenue = invoices.reduce((s, i) => s + i.paidAmount, 0);
    const totalPending = invoices.reduce(
      (s, i) => s + Math.max(0, i.totalAmount - i.paidAmount),
      0,
    );
    const totalOpex = expenses.reduce((s, e) => s + e.amountInr, 0);
    const totalSeats = branches.reduce((s, b) => s + b.seatCapacity, 0);
    const occupiedSeats = branches.reduce(
      (s, b) => s + Math.max(b._count.seats, b._count.studentProfiles),
      0,
    );
    const occRate =
      totalSeats > 0 ? ((occupiedSeats / totalSeats) * 100).toFixed(1) : '0.0';

    const kpis = [
      {
        id: 'kpi-rev',
        label: 'TOTAL COLLECTIONS',
        value: `₹${totalRevenue.toLocaleString('en-IN')}`,
        badgeText: `OpEx ₹${totalOpex.toLocaleString('en-IN')}`,
        badgeTone: 'blue' as const,
        subtitle: branches[0]?.name ?? 'Assigned Center • Live POS',
        targetNav: 'owner-fees' as const,
      },
      {
        id: 'kpi-occ',
        label: 'DESK OCCUPANCY',
        value: `${occRate}%`,
        badgeText: `${occupiedSeats} Active`,
        badgeTone: 'green' as const,
        subtitle: `${occupiedSeats} / ${totalSeats} seats occupied`,
        targetNav: 'seats' as const,
      },
      {
        id: 'kpi-dues',
        label: 'PENDING DUES',
        value: `₹${totalPending.toLocaleString('en-IN')}`,
        badgeText: `${invoices.filter((i) => i.status !== 'PAID').length} Invoices`,
        badgeTone: 'amber' as const,
        subtitle: 'Actionable reminders queued',
        targetNav: 'reminders' as const,
      },
      {
        id: 'kpi-req',
        label: 'OWNER APPROVALS',
        value: String(pendingRequests.length).padStart(2, '0'),
        badgeText: 'Pending Queue',
        badgeTone: 'red' as const,
        subtitle: 'Swaps & locker allocations',
        targetNav: 'requests' as const,
      },
    ];

    const branchSummaries = branches.map((b) => {
      const occ = Math.max(b._count.seats, b._count.studentProfiles);
      const pct = b.seatCapacity > 0 ? Math.round((occ / b.seatCapacity) * 100) : 0;
      const rev = b.invoices.reduce((s, i) => s + i.paidAmount, 0);
      return {
        id: b.id,
        name: b.name,
        code: b.code,
        revenue: `₹${rev.toLocaleString('en-IN')}`,
        occupancyText: `${occ} / ${b.seatCapacity} Desks`,
        occupancyPct: pct,
        dutyLead: b.managerName,
        statusLabel: b.status === 'ACTIVE' ? 'Live' : b.status,
        statusTone: b.status === 'ACTIVE' ? ('green' as const) : ('amber' as const),
      };
    });

    const approvals = pendingRequests.map((r) => ({
      id: r.id,
      code: r.requestCode,
      title: `${r.student.user.fullName} • ${r.type.replace('_', ' ')}`,
      subtitle: `${r.branch.name} (${r.currentSeat ?? 'Desk'} → ${r.targetSeat ?? 'Assigned'})`,
      badgeText: r.type === 'LOCKER_REQUEST' ? 'Locker' : 'Seat Swap',
      tone: r.type === 'LOCKER_REQUEST' ? ('amber' as const) : ('blue' as const),
      primaryActionLabel: 'Approve',
    }));

    const activeStaff = staffRoster.map((st) => {
      const initials = st.user.fullName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase() ?? '')
        .join('');
      return {
        id: st.id,
        initials,
        name: st.user.fullName,
        roleTerminal: `${st.roleTitle} • ${st.branch.name}`,
        shiftWindow: st.shiftSlot?.name ?? 'Morning Shift',
        status: st.dutyStatus === 'ON_DUTY' ? ('Live' as const) : ('Break' as const),
      };
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weeklyData = Array.from({ length: 7 }).map((_, idx) => {
      const offsetDays = 6 - idx;
      const dayStart = new Date(today.getTime() - offsetDays * 86400000);
      const dayEnd = new Date(dayStart.getTime() + 86400000);
      const dayPayments = payments.filter(
        (p) => p.paidAt >= dayStart && p.paidAt < dayEnd,
      );
      const upiAmount = dayPayments
        .filter((p) => p.method !== 'CASH')
        .reduce((s, p) => s + p.amount, 0);
      const cashAmount = dayPayments
        .filter((p) => p.method === 'CASH')
        .reduce((s, p) => s + p.amount, 0);
      const label =
        offsetDays === 0
          ? 'Today'
          : dayStart.toLocaleDateString('en-US', { weekday: 'short' });
      return {
        id: `w-${idx}`,
        day: label,
        upiAmount,
        cashAmount,
      };
    });

    res.status(200).json({
      success: true,
      kpis,
      branchSummaries,
      approvals,
      activeStaff,
      weeklyData,
    });
  } catch (err) {
    next(err);
  }
});

ownerDashboardRouter.post(
  '/requests/:id/decision',
  validateParams(uuidParamSchema),
  validateBody(approvalDecisionSchema),
  async (req, res, next) => {
    try {
      const { id } = req.params as { id: string };
      const { decision } = req.body as z.infer<typeof approvalDecisionSchema>;

      const existing = await prisma.studentRequest.findFirst({
        where: { id, branchId: req.user!.branchId },
      });
      if (!existing) {
        next(new AppError(404, 'REQUEST_NOT_FOUND', 'Approval request not found'));
        return;
      }

      const updated = await prisma.studentRequest.update({
        where: { id },
        data: {
          status: decision,
          reviewedById: req.user!.id,
          reviewComment: `Reviewed by Owner ${req.user!.fullName}`,
        },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: updated.branchId,
        action: `OWNER_REQUEST_${decision}`,
        entityType: 'StudentRequest',
        entityId: updated.id,
        req,
      });

      res.status(200).json({ success: true, id: updated.id, status: updated.status });
    } catch (err) {
      next(err);
    }
  },
);

export const ownerProfileRouter = Router();
ownerProfileRouter.use(requireAuth, requireRole('OWNER'));

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(80).optional(),
  email: z.string().trim().email().optional(),
  twoFactorEnabled: z.boolean().optional(),
});

ownerProfileRouter.get('/', async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { branch: { select: { code: true, name: true } } },
    });
    if (!user) {
      next(new AppError(404, 'USER_NOT_FOUND', 'Owner account not found'));
      return;
    }

    const initials = user.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');

    res.status(200).json({
      success: true,
      profile: {
        initials,
        name: user.fullName,
        roleLabel: 'Owner',
        location: user.branch.name,
        branchContext: `${user.branch.name} • ID: ${user.branch.code} (Operational)`,
        phone: user.phone,
        email: user.email ?? 'owner@abhyasikastudy.in',
        tenure: `Managing since ${user.createdAt.toLocaleDateString('en-IN', {
          month: 'short',
          year: 'numeric',
        })}`,
        twoFactorEnabled: user.twoFactorEnabled,
      },
    });
  } catch (err) {
    next(err);
  }
});

ownerProfileRouter.patch(
  '/',
  validateBody(updateProfileSchema),
  async (req, res, next) => {
    try {
      const payload = req.body as z.infer<typeof updateProfileSchema>;
      const updated = await prisma.user.update({
        where: { id: req.user!.id },
        data: {
          ...(payload.fullName !== undefined ? { fullName: payload.fullName } : {}),
          ...(payload.email !== undefined ? { email: payload.email.toLowerCase() } : {}),
          ...(payload.twoFactorEnabled !== undefined
            ? { twoFactorEnabled: payload.twoFactorEnabled }
            : {}),
        },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: req.user!.branchId,
        action: 'OWNER_PROFILE_UPDATED',
        entityType: 'User',
        entityId: updated.id,
        req,
      });

      res.status(200).json({
        success: true,
        fullName: updated.fullName,
        email: updated.email,
        twoFactorEnabled: updated.twoFactorEnabled,
      });
    } catch (err) {
      next(err);
    }
  },
);
