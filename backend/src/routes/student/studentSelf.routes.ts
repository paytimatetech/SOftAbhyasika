import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { validateBody } from '../../middleware/validate.js';
import { writeAuditLog } from '../../services/audit.service.js';

export const studentSelfRouter = Router();

studentSelfRouter.use(requireAuth, requireRole('STUDENT', 'STAFF', 'OWNER'));

const updateMyProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  guardianPhone: z.string().trim().max(24).optional().or(z.literal('')),
  dateOfBirth: z.string().trim().max(32).optional().or(z.literal('')),
  gender: z.string().trim().max(24).optional().or(z.literal('')),
  examGoal: z.string().trim().max(120).optional().or(z.literal('')),
});

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function parseOptionalDate(raw?: string): Date | null | undefined {
  if (raw === undefined) return undefined;
  if (!raw.trim()) return null;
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
 * GET /api/student/me — Returns the authenticated student's live PostgreSQL profile & dashboard snapshot.
 */
studentSelfRouter.get('/me', async (req, res, next) => {
  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: {
        branch: {
          select: { id: true, code: true, name: true, address: true },
        },
        studentProfile: {
          include: {
            seat: {
              select: { code: true, hallName: true, isAcZone: true },
            },
            admissions: {
              where: { isCurrent: true },
              take: 1,
              include: {
                plan: {
                  select: { name: true, durationDays: true, priceInr: true },
                },
                shift: {
                  select: { name: true, startTime: true, endTime: true },
                },
              },
            },
            invoices: {
              orderBy: { dueDate: 'asc' },
            },
            attendanceLogs: {
              orderBy: { recordedAt: 'desc' },
              take: 60,
            },
            requests: {
              orderBy: { createdAt: 'desc' },
              take: 1,
            },
            notifications: {
              where: { isRead: false },
              select: { id: true },
            },
          },
        },
      },
    });

    if (!dbUser) {
      throw new AppError(404, 'USER_NOT_FOUND', 'User record not found');
    }

    const sp = dbUser.studentProfile;
    const currentAdmission = sp?.admissions[0] ?? null;

    // Fee dues calculation
    const unpaidInvoices = (sp?.invoices ?? []).filter((inv) => inv.status !== 'PAID');
    const totalDueInr = unpaidInvoices.reduce(
      (sum, inv) => sum + Math.max(0, inv.totalAmount - inv.paidAmount),
      0,
    );
    const earliestDue = unpaidInvoices[0]?.dueDate ?? null;

    // Attendance calculation (current month unique days)
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthLogs = (sp?.attendanceLogs ?? []).filter((l) => l.recordedAt >= monthStart);
    const presentDays = new Set(
      monthLogs
        .filter((l) => l.eventType === 'CHECK_IN')
        .map((l) => l.recordedAt.toISOString().slice(0, 10)),
    ).size;
    const elapsedDays = Math.max(now.getDate(), 1);
    const attendanceRatePct =
      presentDays > 0 ? Math.min(100, Math.round((presentDays / elapsedDays) * 100)) : 0;

    // Membership validity calculation
    let daysRemaining = 0;
    let validityPct = 0;
    if (currentAdmission) {
      const totalDuration = Math.max(
        1,
        Math.ceil(
          (currentAdmission.endDate.getTime() - currentAdmission.startDate.getTime()) / 86400000,
        ),
      );
      daysRemaining = Math.max(
        0,
        Math.ceil((currentAdmission.endDate.getTime() - Date.now()) / 86400000),
      );
      validityPct = Math.min(100, Math.round((daysRemaining / totalDuration) * 100));
    }

    const latestReq = sp?.requests[0] ?? null;

    res.json({
      success: true,
      user: {
        id: dbUser.id,
        fullName: dbUser.fullName,
        email: dbUser.email,
        phone: dbUser.phone,
        role: dbUser.role,
        branch: dbUser.branch,
      },
      student: sp
        ? {
            id: sp.id,
            studentCode: sp.studentCode,
            status: sp.status,
            guardianPhone: sp.guardianPhone ?? '',
            dateOfBirth: sp.dateOfBirth ? formatShortDate(sp.dateOfBirth) : '',
            gender: sp.gender ?? 'Not specified',
            examGoal: sp.examGoal ?? '',
            seat: sp.seat
              ? {
                  code: sp.seat.code,
                  hallName: sp.seat.hallName,
                  zoneTag: sp.seat.isAcZone ? 'AC Zone' : 'Standard',
                }
              : null,
            membership: currentAdmission
              ? {
                  planName: currentAdmission.plan.name,
                  shiftName: currentAdmission.shift.name,
                  shiftTiming: `${currentAdmission.shift.startTime} – ${currentAdmission.shift.endTime}`,
                  validUntil: formatShortDate(currentAdmission.endDate),
                  daysRemaining,
                  validityPct,
                }
              : null,
            fees: {
              pendingInr: totalDueInr,
              dueLabel: earliestDue ? `Due on ${formatShortDate(earliestDue)}` : 'No pending dues',
              statusLabel: totalDueInr > 0 ? 'Pending' : 'Clear',
            },
            attendance: {
              ratePct: attendanceRatePct,
              presentDays,
              absentDays: 0,
              lateDays: 0,
            },
            recentRequest: latestReq
              ? {
                  id: latestReq.id,
                  title: latestReq.type.replace(/_/g, ' '),
                  statusLabel:
                    latestReq.status === 'PENDING'
                      ? 'Pending'
                      : latestReq.status === 'APPROVED'
                        ? 'Approved'
                        : latestReq.status === 'REJECTED'
                          ? 'Rejected'
                          : 'Cancelled',
                  description: latestReq.reason,
                  submittedAt: formatShortDate(latestReq.createdAt),
                }
              : null,
            unreadNotifications: sp.notifications.length,
          }
        : null,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/student/me — Persists the logged-in student's profile updates to PostgreSQL.
 */
studentSelfRouter.patch(
  '/me',
  validateBody(updateMyProfileSchema),
  async (req, res, next) => {
    try {
      const body = req.body as z.infer<typeof updateMyProfileSchema>;
      const dbUser = await prisma.user.findUnique({
        where: { id: req.user!.id },
        include: { studentProfile: true },
      });
      if (!dbUser) {
        throw new AppError(404, 'USER_NOT_FOUND', 'User not found');
      }

      await prisma.$transaction(async (tx) => {
        if (body.fullName) {
          await tx.user.update({
            where: { id: dbUser.id },
            data: { fullName: body.fullName },
          });
        }
        if (dbUser.studentProfile) {
          await tx.studentProfile.update({
            where: { id: dbUser.studentProfile.id },
            data: {
              guardianPhone:
                body.guardianPhone !== undefined ? body.guardianPhone || null : undefined,
              dateOfBirth: parseOptionalDate(body.dateOfBirth),
              gender: body.gender !== undefined ? body.gender || null : undefined,
              examGoal: body.examGoal !== undefined ? body.examGoal || null : undefined,
            },
          });
        }
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: req.user!.branchId,
        action: 'STUDENT_PROFILE_UPDATED',
        entityType: 'StudentProfile',
        entityId: dbUser.studentProfile?.id ?? dbUser.id,
        req,
        metadata: { updatedFields: Object.keys(body) },
      });

      res.json({ success: true, message: 'Profile updated successfully' });
    } catch (err) {
      next(err);
    }
  },
);
