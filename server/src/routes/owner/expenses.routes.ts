import type { ExpenseCategory, PaymentMethod } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { validateBody, validateParams } from '../../middleware/validate.js';
import { writeAuditLog } from '../../services/audit.service.js';

export const ownerExpensesRouter = Router();

ownerExpensesRouter.use(requireAuth, requireRole('OWNER'));

const idParamSchema = z.object({ id: z.string().uuid('Invalid expense ID') });

const createExpenseSchema = z.object({
  title: z.string().trim().min(2).max(120),
  vendorName: z.string().trim().min(2).max(100),
  category: z.enum(['utilities', 'rent', 'payroll', 'maintenance', 'supplies']),
  branchName: z.string().trim().optional(),
  amountInr: z.coerce.number().int().min(1).max(5000000),
  paymentMode: z.enum(['UPI', 'NEFT', 'Cash', 'Auto-Debit']).default('UPI'),
  status: z.enum(['paid', 'due']).default('paid'),
});

const CATEGORY_TO_ENUM: Record<
  z.infer<typeof createExpenseSchema>['category'],
  ExpenseCategory
> = {
  utilities: 'UTILITIES',
  rent: 'RENT',
  payroll: 'PAYROLL',
  maintenance: 'MAINTENANCE',
  supplies: 'SUPPLIES',
};

const ENUM_TO_CATEGORY: Record<
  ExpenseCategory,
  { id: z.infer<typeof createExpenseSchema>['category']; label: string }
> = {
  UTILITIES: { id: 'utilities', label: 'Electricity & AC' },
  RENT: { id: 'rent', label: 'Rent & Lease' },
  PAYROLL: { id: 'payroll', label: 'Staff Payroll' },
  MAINTENANCE: { id: 'maintenance', label: 'Maintenance' },
  SUPPLIES: { id: 'supplies', label: 'Pantry & Supplies' },
};

const MODE_TO_ENUM: Record<
  z.infer<typeof createExpenseSchema>['paymentMode'],
  PaymentMethod
> = {
  UPI: 'UPI',
  NEFT: 'NEFT',
  Cash: 'CASH',
  'Auto-Debit': 'AUTO_DEBIT',
};

const ENUM_TO_MODE: Record<
  PaymentMethod,
  z.infer<typeof createExpenseSchema>['paymentMode']
> = {
  UPI: 'UPI',
  NEFT: 'NEFT',
  CASH: 'Cash',
  CARD: 'UPI',
  AUTO_DEBIT: 'Auto-Debit',
};

function formatExpenseDto(exp: {
  id: string;
  voucherCode: string;
  title: string;
  vendorName: string;
  category: ExpenseCategory;
  amountInr: number;
  paymentMode: PaymentMethod;
  status: 'PAID' | 'DUE';
  incurredAt: Date;
  branch: { name: string };
}) {
  const cat = ENUM_TO_CATEGORY[exp.category];
  return {
    id: exp.id,
    voucherCode: exp.voucherCode,
    title: exp.title,
    vendorName: exp.vendorName,
    category: cat.id,
    categoryLabel: cat.label,
    branchName: exp.branch.name,
    amountInr: exp.amountInr,
    dateText: exp.incurredAt.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    paymentMode: ENUM_TO_MODE[exp.paymentMode],
    status: exp.status === 'PAID' ? ('paid' as const) : ('due' as const),
  };
}

/**
 * GET /api/owner/expenses
 */
ownerExpensesRouter.get('/', async (_req, res, next) => {
  try {
    const [rows, branches] = await Promise.all([
      prisma.expense.findMany({
        orderBy: { incurredAt: 'desc' },
        include: { branch: { select: { name: true } } },
      }),
      prisma.branch.findMany({
        orderBy: [{ isPrimaryHq: 'desc' }, { createdAt: 'asc' }],
        select: { id: true, name: true },
      }),
    ]);

    res.status(200).json({
      success: true,
      expenses: rows.map(formatExpenseDto),
      branches: ['All Branches', ...branches.map((b) => b.name)],
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/owner/expenses
 */
ownerExpensesRouter.post(
  '/',
  validateBody(createExpenseSchema),
  async (req, res, next) => {
    try {
      const payload = req.body as z.infer<typeof createExpenseSchema>;

      const targetBranch =
        (payload.branchName && payload.branchName !== 'All Branches'
          ? await prisma.branch.findFirst({ where: { name: payload.branchName } })
          : null) ??
        (await prisma.branch.findFirst({
          orderBy: [{ isPrimaryHq: 'desc' }, { createdAt: 'asc' }],
        }));

      if (!targetBranch) {
        next(new AppError(404, 'BRANCH_NOT_FOUND', 'Branch not found'));
        return;
      }

      const count = await prisma.expense.count();
      const voucherCode = `EXP-${1043 + count + 1}`;

      const created = await prisma.expense.create({
        data: {
          voucherCode,
          branchId: targetBranch.id,
          title: payload.title,
          vendorName: payload.vendorName,
          category: CATEGORY_TO_ENUM[payload.category],
          amountInr: payload.amountInr,
          paymentMode: MODE_TO_ENUM[payload.paymentMode],
          status: payload.status === 'paid' ? 'PAID' : 'DUE',
          loggedById: req.user!.id,
        },
        include: { branch: { select: { name: true } } },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: targetBranch.id,
        action: 'EXPENSE_LOGGED',
        entityType: 'Expense',
        entityId: created.id,
        req,
        metadata: { voucherCode: created.voucherCode, amountInr: created.amountInr },
      });

      res.status(201).json({
        success: true,
        expense: formatExpenseDto(created),
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * PATCH /api/owner/expenses/:id/pay
 */
ownerExpensesRouter.patch(
  '/:id/pay',
  validateParams(idParamSchema),
  async (req, res, next) => {
    try {
      const { id } = req.params as { id: string };
      const existing = await prisma.expense.findUnique({ where: { id } });
      if (!existing) {
        next(new AppError(404, 'EXPENSE_NOT_FOUND', 'Expense voucher not found'));
        return;
      }

      const updated = await prisma.expense.update({
        where: { id },
        data: { status: 'PAID' },
        include: { branch: { select: { name: true } } },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: updated.branchId,
        action: 'EXPENSE_SETTLED',
        entityType: 'Expense',
        entityId: updated.id,
        req,
      });

      res.status(200).json({
        success: true,
        expense: formatExpenseDto(updated),
      });
    } catch (err) {
      next(err);
    }
  },
);
