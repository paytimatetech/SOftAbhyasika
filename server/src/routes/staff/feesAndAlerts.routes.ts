import { type InvoiceStatus, type PaymentMethod } from '@prisma/client';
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
  resolveScopedBranch,
} from './staffUtils.js';

export const staffFeesRouter = Router();
export const staffAlertsRouter = Router();

staffFeesRouter.use(requireAuth, requireRole('STAFF', 'OWNER'));
staffAlertsRouter.use(requireAuth, requireRole('STAFF', 'OWNER'));

const idParamSchema = z.object({ id: z.string().uuid('Invalid record ID') });

const collectFeeSchema = z.object({
  invoiceId: z.string().uuid('Invalid invoice ID'),
  amount: z.coerce.number().int().min(10).max(500000),
  method: z.enum(['UPI', 'Cash', 'Card']).default('UPI'),
  idempotencyKey: z.string().trim().max(80).optional(),
});

const createAlertSchema = z.object({
  title: z.string().trim().min(2).max(120),
  contextChip: z.string().trim().min(2).max(100),
  message: z.string().trim().max(300).optional(),
  priority: z.enum(['urgent', 'reminder', 'system']).default('reminder'),
  category: z
    .enum(['fee-followup', 'seat-locker', 'system-shift'])
    .default('fee-followup'),
});

function mapAlertCategory(
  raw: string,
): 'fee-followup' | 'seat-locker' | 'system-shift' {
  if (raw === 'fee-followup') return 'fee-followup';
  if (raw === 'seat-locker' || raw === 'seat-request' || raw === 'locker') {
    return 'seat-locker';
  }
  return 'system-shift';
}

function mapAlertPriority(raw: string): 'urgent' | 'reminder' | 'system' {
  if (raw === 'urgent') return 'urgent';
  if (raw === 'system' || raw === 'info') return 'system';
  return 'reminder';
}

const updateAlertSchema = z.object({
  action: z.enum(['read', 'snooze', 'complete']),
});

function mapInvoiceStatus(status: InvoiceStatus): {
  id: 'partial' | 'overdue' | 'pending' | 'paid';
  label: string;
} {
  if (status === 'PAID') return { id: 'paid', label: 'Paid in Full' };
  if (status === 'OVERDUE') return { id: 'overdue', label: 'Overdue' };
  if (status === 'PARTIAL') return { id: 'partial', label: 'Partially Paid' };
  return { id: 'pending', label: 'Pending' };
}

/**
 * GET /api/staff/fees — Live invoice & dues list + daily collections summary.
 */
staffFeesRouter.get('/', async (req, res, next) => {
  try {
    const requestedBranch =
      typeof req.query.branch === 'string' ? req.query.branch : undefined;
    const branch = await resolveScopedBranch(req, requestedBranch);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [invoices, todayPayments] = await Promise.all([
      prisma.invoice.findMany({
        where: { branchId: branch.id },
        orderBy: [{ status: 'asc' }, { dueDate: 'asc' }],
        include: {
          student: {
            include: {
              user: { select: { fullName: true } },
              seat: { select: { code: true } },
              admissions: {
                where: { isCurrent: true },
                take: 1,
                include: { shift: { select: { name: true } } },
              },
            },
          },
          payments: {
            orderBy: { paidAt: 'desc' },
            take: 1,
          },
        },
      }),
      prisma.payment.findMany({
        where: {
          paidAt: { gte: startOfToday },
          invoice: { branchId: branch.id },
        },
      }),
    ]);

    let outstandingTotal = 0;
    let overdueTotal = 0;
    let overdueCount = 0;
    let partialTotal = 0;
    let partialCount = 0;
    let pendingStudentCount = 0;

    const records = invoices.map((inv) => {
      const balance = Math.max(0, inv.totalAmount - inv.paidAmount);
      const st = mapInvoiceStatus(inv.status);
      if (inv.status !== 'PAID') {
        outstandingTotal += balance;
        pendingStudentCount += 1;
      }
      if (inv.status === 'OVERDUE') {
        overdueTotal += balance;
        overdueCount += 1;
      } else if (inv.status === 'PARTIAL') {
        partialTotal += balance;
        partialCount += 1;
      }

      const latestPay = inv.payments[0];
      return {
        id: inv.id,
        name: inv.student.user.fullName,
        initials: getInitials(inv.student.user.fullName),
        studentId: inv.student.studentCode,
        status: st.id,
        statusLabel: st.label,
        seat: inv.student.seat ? `Desk ${inv.student.seat.code}` : 'Unassigned',
        shift: inv.student.admissions[0]?.shift?.name ?? 'Morning Shift',
        invoiceNumber: inv.invoiceNumber,
        invoiceDate: formatShortDate(inv.createdAt),
        dueDateLabel: inv.status === 'PAID' ? formatShortDate(latestPay?.paidAt ?? inv.updatedAt) : formatShortDate(inv.dueDate),
        dueDateTitle: inv.status === 'PAID' ? 'Payment Date' : 'Due Date',
        receiptNumber: latestPay?.receiptNumber,
        invoiceAmount: inv.totalAmount,
        receivedAmount: inv.paidAmount,
        balanceAmount: balance,
        balanceLabel: inv.status === 'PAID' ? 'BALANCE' : 'BALANCE DUE',
        secondaryAction:
          inv.status === 'OVERDUE'
            ? ('urgent-ping' as const)
            : inv.status === 'PAID'
              ? ('ledger' as const)
              : ('whatsapp' as const),
        hasReceiptIcon: inv.status === 'PAID',
      };
    });

    const todayCollected = todayPayments.reduce((s, p) => s + p.amount, 0);

    res.json({
      branch: branch.name,
      summary: {
        outstandingInr: outstandingTotal,
        pendingStudents: pendingStudentCount,
        overdueInr: overdueTotal,
        overdueCount,
        partialInr: partialTotal,
        partialCount,
        todayInr: todayCollected,
        todayReceiptsCount: todayPayments.length,
      },
      records,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/staff/fees/collect — Atomic invoice fee collection with idempotency support.
 */
staffFeesRouter.post(
  '/collect',
  validateBody(collectFeeSchema),
  async (req, res, next) => {
    try {
      const branch = await resolveScopedBranch(req);
      const { invoiceId, amount, method, idempotencyKey } =
        req.body as z.infer<typeof collectFeeSchema>;

      if (idempotencyKey) {
        const dup = await prisma.payment.findUnique({ where: { idempotencyKey } });
        if (dup) {
          res.json({ deduplicated: true, receiptNumber: dup.receiptNumber, amount: dup.amount });
          return;
        }
      }

      const invoice = await prisma.invoice.findFirst({
        where: { id: invoiceId, branchId: branch.id },
        include: { student: { include: { user: { select: { fullName: true } } } } },
      });
      if (!invoice) {
        throw new AppError(404, 'INVOICE_NOT_FOUND', 'Invoice not found in branch');
      }

      const remaining = Math.max(0, invoice.totalAmount - invoice.paidAmount);
      if (remaining === 0) {
        throw new AppError(409, 'ALREADY_PAID', 'Invoice is already fully settled');
      }

      const applied = Math.min(amount, remaining);
      const nextPaid = invoice.paidAmount + applied;
      const nextStatus: InvoiceStatus = nextPaid >= invoice.totalAmount ? 'PAID' : 'PARTIAL';

      const methodEnum: PaymentMethod =
        method === 'Cash' ? 'CASH' : method === 'Card' ? 'CARD' : 'UPI';

      const payment = await prisma.$transaction(async (tx) => {
        await tx.invoice.update({
          where: { id: invoice.id },
          data: { paidAmount: nextPaid, status: nextStatus },
        });
        const pCount = await tx.payment.count();
        return tx.payment.create({
          data: {
            receiptNumber: `RCP-2026-${9100 + pCount}`,
            invoiceId: invoice.id,
            amount: applied,
            method: methodEnum,
            idempotencyKey: idempotencyKey || undefined,
            collectedById: req.user!.id,
          },
        });
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: 'STAFF_FEE_COLLECTED',
        entityType: 'Payment',
        entityId: payment.id,
        req,
        metadata: {
          invoiceNumber: invoice.invoiceNumber,
          receiptNumber: payment.receiptNumber,
          amount: applied,
          method,
        },
      });

      res.status(201).json({
        receiptNumber: payment.receiptNumber,
        amount: applied,
        invoiceStatus: nextStatus.toLowerCase(),
        studentName: invoice.student.user.fullName,
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * GET /api/staff/alerts — Live staff alerts & follow-up reminders.
 */
staffAlertsRouter.get('/', async (req, res, next) => {
  try {
    const requestedBranch =
      typeof req.query.branch === 'string' ? req.query.branch : undefined;
    const branch = await resolveScopedBranch(req, requestedBranch);

    const rows = await prisma.staffAlert.findMany({
      where: { branchId: branch.id },
      orderBy: [{ isCompleted: 'asc' }, { createdAt: 'desc' }],
    });

    const completedCount = rows.filter((r) => r.isCompleted).length;

    res.json({
      branch: branch.name,
      completedCount,
      items: rows.map((r) => ({
        id: r.id,
        category: mapAlertCategory(r.category),
        priority: mapAlertPriority(r.priority),
        title: r.title,
        contextChip: r.contextChip,
        message: r.message,
        timeAgo: formatTimeAgo(r.createdAt),
        isUnread: r.isUnread,
        isSnoozed: r.isSnoozed,
        isCompleted: r.isCompleted,
        primaryActionLabel: r.primaryActionLabel,
        targetNav: r.targetNav ?? undefined,
      })),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/staff/alerts — Create a new front-desk follow-up reminder.
 */
staffAlertsRouter.post(
  '/',
  validateBody(createAlertSchema),
  async (req, res, next) => {
    try {
      const branch = await resolveScopedBranch(req);
      const body = req.body as z.infer<typeof createAlertSchema>;

      const created = await prisma.staffAlert.create({
        data: {
          branchId: branch.id,
          category: body.category,
          priority: body.priority,
          title: body.title,
          contextChip: body.contextChip,
          message: body.message?.trim() || 'Front-desk shift follow-up reminder logged.',
          isUnread: true,
          primaryActionLabel: 'Follow Up',
        },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: 'STAFF_ALERT_CREATED',
        entityType: 'StaffAlert',
        entityId: created.id,
        req,
        metadata: { title: created.title, context: created.contextChip },
      });

      res.status(201).json({
        id: created.id,
        category: created.category,
        priority: created.priority,
        title: created.title,
        contextChip: created.contextChip,
        message: created.message,
        timeAgo: 'Just now',
        isUnread: created.isUnread,
        isSnoozed: created.isSnoozed,
        isCompleted: created.isCompleted,
        primaryActionLabel: created.primaryActionLabel,
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * POST /api/staff/alerts/read-all — Mark all branch staff alerts as read.
 */
staffAlertsRouter.post('/read-all', async (req, res, next) => {
  try {
    const branch = await resolveScopedBranch(req);
    await prisma.staffAlert.updateMany({
      where: { branchId: branch.id, isUnread: true },
      data: { isUnread: false },
    });
    res.json({ updated: true });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/staff/alerts/:id — Mark read, snooze, or complete a staff alert.
 */
staffAlertsRouter.patch(
  '/:id',
  validateParams(idParamSchema),
  validateBody(updateAlertSchema),
  async (req, res, next) => {
    try {
      const branch = await resolveScopedBranch(req);
      const { id } = req.params as z.infer<typeof idParamSchema>;
      const { action } = req.body as z.infer<typeof updateAlertSchema>;

      const existing = await prisma.staffAlert.findFirst({
        where: { id, branchId: branch.id },
      });
      if (!existing) {
        throw new AppError(404, 'ALERT_NOT_FOUND', 'Staff alert not found');
      }

      const data =
        action === 'complete'
          ? { isUnread: false, isCompleted: true }
          : action === 'snooze'
            ? { isUnread: false, isSnoozed: true }
            : { isUnread: false };

      await prisma.staffAlert.update({
        where: { id: existing.id },
        data,
      });

      res.json({ updated: true });
    } catch (err) {
      next(err);
    }
  },
);
