import crypto from 'node:crypto';
import { type PaymentMethod, type StudentStatus } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { provisionSupabaseAuthUserDetailed } from '../../lib/supabase.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { validateBody, validateParams } from '../../middleware/validate.js';
import { writeAuditLog } from '../../services/audit.service.js';
import { hashSecret } from '../../utils/crypto.js';
import {
  formatShortDate,
  getInitials,
  maskPhoneDisplay,
  resolveScopedBranch,
} from './staffUtils.js';

export const staffStudentsRouter = Router();

staffStudentsRouter.use(requireAuth, requireRole('STAFF', 'OWNER'));

const studentIdParamSchema = z.object({
  id: z.string().uuid('Invalid student profile ID'),
});

const updateStudentSchema = z.object({
  status: z.enum(['Active', 'Paused', 'Enquiry', 'Vacated']).optional(),
  examGoal: z.string().trim().max(120).optional(),
  fullName: z.string().trim().min(2).max(100).optional(),
  guardianPhone: z.string().trim().max(24).optional(),
});

const admissionSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(8).max(24),
  guardianPhone: z.string().trim().max(24).optional(),
  email: z.string().trim().email().optional().or(z.literal('')),
  dateOfBirth: z.string().trim().max(32).optional(),
  gender: z.string().trim().max(24).optional(),
  examGoal: z.string().trim().max(120).optional(),
  planId: z.string().uuid(),
  shiftId: z.string().uuid(),
  seatCode: z.string().trim().min(2).max(12),
  lockerCode: z.string().trim().max(12).optional(),
  billingCycleMonths: z.coerce.number().int().min(1).max(12).default(1),
  netAmount: z.coerce.number().int().min(0).max(500000),
  paymentMode: z.enum(['UPI', 'Cash', 'Pending']),
  paymentRef: z.string().trim().max(80).optional(),
});

function mapStatusToFrontend(status: StudentStatus): 'Active' | 'Paused' | 'Enquiry' | 'Expired' {
  if (status === 'PAUSED') return 'Paused';
  if (status === 'ENQUIRY') return 'Enquiry';
  if (status === 'VACATED') return 'Expired';
  return 'Active';
}

function mapFrontendStatusToEnum(status: 'Active' | 'Paused' | 'Enquiry' | 'Vacated'): StudentStatus {
  if (status === 'Paused') return 'PAUSED';
  if (status === 'Enquiry') return 'ENQUIRY';
  if (status === 'Vacated') return 'VACATED';
  return 'ACTIVE';
}

function parseOptionalDate(raw?: string): Date | undefined {
  if (!raw) return undefined;
  const slashParts = raw.split('/');
  if (slashParts.length === 3) {
    const [d, m, y] = slashParts.map((v) => Number(v));
    if (d && m && y) {
      const dt = new Date(y, m - 1, d);
      if (!Number.isNaN(dt.getTime())) return dt;
    }
  }
  const dt = new Date(raw);
  return Number.isNaN(dt.getTime()) ? undefined : dt;
}

/**
 * GET /api/staff/students — Live student directory for the scoped branch.
 * OWNER users may pass `?branch=ALL` to inspect students across all branches.
 */
staffStudentsRouter.get('/', async (req, res, next) => {
  try {
    const requestedBranch =
      typeof req.query.branch === 'string' ? req.query.branch.trim() : undefined;
    const isOwnerAllBranches =
      req.user?.role === 'OWNER' &&
      (!requestedBranch || requestedBranch.toUpperCase() === 'ALL');

    const branch = await resolveScopedBranch(
      req,
      isOwnerAllBranches ? undefined : requestedBranch,
    );

    const profileWhere = isOwnerAllBranches ? {} : { branchId: branch.id };
    const attendanceWhere = isOwnerAllBranches
      ? {
          statusLabel: { in: ['PRESENT', 'IN_HALL'] },
          recordedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        }
      : {
          branchId: branch.id,
          statusLabel: { in: ['PRESENT', 'IN_HALL'] },
          recordedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        };

    const [profiles, presentToday] = await Promise.all([
      prisma.studentProfile.findMany({
        where: profileWhere,
        orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
        include: {
          branch: { select: { name: true, code: true } },
          user: { select: { fullName: true, phone: true, email: true } },
          seat: { select: { code: true, hallName: true } },
          admissions: {
            where: { isCurrent: true },
            take: 1,
            include: {
              plan: { select: { name: true, categoryLabel: true } },
              shift: { select: { name: true, startTime: true, endTime: true } },
            },
          },
          invoices: {
            orderBy: { createdAt: 'desc' },
            take: 2,
          },
        },
      }),
      prisma.attendanceLog.count({
        where: attendanceWhere,
      }),
    ]);

    const records = profiles.map((p) => {
      const currentAdm = p.admissions[0];
      const latestUnpaid = p.invoices.find((inv) => inv.status !== 'PAID');
      const unpaidBal = latestUnpaid
        ? Math.max(0, latestUnpaid.totalAmount - latestUnpaid.paidAmount)
        : 0;
      const feStatus = mapStatusToFrontend(p.status);
      const isOverdue = latestUnpaid?.status === 'OVERDUE';

      const daysLeft = currentAdm
        ? Math.max(0, Math.ceil((currentAdm.endDate.getTime() - Date.now()) / 86400000))
        : 0;

      return {
        id: p.id,
        name: p.user.fullName,
        initials: getInitials(p.user.fullName),
        studentId: p.studentCode,
        phone: maskPhoneDisplay(p.user.phone),
        status: feStatus,
        branch: p.branch.name,
        shiftTag: currentAdm?.shift?.name ?? 'Morning Shift',
        seatAssignment: p.seat
          ? {
              label: 'Seat Assignment',
              seatValue: `Seat ${p.seat.code}`,
              locationDetail: `${p.seat.hallName} • ${p.branch.name}`,
            }
          : undefined,
        shiftWindow: currentAdm?.shift
          ? {
              shiftName: currentAdm.shift.name,
              hours: `${currentAdm.shift.startTime} – ${currentAdm.shift.endTime}`,
            }
          : undefined,
        membershipPlan: currentAdm?.plan?.name ?? 'Trial Enquiry',
        validity: currentAdm
          ? {
              label: 'Plan Validity',
              primary: formatShortDate(currentAdm.endDate),
              secondary: `${daysLeft} days remaining`,
              isWarning: daysLeft <= 3,
            }
          : undefined,
        fees:
          feStatus === 'Enquiry'
            ? undefined
            : unpaidBal > 0
              ? {
                  label: 'Outstanding Fees',
                  badgeText: `₹${unpaidBal.toLocaleString('en-IN')} ${isOverdue ? 'Overdue' : 'Due'}`,
                  tone: (isOverdue ? 'overdue' : 'pending') as 'overdue' | 'pending',
                }
              : {
                  label: 'Outstanding Fees',
                  badgeText: '₹0 Paid',
                  tone: 'paid' as const,
                },
        interestedPlan: p.examGoal ?? 'Standard Study Plan',
        enquiryNote:
          feStatus === 'Enquiry'
            ? `Prospect interested in ${p.examGoal ?? 'study desk'}.`
            : undefined,
        primaryActionLabel:
          unpaidBal > 0
            ? 'Collect Fee'
            : feStatus === 'Enquiry'
              ? 'Convert to Admission'
              : 'View Profile',
        secondaryActionType:
          feStatus === 'Enquiry'
            ? ('call-icon' as const)
            : ('profile-with-icons' as const),
      };
    });

    res.json({
      branch: isOwnerAllBranches ? 'All Branches' : branch.name,
      branchOptions: branch.branchOptions,
      totalCount: records.length,
      seatedNow: presentToday || records.filter((r) => r.status === 'Active' && r.seatAssignment).length,
      counts: {
        all: records.length,
        active: records.filter((r) => r.status === 'Active').length,
        enquiry: records.filter((r) => r.status === 'Enquiry').length,
        paused: records.filter((r) => r.status === 'Paused').length,
      },
      records,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/staff/students/admission-options — Live plans, shifts, available seats & lockers for Add Student workflow.
 */
staffStudentsRouter.get('/admission-options', async (req, res, next) => {
  try {
    const requestedBranch =
      typeof req.query.branch === 'string' ? req.query.branch : undefined;
    const branch = await resolveScopedBranch(req, requestedBranch);

    const [plans, shifts, seats, lockers, policy] = await Promise.all([
      prisma.membershipPlan.findMany({
        where: { branchId: branch.id, isActive: true },
        orderBy: { priceInr: 'asc' },
      }),
      prisma.shiftSlot.findMany({
        where: { branchId: branch.id, isActive: true, isMaintenanceBreak: false },
        orderBy: { startTime: 'asc' },
      }),
      prisma.seat.findMany({
        where: { branchId: branch.id },
        orderBy: { code: 'asc' },
      }),
      prisma.locker.findMany({
        where: { branchId: branch.id, status: 'AVAILABLE' },
        orderBy: { code: 'asc' },
      }),
      prisma.feePolicy.findUnique({ where: { branchId: branch.id } }),
    ]);

    res.json({
      branch: branch.name,
      registrationFee: policy?.registrationFee ?? 250,
      annualDiscountPct: policy?.annualDiscountPercent ?? 10,
      plans: plans.map((p) => ({
        id: p.id,
        name: p.name,
        categoryLabel: p.categoryLabel,
        monthlyRate: p.priceInr,
        durationDays: p.durationDays,
        amenities: p.amenities,
      })),
      shifts: shifts.map((s) => ({
        id: s.id,
        name: s.name,
        timing: `${s.startTime} – ${s.endTime}`,
        maxCapacity: s.maxCapacity,
      })),
      seats: seats.map((s) => ({
        id: s.id,
        code: s.code,
        hallName: s.hallName,
        status: s.status.toLowerCase(),
        isAcZone: s.isAcZone,
        hasPower: s.hasPower,
      })),
      lockers: lockers.map((l) => ({
        id: l.id,
        code: l.code,
        tier: l.tier,
        monthlyRent: l.monthlyRent,
      })),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/staff/students/check-duplicate?phone=... — Checks if a student with this mobile already exists in branch.
 */
staffStudentsRouter.get('/check-duplicate', async (req, res, next) => {
  try {
    const rawPhone = typeof req.query.phone === 'string' ? req.query.phone : '';
    const digits = rawPhone.replace(/\D/g, '').slice(-10);
    if (digits.length < 10) {
      res.json({ found: false });
      return;
    }

    const branch = await resolveScopedBranch(req);
    const existing = await prisma.studentProfile.findFirst({
      where: {
        branchId: branch.id,
        user: { phone: { endsWith: digits } },
      },
      include: {
        user: { select: { fullName: true, phone: true } },
        seat: { select: { code: true } },
      },
    });

    if (!existing) {
      res.json({ found: false });
      return;
    }

    res.json({
      found: true,
      match: {
        id: existing.id,
        name: existing.user.fullName,
        studentCode: existing.studentCode,
        phone: existing.user.phone,
        seatCode: existing.seat?.code ?? 'Unassigned',
        branchName: branch.name,
        status: existing.status,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/staff/students/admission — Atomic 4-step admission registration.
 */
staffStudentsRouter.post(
  '/admission',
  validateBody(admissionSchema),
  async (req, res, next) => {
    try {
      const payload = req.body as z.infer<typeof admissionSchema>;
      const branch = await resolveScopedBranch(req);

      const normalizedDigits = payload.phone.replace(/\D/g, '').slice(-10);
      if (normalizedDigits.length < 10) {
        throw new AppError(400, 'INVALID_PHONE', 'Valid 10-digit mobile number required');
      }
      const normalizedPhone = `+91${normalizedDigits}`;

      const cleanEmail = payload.email?.trim().toLowerCase() || null;

      const [existingPhone, existingEmail, plan, shift, seat] = await Promise.all([
        prisma.user.findUnique({ where: { phone: normalizedPhone } }),
        cleanEmail ? prisma.user.findUnique({ where: { email: cleanEmail } }) : Promise.resolve(null),
        prisma.membershipPlan.findFirst({ where: { id: payload.planId, branchId: branch.id } }),
        prisma.shiftSlot.findFirst({ where: { id: payload.shiftId, branchId: branch.id } }),
        prisma.seat.findUnique({
          where: { branchId_code: { branchId: branch.id, code: payload.seatCode } },
        }),
      ]);

      if (existingPhone) {
        throw new AppError(409, 'DUPLICATE_PHONE', 'A user with this mobile number already exists');
      }
      if (existingEmail) {
        throw new AppError(409, 'DUPLICATE_EMAIL', 'A user with this email address already exists');
      }
      if (!plan) {
        throw new AppError(404, 'PLAN_NOT_FOUND', 'Selected membership plan not found in branch');
      }
      if (!shift) {
        throw new AppError(404, 'SHIFT_NOT_FOUND', 'Selected shift slot not found in branch');
      }
      if (!seat || seat.status === 'OCCUPIED' || seat.status === 'MAINTENANCE') {
        throw new AppError(409, 'SEAT_UNAVAILABLE', `Seat ${payload.seatCode} is not available for allocation`);
      }

      const defaultStudentPassword = `Ams!${crypto.randomBytes(6).toString('base64url')}9`;
      const tempPasswordHash = await hashSecret(defaultStudentPassword);
      const sbResult = await provisionSupabaseAuthUserDetailed({
        email: cleanEmail,
        phone: normalizedPhone,
        password: defaultStudentPassword,
        fullName: payload.fullName,
        role: 'STUDENT',
      });
      if (sbResult.uid) {
        const dupUid = await prisma.user.findUnique({
          where: { supabaseUid: sbResult.uid },
          select: { id: true },
        });
        if (dupUid) {
          throw new AppError(
            409,
            'DUPLICATE_EMAIL',
            'This email is already linked to another user account',
          );
        }
      }
      const existingCodes = await prisma.studentProfile.findMany({
        select: { studentCode: true },
      });
      const maxStudentNum = existingCodes.reduce((max, row) => {
        const m = /(\d+)$/.exec(row.studentCode);
        const n = m ? Number(m[1]) : 0;
        return n > max ? n : max;
      }, 1100);
      const studentCode = `STU-${maxStudentNum + 1}`;
      const startDate = new Date();
      const endDate = new Date(
        startDate.getTime() + plan.durationDays * payload.billingCycleMonths * 86400000,
      );

      const created = await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            supabaseUid: sbResult.uid ?? undefined,
            fullName: payload.fullName,
            phone: normalizedPhone,
            email: cleanEmail ?? undefined,
            role: 'STUDENT',
            branchId: branch.id,
            passwordHash: tempPasswordHash,
          },
        });

        let assignedLockerId: string | undefined;
        if (payload.lockerCode) {
          const locker = await tx.locker.findUnique({
            where: { branchId_code: { branchId: branch.id, code: payload.lockerCode } },
          });
          if (locker && locker.status === 'AVAILABLE') {
            await tx.locker.update({
              where: { id: locker.id },
              data: { status: 'OCCUPIED', validUntil: formatShortDate(endDate) },
            });
            assignedLockerId = locker.id;
          }
        }

        await tx.seat.update({
          where: { id: seat.id },
          data: { status: 'OCCUPIED' },
        });

        const studentProfile = await tx.studentProfile.create({
          data: {
            userId: user.id,
            branchId: branch.id,
            studentCode,
            guardianPhone: payload.guardianPhone || null,
            dateOfBirth: parseOptionalDate(payload.dateOfBirth),
            gender: payload.gender || null,
            examGoal: payload.examGoal || null,
            seatId: seat.id,
            lockerId: assignedLockerId ?? null,
            status: 'ACTIVE',
          },
        });

        await tx.admission.create({
          data: {
            studentId: studentProfile.id,
            planId: plan.id,
            shiftId: shift.id,
            startDate,
            endDate,
            isCurrent: true,
          },
        });

        const invCount = await tx.invoice.count();
        const invoiceNumber = `AMS-INV-${200 + invCount}`;
        const isPending = payload.paymentMode === 'Pending';

        const invoice = await tx.invoice.create({
          data: {
            invoiceNumber,
            branchId: branch.id,
            studentId: studentProfile.id,
            totalAmount: payload.netAmount,
            paidAmount: isPending ? 0 : payload.netAmount,
            status: isPending ? 'PENDING' : 'PAID',
            dueDate: isPending ? new Date(Date.now() + 3 * 86400000) : startDate,
          },
        });

        let receiptNumber = invoiceNumber;
        if (!isPending && payload.netAmount > 0) {
          receiptNumber = `RCP-2026-${9000 + invCount}`;
          const methodEnum: PaymentMethod = payload.paymentMode === 'Cash' ? 'CASH' : 'UPI';
          await tx.payment.create({
            data: {
              receiptNumber,
              invoiceId: invoice.id,
              amount: payload.netAmount,
              method: methodEnum,
              gatewayRef: payload.paymentRef || undefined,
              collectedById: req.user!.id,
            },
          });
        }

        return {
          id: studentProfile.id,
          studentCode,
          receiptId: receiptNumber,
          invoiceNumber,
          amount: payload.netAmount,
          seat: `Seat ${seat.code} (${seat.hallName})`,
          shift: `${shift.name} (${shift.startTime} – ${shift.endTime})`,
          plan: plan.name,
          loginEmail: cleanEmail,
          tempPassword: sbResult.uid ? defaultStudentPassword : null,
          supabaseProvisioned: Boolean(sbResult.uid),
          supabaseMode: sbResult.mode,
          supabaseError: sbResult.error ?? null,
        };
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: 'ADMISSION_CREATED',
        entityType: 'StudentProfile',
        entityId: created.id,
        req,
        metadata: { studentCode: created.studentCode, seat: payload.seatCode, amount: payload.netAmount },
      });

      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },
);

/**
 * PATCH /api/staff/students/:id — Update student status or details safely within branch scope.
 */
staffStudentsRouter.patch(
  '/:id',
  validateParams(studentIdParamSchema),
  validateBody(updateStudentSchema),
  async (req, res, next) => {
    try {
      const branch = await resolveScopedBranch(req);
      const { id } = req.params as z.infer<typeof studentIdParamSchema>;
      const body = req.body as z.infer<typeof updateStudentSchema>;

      const existing = await prisma.studentProfile.findFirst({
        where: { id, branchId: branch.id },
      });
      if (!existing) {
        throw new AppError(404, 'STUDENT_NOT_FOUND', 'Student not found in this branch');
      }

      await prisma.$transaction(async (tx) => {
        if (body.fullName) {
          await tx.user.update({
            where: { id: existing.userId },
            data: { fullName: body.fullName },
          });
        }
        await tx.studentProfile.update({
          where: { id: existing.id },
          data: {
            status: body.status ? mapFrontendStatusToEnum(body.status) : undefined,
            examGoal: body.examGoal,
            guardianPhone: body.guardianPhone,
          },
        });
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: 'STUDENT_STATUS_UPDATED',
        entityType: 'StudentProfile',
        entityId: id,
        req,
        metadata: body,
      });

      res.json({ updated: true });
    } catch (err) {
      next(err);
    }
  },
);
