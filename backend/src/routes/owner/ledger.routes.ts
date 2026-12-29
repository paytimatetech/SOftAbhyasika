import { type Prisma } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { validateBody } from '../../middleware/validate.js';
import { writeAuditLog } from '../../services/audit.service.js';

export const ownerLedgerRouter = Router();

ownerLedgerRouter.use(requireAuth, requireRole('OWNER'));

const collectInvoiceSchema = z.object({
  invoiceId: z.string().uuid('Invalid invoice ID'),
  amount: z.coerce.number().int().min(1).max(200000),
  method: z.enum(['UPI', 'Cash']).default('UPI'),
  idempotencyKey: z.string().trim().min(6).max(80).optional(),
});

const directPaymentSchema = z.object({
  studentName: z.string().trim().min(2).max(80),
  deskCode: z.string().trim().min(1).max(20),
  amount: z.coerce.number().int().min(1).max(200000),
  method: z.enum(['UPI', 'Cash']).default('UPI'),
});

/**
 * GET /api/owner/ledger
 * Returns PostgreSQL Invoices, Payments, Summary KPIs & 7-day trend.
 */
ownerLedgerRouter.get('/', async (req, res, next) => {
  try {
    const branchId = req.user!.branchId;
    const [invoices, payments] = await Promise.all([
      prisma.invoice.findMany({
        where: { branchId },
        orderBy: { createdAt: 'desc' },
        include: {
          student: {
            include: {
              user: { select: { fullName: true } },
              seat: { select: { code: true } },
            },
          },
          payments: { orderBy: { paidAt: 'desc' }, take: 1 },
        },
      }),
      prisma.payment.findMany({
        where: { invoice: { branchId } },
        orderBy: { paidAt: 'desc' },
      }),
    ]);

    const collectedTotal = invoices.reduce((s, inv) => s + inv.paidAmount, 0);
    const outstandingTotal = invoices.reduce(
      (s, inv) => s + Math.max(0, inv.totalAmount - inv.paidAmount),
      0,
    );
    const overdueCount = invoices.filter((i) => i.status === 'OVERDUE').length;
    const receiptsCount = payments.length;
    const avgTicket =
      receiptsCount > 0 ? Math.round(collectedTotal / receiptsCount) : 0;

    const records = invoices.map((inv) => {
      const balance = Math.max(0, inv.totalAmount - inv.paidAmount);
      const lastPay = inv.payments[0];
      const status =
        inv.status === 'OVERDUE'
          ? ('overdue' as const)
          : inv.status === 'PAID'
            ? ('paid' as const)
            : ('pending' as const);
      const dueStr = inv.dueDate.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });

      return {
        id: inv.id,
        studentName: inv.student.user.fullName,
        desk: inv.student.seat?.code ?? 'A-12',
        studentId: inv.student.studentCode,
        shift: 'Morning Shift',
        invoiceAmount: balance > 0 ? balance : inv.totalAmount,
        status,
        statusText:
          status === 'paid'
            ? 'Paid'
            : status === 'overdue'
              ? 'Overdue'
              : 'Pending',
        invoiceRef: inv.invoiceNumber,
        termOrDateLabel: status === 'paid' ? 'Paid On' : 'Due Date',
        termOrDateValue:
          status === 'paid' && lastPay
            ? lastPay.paidAt.toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })
            : dueStr,
        secondaryDetailLabel:
          status === 'paid' ? 'Receipt' : 'Monthly Plan',
        secondaryDetailValue:
          status === 'paid' && lastPay
            ? lastPay.receiptNumber
            : `Total ₹${inv.totalAmount.toLocaleString('en-IN')}`,
        ...(lastPay
          ? {
              paymentMethod: lastPay.method === 'CASH' ? ('Cash' as const) : ('UPI' as const),
              paymentReference: lastPay.receiptNumber,
              clearanceStatus: 'Owner Cleared',
              signedBy: 'Owner Ledger',
            }
          : {}),
      };
    });

    // 7-day trend points calculated from real Payment rows
    const now = new Date();
    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const sevenDayTrend = Array.from({ length: 7 }).map((_, idx) => {
      const target = new Date(now);
      target.setDate(now.getDate() - (6 - idx));
      const dayStart = new Date(target);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(target);
      dayEnd.setHours(23, 59, 59, 999);

      const daySum = payments
        .filter((p) => p.paidAt >= dayStart && p.paidAt <= dayEnd)
        .reduce((s, p) => s + p.amount, 0);

      const kVal = Number((daySum / 1000).toFixed(1));
      const isToday = idx === 6;
      return {
        id: `d-${idx}`,
        dayLabel: isToday
          ? 'Today'
          : `${dayLabels[target.getDay()][0]} ${String(target.getDate()).padStart(2, '0')}`,
        valueLabel: daySum > 0 ? `${kVal}k` : '0k',
        valueAmount: Math.max(0.4, kVal),
        isToday,
      };
    });

    res.status(200).json({
      success: true,
      summary: {
        collectedTotal,
        outstandingTotal,
        overdueCount,
        pendingCount: invoices.filter(
          (i) => i.status === 'PENDING' || i.status === 'PARTIAL',
        ).length,
        paidCount: invoices.filter((i) => i.status === 'PAID').length,
        receiptsCount,
        avgTicket,
      },
      records,
      sevenDayTrend,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/owner/ledger/collect
 * Atomically settles an invoice & creates a unique Payment receipt with Idempotency check.
 */
ownerLedgerRouter.post(
  '/collect',
  validateBody(collectInvoiceSchema),
  async (req, res, next) => {
    try {
      const payload = req.body as z.infer<typeof collectInvoiceSchema>;

      if (payload.idempotencyKey) {
        const dup = await prisma.payment.findUnique({
          where: { idempotencyKey: payload.idempotencyKey },
        });
        if (dup) {
          res.status(200).json({
            success: true,
            duplicatePrevented: true,
            receiptNumber: dup.receiptNumber,
          });
          return;
        }
      }

      const invoice = await prisma.invoice.findFirst({
        where: { id: payload.invoiceId, branchId: req.user!.branchId },
        include: { student: { include: { user: { select: { fullName: true } } } } },
      });

      if (!invoice) {
        next(new AppError(404, 'INVOICE_NOT_FOUND', 'Invoice not found'));
        return;
      }

      const result = await prisma.$transaction(
        async (tx: Prisma.TransactionClient) => {
          const nextPaid = Math.min(invoice.totalAmount, invoice.paidAmount + payload.amount);
          const nextStatus =
            nextPaid >= invoice.totalAmount ? 'PAID' : 'PARTIAL';

          const count = await tx.payment.count();
          const receiptNumber = `RCP-2026-${8841 + count + 1}`;

          const payment = await tx.payment.create({
            data: {
              receiptNumber,
              invoiceId: invoice.id,
              amount: payload.amount,
              method: payload.method === 'Cash' ? 'CASH' : 'UPI',
              idempotencyKey: payload.idempotencyKey ?? null,
              collectedById: req.user!.id,
            },
          });

          const updatedInv = await tx.invoice.update({
            where: { id: invoice.id },
            data: {
              paidAmount: nextPaid,
              status: nextStatus,
            },
          });

          return { payment, updatedInv };
        },
      );

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: invoice.branchId,
        action: 'PAYMENT_COLLECTED',
        entityType: 'Payment',
        entityId: result.payment.id,
        req,
        metadata: {
          receiptNumber: result.payment.receiptNumber,
          amount: payload.amount,
          method: payload.method,
        },
      });

      res.status(201).json({
        success: true,
        receiptNumber: result.payment.receiptNumber,
        invoiceStatus: result.updatedInv.status,
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * POST /api/owner/ledger/record-direct
 * Records a direct POS fee payment into PostgreSQL (creating invoice + payment atomically).
 */
ownerLedgerRouter.post(
  '/record-direct',
  validateBody(directPaymentSchema),
  async (req, res, next) => {
    try {
      const payload = req.body as z.infer<typeof directPaymentSchema>;

      const branch = await prisma.branch.findUnique({
        where: { id: req.user!.branchId },
      });
      if (!branch) {
        next(new AppError(404, 'BRANCH_NOT_FOUND', 'No branch configured'));
        return;
      }

      const studentProfile = await prisma.studentProfile.findFirst({
        where: {
          branchId: branch.id,
          user: { fullName: { contains: payload.studentName, mode: 'insensitive' } },
        },
      });

      const fallbackStudent =
        studentProfile ??
        (await prisma.studentProfile.findFirst({ where: { branchId: branch.id } }));
      if (!fallbackStudent) {
        next(new AppError(404, 'STUDENT_NOT_FOUND', 'No student profile found to link receipt'));
        return;
      }

      const created = await prisma.$transaction(
        async (tx: Prisma.TransactionClient) => {
          const invCount = await tx.invoice.count();
          const payCount = await tx.payment.count();
          const invNum = `AMS-INV-${200 + invCount + 1}`;
          const receiptNumber = `RCP-2026-${8841 + payCount + 1}`;

          const inv = await tx.invoice.create({
            data: {
              invoiceNumber: invNum,
              branchId: branch.id,
              studentId: fallbackStudent.id,
              totalAmount: payload.amount,
              paidAmount: payload.amount,
              status: 'PAID',
              dueDate: new Date(),
            },
          });

          const pay = await tx.payment.create({
            data: {
              receiptNumber,
              invoiceId: inv.id,
              amount: payload.amount,
              method: payload.method === 'Cash' ? 'CASH' : 'UPI',
              collectedById: req.user!.id,
            },
          });

          return { inv, pay };
        },
      );

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: 'DIRECT_PAYMENT_RECORDED',
        entityType: 'Payment',
        entityId: created.pay.id,
        req,
        metadata: {
          receiptNumber: created.pay.receiptNumber,
          studentName: payload.studentName,
          amount: payload.amount,
        },
      });

      res.status(201).json({
        success: true,
        receiptNumber: created.pay.receiptNumber,
        invoiceNumber: created.inv.invoiceNumber,
      });
    } catch (err) {
      next(err);
    }
  },
);
