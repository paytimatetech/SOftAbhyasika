import { type BranchStatus } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { validateBody, validateParams } from '../../middleware/validate.js';
import { writeAuditLog } from '../../services/audit.service.js';

export const ownerBranchesRouter = Router();

ownerBranchesRouter.use(requireAuth, requireRole('OWNER'));

const branchIdParamSchema = z.object({
  id: z.string().uuid('Invalid branch ID'),
});

const createBranchSchema = z.object({
  name: z.string().trim().min(2).max(100),
  address: z.string().trim().min(5).max(200),
  phone: z.string().trim().min(7).max(24),
  supportEmail: z.string().trim().email().optional(),
  managerName: z.string().trim().min(2).max(80).default('Branch Coordinator'),
  openingHours: z.string().trim().min(3).max(60).default('06:00 AM – 11:00 PM'),
  seatCapacity: z.coerce.number().int().min(10).max(2000).default(120),
  lockerCapacity: z.coerce.number().int().min(0).max(500).default(20),
  status: z.enum(['active', 'maintenance', 'expanding']).default('active'),
});

const updateBranchSchema = createBranchSchema.partial();

function mapStatusToEnum(status: 'active' | 'maintenance' | 'expanding'): BranchStatus {
  if (status === 'maintenance') return 'MAINTENANCE';
  if (status === 'expanding') return 'EXPANDING';
  return 'ACTIVE';
}

function mapEnumToStatus(status: BranchStatus): 'active' | 'maintenance' | 'expanding' {
  if (status === 'MAINTENANCE') return 'maintenance';
  if (status === 'EXPANDING') return 'expanding';
  return 'active';
}

async function formatBranchDto(branchId?: string) {
  const branches = await prisma.branch.findMany({
    where: branchId ? { id: branchId } : undefined,
    orderBy: [{ isPrimaryHq: 'desc' }, { createdAt: 'asc' }],
    include: {
      _count: {
        select: {
          studentProfiles: { where: { status: 'ACTIVE' } },
          seats: { where: { status: 'OCCUPIED' } },
          lockers: true,
        },
      },
      invoices: {
        select: { paidAmount: true },
      },
    },
  });

  return branches.map((b) => {
    const occupied = Math.max(b._count.seats, b._count.studentProfiles);
    const totalIntake = b.invoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
    return {
      id: b.id,
      code: b.code,
      name: b.name,
      address: b.address,
      phone: b.phone,
      supportEmail: b.supportEmail,
      managerName: b.managerName,
      openingHours: b.openingHours,
      totalSeats: b.seatCapacity,
      occupiedSeats: Math.min(b.seatCapacity, occupied),
      lockerCount: Math.max(b.lockerCapacity, b._count.lockers),
      monthlyCollectionInr: totalIntake,
      status: mapEnumToStatus(b.status),
      isPrimaryHq: b.isPrimaryHq,
    };
  });
}

/**
 * GET /api/owner/branches — Strictly returns only the authenticated owner's assigned branch.
 */
ownerBranchesRouter.get('/', async (req, res, next) => {
  try {
    const branches = await formatBranchDto(req.user!.branchId);
    res.status(200).json({ success: true, branches });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/owner/branches
 * Each owner is currently scoped strictly to their own center (branchId).
 */
ownerBranchesRouter.post(
  '/',
  validateBody(createBranchSchema),
  async (_req, _res, next) => {
    next(
      new AppError(
        403,
        'SINGLE_BRANCH_TENANCY',
        'Each owner account is scoped to its own library center. Register a new owner account to create another independent center.',
      ),
    );
  },
);

/**
 * PATCH /api/owner/branches/:id
 */
ownerBranchesRouter.patch(
  '/:id',
  validateParams(branchIdParamSchema),
  validateBody(updateBranchSchema),
  async (req, res, next) => {
    try {
      const { id } = req.params as { id: string };
      const payload = req.body as z.infer<typeof updateBranchSchema>;

      if (id !== req.user!.branchId) {
        next(
          new AppError(
            403,
            'BRANCH_ACCESS_DENIED',
            'Access restricted to your assigned study center',
          ),
        );
        return;
      }

      const existing = await prisma.branch.findUnique({ where: { id } });
      if (!existing) {
        next(new AppError(404, 'BRANCH_NOT_FOUND', 'Study branch not found'));
        return;
      }

      await prisma.branch.update({
        where: { id },
        data: {
          ...(payload.name !== undefined ? { name: payload.name } : {}),
          ...(payload.address !== undefined ? { address: payload.address } : {}),
          ...(payload.phone !== undefined ? { phone: payload.phone } : {}),
          ...(payload.supportEmail !== undefined
            ? { supportEmail: payload.supportEmail }
            : {}),
          ...(payload.managerName !== undefined
            ? { managerName: payload.managerName }
            : {}),
          ...(payload.openingHours !== undefined
            ? { openingHours: payload.openingHours }
            : {}),
          ...(payload.seatCapacity !== undefined
            ? { seatCapacity: payload.seatCapacity }
            : {}),
          ...(payload.lockerCapacity !== undefined
            ? { lockerCapacity: payload.lockerCapacity }
            : {}),
          ...(payload.status !== undefined
            ? { status: mapStatusToEnum(payload.status) }
            : {}),
        },
      });

      const [branchDto] = await formatBranchDto(id);

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: id,
        action: 'BRANCH_UPDATED',
        entityType: 'Branch',
        entityId: id,
        req,
        metadata: { name: branchDto.name, status: branchDto.status },
      });

      res.status(200).json({ success: true, branch: branchDto });
    } catch (err) {
      next(err);
    }
  },
);
