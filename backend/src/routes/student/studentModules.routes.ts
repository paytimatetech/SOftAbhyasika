import crypto from 'node:crypto';
import type {
  PaymentMethod,
  RequestType,
  TicketCategory,
  TicketPriority,
} from '@prisma/client';
import { Router } from 'express';
import QRCode from 'qrcode';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { validateBody, validateParams } from '../../middleware/validate.js';
import { writeAuditLog } from '../../services/audit.service.js';
import { signStudentQrPass } from '../../utils/qrPass.js';

export const studentModulesRouter = Router();

studentModulesRouter.use(requireAuth, requireRole('STUDENT', 'STAFF', 'OWNER'));

const idParamSchema = z.object({ id: z.string().uuid('Invalid record ID') });

const payFeesSchema = z.object({
  invoiceId: z.string().uuid().optional(),
  amount: z.number().int().positive().max(1_000_000).optional(),
  method: z.enum(['UPI', 'CASH', 'CARD', 'NEFT', 'AUTO_DEBIT']).default('UPI'),
  idempotencyKey: z.string().trim().min(6).max(120).optional(),
});

const createRequestSchema = z.object({
  type: z.enum([
    'SEAT_CHANGE',
    'SHIFT_CHANGE',
    'MEMBERSHIP_PAUSE',
    'DESK_VACATION',
    'LOCKER_REQUEST',
  ]),
  targetSeat: z.string().trim().max(100).optional().or(z.literal('')),
  reason: z.string().trim().min(10, 'Please provide at least 10 characters').max(500),
});

const createTicketSchema = z.object({
  category: z.enum(['AC', 'ELECTRICAL', 'WIFI', 'CLEANING', 'FURNITURE', 'OTHER']),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
  title: z.string().trim().min(3).max(120),
  location: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(800),
});

const createReplySchema = z.object({
  message: z.string().trim().min(1).max(600),
});

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatTime12h(date: Date): string {
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function formatRelativeTime(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatShortDate(date);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function mapNotifCategory(raw: string): 'fee' | 'seat' | 'facility' | 'announcement' {
  const lower = raw.toLowerCase();
  if (lower.includes('fee') || lower.includes('pay') || lower.includes('renew')) return 'fee';
  if (lower.includes('seat') || lower.includes('shift') || lower.includes('locker')) return 'seat';
  if (lower.includes('maint') || lower.includes('ticket') || lower.includes('facil')) return 'facility';
  return 'announcement';
}

function mapTicketCategoryLabel(cat: TicketCategory): string {
  if (cat === 'AC') return 'AC & Cooling';
  if (cat === 'ELECTRICAL') return 'Electrical';
  if (cat === 'WIFI') return 'Wi-Fi & Network';
  if (cat === 'CLEANING') return 'Cleaning';
  if (cat === 'FURNITURE') return 'Furniture';
  return 'Other Facility';
}

function mapRequestTypeLabel(type: RequestType): string {
  if (type === 'SEAT_CHANGE') return 'Seat Change';
  if (type === 'SHIFT_CHANGE') return 'Shift Change';
  if (type === 'MEMBERSHIP_PAUSE') return 'Membership Pause';
  if (type === 'DESK_VACATION') return 'Desk Vacation';
  return 'Locker Request';
}

function mapPriorityLabel(priority: TicketPriority): 'Low' | 'Medium' | 'High' {
  if (priority === 'HIGH') return 'High';
  if (priority === 'LOW') return 'Low';
  return 'Medium';
}

async function getCallerStudent(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    include: {
      branch: {
        select: { id: true, code: true, name: true, address: true, openingHours: true },
      },
      studentProfile: {
        include: {
          seat: {
            select: { id: true, code: true, hallName: true, isAcZone: true, hasPower: true },
          },
          locker: {
            select: { id: true, code: true, tier: true, validUntil: true },
          },
        },
      },
    },
  });
}

// ============================================================
// 1. NOTIFICATIONS & ANNOUNCEMENTS
// ============================================================

studentModulesRouter.get('/notifications', async (req, res, next) => {
  try {
    const dbUser = await getCallerStudent(req.user!.id);
    if (!dbUser) throw new AppError(404, 'USER_NOT_FOUND', 'User record not found');

    const sp = dbUser.studentProfile;
    const notifications = sp
      ? await prisma.notification.findMany({
          where: { studentId: sp.id },
          orderBy: { createdAt: 'desc' },
          take: 50,
        })
      : [];

    const branchShifts = await prisma.shiftSlot.findMany({
      where: { branchId: dbUser.branchId, isActive: true },
      orderBy: { startTime: 'asc' },
      take: 4,
    });

    const announcements = [
      {
        id: `ann-hours-${dbUser.branch.code}`,
        title: `${dbUser.branch.name} Operating Hours`,
        scheduleTag: 'Active Schedule',
        description: `Standard study hall timing: ${dbUser.branch.openingHours}. Please scan your QR pass at entry and exit gates.`,
        pinned: true,
      },
      ...branchShifts
        .filter((s) => s.isMaintenanceBreak)
        .map((s) => ({
          id: `ann-break-${s.id}`,
          title: s.name,
          scheduleTag: `${s.startTime} – ${s.endTime}`,
          description: `Scheduled housekeeping & sanitization window led by ${s.leadStaffName}.`,
          pinned: false,
        })),
    ];

    res.json({
      success: true,
      notifications: notifications.map((n) => {
        const category = mapNotifCategory(n.category);
        return {
          id: n.id,
          category,
          title: n.title,
          description: n.message,
          timestamp: formatRelativeTime(n.createdAt),
          unread: !n.isRead,
          badgeLabel:
            category === 'fee'
              ? 'Billing'
              : category === 'seat'
                ? 'Desk Ops'
                : category === 'facility'
                  ? 'Facilities'
                  : 'Notice',
          actionLabel:
            category === 'fee'
              ? 'View Fees'
              : category === 'seat'
                ? 'My Membership'
                : category === 'facility'
                  ? 'Facilities'
                  : undefined,
          targetNav:
            category === 'fee'
              ? 'student-fees'
              : category === 'seat'
                ? 'my-membership'
                : category === 'facility'
                  ? 'student-facilities'
                  : undefined,
        };
      }),
      announcements,
    });
  } catch (err) {
    next(err);
  }
});

studentModulesRouter.post('/notifications/read-all', async (req, res, next) => {
  try {
    const dbUser = await getCallerStudent(req.user!.id);
    if (!dbUser?.studentProfile) {
      res.json({ success: true, updatedCount: 0 });
      return;
    }
    const result = await prisma.notification.updateMany({
      where: { studentId: dbUser.studentProfile.id, isRead: false },
      data: { isRead: true },
    });
    res.json({ success: true, updatedCount: result.count });
  } catch (err) {
    next(err);
  }
});

studentModulesRouter.patch(
  '/notifications/:id/read',
  validateParams(idParamSchema),
  async (req, res, next) => {
    try {
      const dbUser = await getCallerStudent(req.user!.id);
      if (!dbUser?.studentProfile) {
        throw new AppError(404, 'STUDENT_PROFILE_NOT_FOUND', 'No student profile linked');
      }
      const existing = await prisma.notification.findFirst({
        where: { id: req.params.id, studentId: dbUser.studentProfile.id },
      });
      if (!existing) {
        throw new AppError(404, 'NOTIFICATION_NOT_FOUND', 'Notification not found');
      }
      await prisma.notification.update({
        where: { id: existing.id },
        data: { isRead: true },
      });
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  },
);

// ============================================================
// 2. ATTENDANCE (Monthly stats, calendar days, sessions)
// ============================================================

studentModulesRouter.get('/attendance', async (req, res, next) => {
  try {
    const dbUser = await getCallerStudent(req.user!.id);
    if (!dbUser) throw new AppError(404, 'USER_NOT_FOUND', 'User record not found');

    const now = new Date();
    const monthParam = typeof req.query.month === 'string' ? req.query.month.trim() : '';
    let year = now.getFullYear();
    let monthIdx = now.getMonth();

    const parsed = /^(\d{4})-(\d{2})$/.exec(monthParam);
    if (parsed) {
      const y = Number(parsed[1]);
      const m = Number(parsed[2]) - 1;
      if (y >= 2020 && y <= 2100 && m >= 0 && m <= 11) {
        year = y;
        monthIdx = m;
      }
    }

    const monthStart = new Date(year, monthIdx, 1);
    const monthEnd = new Date(year, monthIdx + 1, 0, 23, 59, 59, 999);
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    const leadingBlanks = new Date(year, monthIdx, 1).getDay(); // 0 = Sun
    const monthLabel = monthStart.toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
    const monthShort = monthStart.toLocaleDateString('en-US', { month: 'short' });
    const monthLongUpper = monthStart
      .toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      .toUpperCase();

    const logs = dbUser.studentProfile
      ? await prisma.attendanceLog.findMany({
          where: {
            studentId: dbUser.studentProfile.id,
            recordedAt: { gte: monthStart, lte: monthEnd },
          },
          orderBy: { recordedAt: 'desc' },
        })
      : [];

    // Group logs by day-of-month
    const byDay = new Map<number, typeof logs>();
    for (const log of logs) {
      const d = log.recordedAt.getDate();
      const arr = byDay.get(d) ?? [];
      arr.push(log);
      byDay.set(d, arr);
    }

    const isCurrentMonth = year === now.getFullYear() && monthIdx === now.getMonth();
    const isFutureMonth =
      year > now.getFullYear() || (year === now.getFullYear() && monthIdx > now.getMonth());
    const cutoffDay = isFutureMonth ? 0 : isCurrentMonth ? now.getDate() : daysInMonth;

    let presentDays = 0;
    let absentDays = 0;
    let lateDays = 0;

    const calendarDays = Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const dayLogs = byDay.get(day) ?? [];
      const checkIn = dayLogs.find((l) => l.eventType === 'CHECK_IN');
      const checkOut = dayLogs.find((l) => l.eventType === 'CHECK_OUT');

      let state: 'present' | 'absent' | 'late' | 'upcoming' = 'upcoming';
      let timing = 'No scan recorded';
      let duration = '—';

      if (checkIn) {
        presentDays += 1;
        state = 'present';
        const inStr = formatTime12h(checkIn.recordedAt);
        const outTime = checkIn.checkOutAt ?? checkOut?.recordedAt ?? null;
        timing = outTime ? `${inStr} – ${formatTime12h(outTime)}` : `${inStr} – Active`;
        duration = checkIn.durationLabel ?? checkOut?.durationLabel ?? 'Active';
      } else if (day <= cutoffDay && dayLogs.length === 0) {
        state = 'absent';
        timing = 'No check-in recorded';
        duration = '0h 00m';
        // Only count elapsed days as absent when student has at least one admission or attendance log
        if (logs.length > 0) absentDays += 1;
      }

      return {
        day,
        label: String(day).padStart(2, '0'),
        state,
        timing,
        duration,
      };
    });

    const elapsedBase =
      presentDays + absentDays > 0 ? presentDays + absentDays : Math.max(cutoffDay, 1);
    const ratePct =
      presentDays > 0 ? Math.min(100, Math.round((presentDays / elapsedBase) * 100)) : 0;

    const sessions = logs.map((l) => ({
      id: l.id,
      dayNumber: String(l.recordedAt.getDate()).padStart(2, '0'),
      monthShort,
      title:
        l.eventType === 'CHECK_IN'
          ? `${l.shiftLabel ?? 'Library'} Check-in`
          : `${l.shiftLabel ?? 'Library'} Check-out`,
      status: l.statusLabel === 'ABSENT' ? 'Absent' : 'Present',
      timingOrMessage: l.checkOutAt
        ? `${formatTime12h(l.recordedAt)} – ${formatTime12h(l.checkOutAt)} • ${l.gateLabel ?? 'Main Gate'}`
        : `${formatTime12h(l.recordedAt)} • ${l.gateLabel ?? 'Main Gate'}`,
      duration: l.durationLabel ?? (l.eventType === 'CHECK_IN' ? 'Logged In' : 'Completed'),
      isAbsentMessage: l.statusLabel === 'ABSENT',
    }));

    // Provide selectable month options (current + previous 2 months)
    const monthOptions = [0, 1, 2].map((offset) => {
      const dt = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      return {
        value: `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`,
        label: dt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      };
    });

    res.json({
      success: true,
      month: `${year}-${String(monthIdx + 1).padStart(2, '0')}`,
      monthLabel,
      monthLongUpper,
      leadingBlanks,
      monthOptions,
      summary: {
        ratePct,
        presentDays,
        absentDays,
        lateDays,
      },
      calendarDays,
      sessions,
    });
  } catch (err) {
    next(err);
  }
});

// ============================================================
// 3. FEES & PAYMENTS (Atomic payment with idempotency)
// ============================================================

studentModulesRouter.get('/fees', async (req, res, next) => {
  try {
    const dbUser = await getCallerStudent(req.user!.id);
    if (!dbUser) throw new AppError(404, 'USER_NOT_FOUND', 'User record not found');

    const sp = dbUser.studentProfile;
    const invoices = sp
      ? await prisma.invoice.findMany({
          where: { studentId: sp.id },
          include: {
            payments: {
              orderBy: { paidAt: 'desc' },
            },
          },
          orderBy: { dueDate: 'asc' },
        })
      : [];

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const unpaidInvoices = invoices.filter((i) => i.status !== 'PAID');
    const outstandingAmount = unpaidInvoices.reduce(
      (sum, inv) => sum + Math.max(0, inv.totalAmount - inv.paidAmount),
      0,
    );

    const allPayments = invoices
      .flatMap((inv) =>
        inv.payments.map((p) => ({
          id: p.id,
          invoiceId: inv.id,
          invoiceNumber: inv.invoiceNumber,
          iconType: p.method === 'CASH' ? ('cash' as const) : ('bank' as const),
          title: `Invoice ${inv.invoiceNumber}`,
          date: formatShortDate(p.paidAt),
          paidAtIso: p.paidAt.toISOString(),
          methodLabel: p.method,
          amount: p.amount,
          statusLabel: 'Paid' as const,
          receiptRef: `#${p.receiptNumber}`,
        })),
      )
      .sort((a, b) => b.paidAtIso.localeCompare(a.paidAtIso));

    const paidThisMonth = allPayments
      .filter((p) => new Date(p.paidAtIso) >= monthStart)
      .reduce((sum, p) => sum + p.amount, 0);

    const nextDue = unpaidInvoices[0] ?? null;

    res.json({
      success: true,
      summary: {
        outstandingAmount,
        paidThisMonth,
        nextInvoiceId: nextDue?.id ?? null,
        nextInvoiceNumber: nextDue?.invoiceNumber ?? null,
        nextDueDate: nextDue ? formatShortDate(nextDue.dueDate) : null,
        seatLabel: sp?.seat
          ? `${sp.seat.hallName} • ${sp.seat.code}${sp.seat.isAcZone ? ' • AC' : ''}`
          : 'No seat assigned',
        branchName: dbUser.branch.name,
      },
      invoices: invoices.map((inv) => ({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        totalAmount: inv.totalAmount,
        paidAmount: inv.paidAmount,
        balanceAmount: Math.max(0, inv.totalAmount - inv.paidAmount),
        status: inv.status,
        dueDate: formatShortDate(inv.dueDate),
      })),
      payments: allPayments,
    });
  } catch (err) {
    next(err);
  }
});

studentModulesRouter.post(
  '/fees/pay',
  validateBody(payFeesSchema),
  async (req, res, next) => {
    try {
      const body = req.body as z.infer<typeof payFeesSchema>;
      const dbUser = await getCallerStudent(req.user!.id);
      if (!dbUser?.studentProfile) {
        throw new AppError(400, 'STUDENT_PROFILE_REQUIRED', 'No student profile linked to this account');
      }

      const sp = dbUser.studentProfile;
      const idemKey =
        body.idempotencyKey ?? `stu-pay-${sp.id}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

      const result = await prisma.$transaction(async (tx) => {
        const existingPay = await tx.payment.findUnique({ where: { idempotencyKey: idemKey } });
        if (existingPay) {
          return { payment: existingPay, invoiceNumber: 'DUPLICATE_REPLAY' };
        }

        const invoice = body.invoiceId
          ? await tx.invoice.findFirst({
              where: { id: body.invoiceId, studentId: sp.id, status: { not: 'PAID' } },
            })
          : await tx.invoice.findFirst({
              where: { studentId: sp.id, status: { not: 'PAID' } },
              orderBy: { dueDate: 'asc' },
            });

        if (!invoice) {
          throw new AppError(404, 'NO_PENDING_INVOICE', 'No pending invoice found to settle');
        }

        const remaining = Math.max(0, invoice.totalAmount - invoice.paidAmount);
        if (remaining <= 0) {
          throw new AppError(400, 'INVOICE_ALREADY_PAID', 'This invoice is already fully settled');
        }

        const payAmount = body.amount ? Math.min(body.amount, remaining) : remaining;
        const receiptNumber = `RCP-${Math.floor(10000 + Math.random() * 90000)}-${Date.now()
          .toString()
          .slice(-3)}`;

        const payment = await tx.payment.create({
          data: {
            receiptNumber,
            invoiceId: invoice.id,
            amount: payAmount,
            method: body.method as PaymentMethod,
            idempotencyKey: idemKey,
            collectedById: dbUser.id,
          },
        });

        const newPaid = invoice.paidAmount + payAmount;
        const newStatus = newPaid >= invoice.totalAmount ? 'PAID' : 'PARTIAL';

        await tx.invoice.update({
          where: { id: invoice.id },
          data: { paidAmount: newPaid, status: newStatus },
        });

        await tx.notification.create({
          data: {
            studentId: sp.id,
            category: 'fee',
            title: `Payment Received • ₹${payAmount.toLocaleString('en-IN')}`,
            message: `Invoice ${invoice.invoiceNumber} updated (${newStatus}). Receipt #${receiptNumber}.`,
          },
        });

        await tx.staffAlert.create({
          data: {
            branchId: dbUser.branchId,
            category: 'fee-followup',
            priority: 'info',
            title: `Student Online Payment: ${dbUser.fullName}`,
            contextChip: `${sp.studentCode} • ${body.method}`,
            message: `Settled ₹${payAmount.toLocaleString('en-IN')} against ${invoice.invoiceNumber} (${receiptNumber}).`,
            primaryActionLabel: 'View Fees',
            targetNav: 'fees',
          },
        });

        return { payment, invoiceNumber: invoice.invoiceNumber };
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: req.user!.branchId,
        action: 'STUDENT_FEE_PAID',
        entityType: 'Payment',
        entityId: result.payment.id,
        req,
        metadata: {
          amount: result.payment.amount,
          method: result.payment.method,
          invoiceNumber: result.invoiceNumber,
        },
      });

      res.status(201).json({
        success: true,
        payment: {
          id: result.payment.id,
          receiptRef: `#${result.payment.receiptNumber}`,
          amount: result.payment.amount,
          methodLabel: result.payment.method,
          date: formatShortDate(result.payment.paidAt),
          invoiceNumber: result.invoiceNumber,
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

// ============================================================
// 4. MEMBERSHIP & ALLOCATION (+ Vacant Seats for Requests)
// ============================================================

studentModulesRouter.get('/membership', async (req, res, next) => {
  try {
    const dbUser = await getCallerStudent(req.user!.id);
    if (!dbUser) throw new AppError(404, 'USER_NOT_FOUND', 'User record not found');

    const sp = dbUser.studentProfile;
    const admissions = sp
      ? await prisma.admission.findMany({
          where: { studentId: sp.id },
          include: {
            plan: true,
            shift: true,
          },
          orderBy: { startDate: 'desc' },
        })
      : [];

    const vacantSeats = await prisma.seat.findMany({
      where: { branchId: dbUser.branchId, status: 'AVAILABLE' },
      orderBy: [{ hallName: 'asc' }, { code: 'asc' }],
      take: 24,
      select: { id: true, code: true, hallName: true, isAcZone: true, hasPower: true },
    });

    const current = admissions.find((a) => a.isCurrent) ?? admissions[0] ?? null;

    let daysLeft = 0;
    let totalDays = 0;
    let elapsedDays = 0;
    let progressPct = 0;

    if (current) {
      totalDays = Math.max(
        1,
        Math.ceil((current.endDate.getTime() - current.startDate.getTime()) / 86400000),
      );
      daysLeft = Math.max(0, Math.ceil((current.endDate.getTime() - Date.now()) / 86400000));
      elapsedDays = Math.max(0, Math.min(totalDays, totalDays - daysLeft));
      progressPct = Math.min(100, Math.round((elapsedDays / totalDays) * 100));
    }

    res.json({
      success: true,
      branch: {
        name: dbUser.branch.name,
        code: dbUser.branch.code,
        openingHours: dbUser.branch.openingHours,
      },
      current: current
        ? {
            id: current.id,
            planName: current.plan.name,
            categoryLabel: current.plan.categoryLabel,
            priceInr: current.plan.priceInr,
            amenities: current.plan.amenities,
            startDate: formatShortDate(current.startDate),
            endDate: formatShortDate(current.endDate),
            autoRenew: current.autoRenew,
            statusLabel: daysLeft > 0 ? 'ACTIVE' : 'EXPIRED',
            daysLeft,
            elapsedDays,
            totalDays,
            progressPct,
            shiftName: current.shift.name,
            shiftTiming: `${current.shift.startTime} – ${current.shift.endTime}`,
          }
        : null,
      allocation: {
        seatCode: sp?.seat?.code ?? 'Unassigned',
        hallName: sp?.seat?.hallName ?? 'Pending desk allocation',
        seatType: sp?.seat ? (sp.seat.isAcZone ? 'AC Dedicated' : 'Standard Desk') : '—',
        powerAvailable: sp?.seat?.hasPower ?? false,
        lockerCode: sp?.locker?.code ?? 'None',
        lockerTier: sp?.locker?.tier ?? null,
        studentCode: sp?.studentCode ?? 'N/A',
        studentStatus: sp?.status ?? 'ENQUIRY',
      },
      history: admissions.map((a) => ({
        id: a.id,
        planName: a.plan.name,
        periodLabel: `${formatShortDate(a.startDate)} – ${formatShortDate(a.endDate)}`,
        shiftLabel: a.shift.name,
        amountInr: a.plan.priceInr,
        statusLabel: a.isCurrent && a.endDate > new Date() ? 'Active' : 'Completed',
      })),
      vacantSeats: vacantSeats.map((s) => ({
        id: s.id,
        code: s.code,
        hallName: s.hallName,
        label: `${s.code} (${s.hallName}${s.hasPower ? ', Power' : ''})`,
        isAcZone: s.isAcZone,
        hasPower: s.hasPower,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// ============================================================
// 5. STUDENT REQUESTS (List, Create, Cancel own request)
// ============================================================

studentModulesRouter.get('/requests', async (req, res, next) => {
  try {
    const dbUser = await getCallerStudent(req.user!.id);
    if (!dbUser) throw new AppError(404, 'USER_NOT_FOUND', 'User record not found');

    const sp = dbUser.studentProfile;
    const requests = sp
      ? await prisma.studentRequest.findMany({
          where: { studentId: sp.id },
          orderBy: { createdAt: 'desc' },
          take: 40,
        })
      : [];

    res.json({
      success: true,
      currentSeat: sp?.seat ? `${sp.seat.code} (${sp.seat.hallName})` : 'Not assigned yet',
      requests: requests.map((r) => ({
        id: r.id,
        requestCode: r.requestCode,
        type: r.type,
        typeLabel: mapRequestTypeLabel(r.type),
        status:
          r.status === 'PENDING'
            ? ('Pending' as const)
            : r.status === 'APPROVED'
              ? ('Approved' as const)
              : r.status === 'REJECTED'
                ? ('Rejected' as const)
                : ('Cancelled' as const),
        currentSeat: r.currentSeat ?? 'Current Desk',
        targetSeat: r.targetSeat ?? 'To be assigned',
        reason: r.reason,
        reviewComment: r.reviewComment ?? null,
        submittedAt: `${formatShortDate(r.createdAt)} • ${formatTime12h(r.createdAt)}`,
        updatedAt: formatRelativeTime(r.updatedAt),
      })),
    });
  } catch (err) {
    next(err);
  }
});

studentModulesRouter.post(
  '/requests',
  validateBody(createRequestSchema),
  async (req, res, next) => {
    try {
      const body = req.body as z.infer<typeof createRequestSchema>;
      const dbUser = await getCallerStudent(req.user!.id);
      if (!dbUser?.studentProfile) {
        throw new AppError(400, 'STUDENT_PROFILE_REQUIRED', 'No student profile linked to this account');
      }

      const sp = dbUser.studentProfile;
      const year = new Date().getFullYear();
      const requestCode = `REQ-${year}-${Math.floor(1000 + Math.random() * 9000)}`;
      const currentSeatLabel = sp.seat
        ? `Desk ${sp.seat.code} (${sp.seat.hallName})`
        : 'Unassigned';

      const created = await prisma.$transaction(async (tx) => {
        const sr = await tx.studentRequest.create({
          data: {
            requestCode,
            branchId: dbUser.branchId,
            studentId: sp.id,
            type: body.type as RequestType,
            status: 'PENDING',
            currentSeat: currentSeatLabel,
            targetSeat: body.targetSeat?.trim() || null,
            reason: body.reason,
          },
        });

        await tx.staffAlert.create({
          data: {
            branchId: dbUser.branchId,
            category: 'seat-request',
            priority: 'urgent',
            title: `${mapRequestTypeLabel(sr.type)}: ${dbUser.fullName}`,
            contextChip: `${sp.studentCode} • ${requestCode}`,
            message: body.reason,
            primaryActionLabel: 'Review Request',
            targetNav: 'requests',
          },
        });

        await tx.notification.create({
          data: {
            studentId: sp.id,
            category: 'seat',
            title: `Request Submitted • ${requestCode}`,
            message: `Your ${mapRequestTypeLabel(sr.type)} request has been queued for front desk review.`,
          },
        });

        return sr;
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: req.user!.branchId,
        action: 'STUDENT_REQUEST_CREATED',
        entityType: 'StudentRequest',
        entityId: created.id,
        req,
        metadata: { requestCode: created.requestCode, type: created.type },
      });

      res.status(201).json({
        success: true,
        request: {
          id: created.id,
          requestCode: created.requestCode,
          type: created.type,
          typeLabel: mapRequestTypeLabel(created.type),
          status: 'Pending',
          currentSeat: created.currentSeat ?? currentSeatLabel,
          targetSeat: created.targetSeat ?? 'To be assigned',
          reason: created.reason,
          reviewComment: null,
          submittedAt: `${formatShortDate(created.createdAt)} • ${formatTime12h(created.createdAt)}`,
          updatedAt: 'Just now',
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

studentModulesRouter.post(
  '/requests/:id/cancel',
  validateParams(idParamSchema),
  async (req, res, next) => {
    try {
      const dbUser = await getCallerStudent(req.user!.id);
      if (!dbUser?.studentProfile) {
        throw new AppError(404, 'STUDENT_PROFILE_NOT_FOUND', 'No student profile linked');
      }

      const existing = await prisma.studentRequest.findFirst({
        where: { id: req.params.id, studentId: dbUser.studentProfile.id },
      });
      if (!existing) {
        throw new AppError(404, 'REQUEST_NOT_FOUND', 'Request not found');
      }
      if (existing.status !== 'PENDING') {
        throw new AppError(
          400,
          'REQUEST_NOT_CANCELLABLE',
          `Only pending requests can be cancelled (current status: ${existing.status})`,
        );
      }

      const updated = await prisma.studentRequest.update({
        where: { id: existing.id },
        data: { status: 'CANCELLED' },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: req.user!.branchId,
        action: 'STUDENT_REQUEST_CANCELLED',
        entityType: 'StudentRequest',
        entityId: updated.id,
        req,
        metadata: { requestCode: updated.requestCode },
      });

      res.json({ success: true, status: 'Cancelled', requestCode: updated.requestCode });
    } catch (err) {
      next(err);
    }
  },
);

// ============================================================
// 6. FACILITY TICKETS (List, Detail, Create, Reply)
// ============================================================

studentModulesRouter.get('/facilities', async (req, res, next) => {
  try {
    const dbUser = await getCallerStudent(req.user!.id);
    if (!dbUser) throw new AppError(404, 'USER_NOT_FOUND', 'User record not found');

    const sp = dbUser.studentProfile;
    const tickets = sp
      ? await prisma.facilityTicket.findMany({
          where: { studentId: sp.id },
          include: {
            replies: {
              orderBy: { createdAt: 'desc' },
              take: 1,
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 40,
        })
      : [];

    const openCount = tickets.filter((t) => t.status !== 'RESOLVED').length;
    const resolvedCount = tickets.filter((t) => t.status === 'RESOLVED').length;

    res.json({
      success: true,
      currentZone: sp?.seat
        ? `${dbUser.branch.name} • ${sp.seat.hallName}`
        : dbUser.branch.name,
      defaultSeat: sp?.seat ? `Seat ${sp.seat.code}` : 'Common Area',
      defaultHall: sp?.seat?.hallName ?? dbUser.branch.name,
      counts: {
        all: tickets.length,
        pending: tickets.filter((t) => t.status === 'PENDING').length,
        inProgress: tickets.filter((t) => t.status === 'IN_PROGRESS').length,
        resolved: resolvedCount,
        open: openCount,
      },
      tickets: tickets.map((t) => ({
        id: t.id,
        ticketCode: `#${t.ticketCode}`,
        status:
          t.status === 'IN_PROGRESS'
            ? ('In Progress' as const)
            : t.status === 'RESOLVED'
              ? ('Resolved' as const)
              : ('Pending' as const),
        category: t.category,
        categoryLabel: mapTicketCategoryLabel(t.category),
        priority: mapPriorityLabel(t.priority),
        title: t.title,
        location: t.location,
        description: t.description,
        reportedAt: formatRelativeTime(t.createdAt),
        icon: t.category.toLowerCase() as
          | 'ac'
          | 'electrical'
          | 'wifi'
          | 'cleaning'
          | 'furniture'
          | 'other',
        technicianNote:
          t.replies[0]?.message ?? 'Ticket logged and awaiting technician assignment.',
      })),
    });
  } catch (err) {
    next(err);
  }
});

studentModulesRouter.get(
  '/facilities/:id',
  validateParams(idParamSchema),
  async (req, res, next) => {
    try {
      const dbUser = await getCallerStudent(req.user!.id);
      if (!dbUser?.studentProfile) {
        throw new AppError(404, 'STUDENT_PROFILE_NOT_FOUND', 'No student profile linked');
      }

      const ticket = await prisma.facilityTicket.findFirst({
        where: { id: req.params.id, studentId: dbUser.studentProfile.id },
        include: {
          replies: {
            orderBy: { createdAt: 'asc' },
          },
        },
      });
      if (!ticket) {
        throw new AppError(404, 'TICKET_NOT_FOUND', 'Facility ticket not found');
      }

      res.json({
        success: true,
        ticket: {
          id: ticket.id,
          ticketCode: `#${ticket.ticketCode}`,
          category: ticket.category,
          categoryLabel: mapTicketCategoryLabel(ticket.category),
          priority: mapPriorityLabel(ticket.priority),
          status:
            ticket.status === 'IN_PROGRESS'
              ? ('In Progress' as const)
              : ticket.status === 'RESOLVED'
                ? ('Resolved' as const)
                : ('Pending' as const),
          title: ticket.title,
          location: ticket.location,
          description: ticket.description,
          submittedAt: `${formatShortDate(ticket.createdAt)} • ${formatTime12h(ticket.createdAt)}`,
          updatedAt: formatRelativeTime(ticket.updatedAt),
          messages: ticket.replies.map((r) => ({
            id: r.id,
            initials: getInitials(r.senderName),
            senderName: r.senderName,
            roleBadge: r.senderRole === 'STUDENT' ? 'STUDENT' : 'STAFF',
            timeText: `${formatTime12h(r.createdAt)} • ${formatShortDate(r.createdAt)}`,
            message: r.message,
            isStudentReply: r.senderRole === 'STUDENT',
          })),
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

studentModulesRouter.post(
  '/facilities',
  validateBody(createTicketSchema),
  async (req, res, next) => {
    try {
      const body = req.body as z.infer<typeof createTicketSchema>;
      const dbUser = await getCallerStudent(req.user!.id);
      if (!dbUser?.studentProfile) {
        throw new AppError(400, 'STUDENT_PROFILE_REQUIRED', 'No student profile linked to this account');
      }

      const sp = dbUser.studentProfile;
      const ticketCode = `${Math.floor(1000 + Math.random() * 9000)}`;

      const created = await prisma.$transaction(async (tx) => {
        const ticket = await tx.facilityTicket.create({
          data: {
            ticketCode,
            branchId: dbUser.branchId,
            studentId: sp.id,
            category: body.category as TicketCategory,
            priority: body.priority as TicketPriority,
            status: 'PENDING',
            title: body.title,
            location: body.location,
            description: body.description,
          },
        });

        await tx.ticketReply.create({
          data: {
            ticketId: ticket.id,
            senderName: 'Abhyasika Desk Bot',
            senderRole: 'STAFF',
            message: `Ticket #${ticketCode} received and dispatched to Floor Maintenance Team (${body.priority} priority).`,
            isOfficial: true,
          },
        });

        await tx.staffAlert.create({
          data: {
            branchId: dbUser.branchId,
            category: 'maintenance',
            priority: body.priority === 'HIGH' ? 'urgent' : 'reminder',
            title: `Facility Issue #${ticketCode}: ${body.title}`,
            contextChip: `${body.category} • ${body.location}`,
            message: body.description,
            primaryActionLabel: 'Open Ticket',
            targetNav: 'facilities',
          },
        });

        await tx.notification.create({
          data: {
            studentId: sp.id,
            category: 'facility',
            title: `Facility Ticket #${ticketCode} Logged`,
            message: `${body.title} at ${body.location} is pending technician review.`,
          },
        });

        return ticket;
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: req.user!.branchId,
        action: 'FACILITY_TICKET_CREATED',
        entityType: 'FacilityTicket',
        entityId: created.id,
        req,
        metadata: { ticketCode: created.ticketCode, category: created.category },
      });

      res.status(201).json({
        success: true,
        ticket: {
          id: created.id,
          ticketCode: `#${created.ticketCode}`,
          title: created.title,
          location: created.location,
          priority: mapPriorityLabel(created.priority),
          category: mapTicketCategoryLabel(created.category),
          status: 'Pending',
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

studentModulesRouter.post(
  '/facilities/:id/replies',
  validateParams(idParamSchema),
  validateBody(createReplySchema),
  async (req, res, next) => {
    try {
      const body = req.body as z.infer<typeof createReplySchema>;
      const dbUser = await getCallerStudent(req.user!.id);
      if (!dbUser?.studentProfile) {
        throw new AppError(404, 'STUDENT_PROFILE_NOT_FOUND', 'No student profile linked');
      }

      const ticket = await prisma.facilityTicket.findFirst({
        where: { id: req.params.id, studentId: dbUser.studentProfile.id },
      });
      if (!ticket) {
        throw new AppError(404, 'TICKET_NOT_FOUND', 'Facility ticket not found');
      }

      const reply = await prisma.ticketReply.create({
        data: {
          ticketId: ticket.id,
          senderName: dbUser.fullName,
          senderRole: dbUser.role,
          message: body.message,
          isOfficial: false,
        },
      });

      res.status(201).json({
        success: true,
        message: {
          id: reply.id,
          initials: getInitials(reply.senderName),
          senderName: reply.senderName,
          roleBadge: reply.senderRole === 'STUDENT' ? 'STUDENT' : 'STAFF',
          timeText: `${formatTime12h(reply.createdAt)} • ${formatShortDate(reply.createdAt)}`,
          message: reply.message,
          isStudentReply: reply.senderRole === 'STUDENT',
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

// ============================================================
// 7. SIGNED ROTATING STUDENT QR ATTENDANCE PASS
// ============================================================

studentModulesRouter.get('/pass-qr', async (req, res, next) => {
  try {
    const dbUser = await getCallerStudent(req.user!.id);
    if (!dbUser?.studentProfile) {
      throw new AppError(400, 'STUDENT_PROFILE_REQUIRED', 'No student profile linked to this account');
    }
    const sp = dbUser.studentProfile;
    if (sp.status === 'PAUSED' || sp.status === 'VACATED') {
      throw new AppError(
        403,
        'PASS_INACTIVE',
        `Your QR attendance pass is unavailable while status is ${sp.status.toLowerCase()}`,
      );
    }

    const signed = signStudentQrPass({
      studentCode: sp.studentCode,
      branchId: dbUser.branchId,
      ttlSeconds: 300,
    });

    const dataUrl = await QRCode.toDataURL(signed.token, {
      width: 280,
      margin: 2,
      color: { dark: '#101828', light: '#FFFFFF' },
      errorCorrectionLevel: 'M',
    });

    res.json({
      success: true,
      qr: {
        token: signed.token,
        dataUrl,
        expiresAtIso: signed.expiresAtIso,
        ttlSeconds: signed.ttlSeconds,
        studentCode: sp.studentCode,
        studentName: dbUser.fullName,
        branchName: dbUser.branch.name,
        status: sp.status,
      },
    });
  } catch (err) {
    next(err);
  }
});
