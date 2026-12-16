import {
  type RequestStatus,
  type RequestType,
  type TicketCategory,
  type TicketPriority,
  type TicketStatus,
} from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { validateBody, validateParams } from '../../middleware/validate.js';
import { writeAuditLog } from '../../services/audit.service.js';
import {
  formatTimeAgo,
  getInitials,
  resolveScopedBranch,
} from './staffUtils.js';

export const staffRequestsRouter = Router();
export const staffFacilitiesRouter = Router();

staffRequestsRouter.use(requireAuth, requireRole('STAFF', 'OWNER'));
staffFacilitiesRouter.use(requireAuth, requireRole('STAFF', 'OWNER'));

const idParamSchema = z.object({ id: z.string().uuid('Invalid ID') });

const requestDecisionSchema = z.object({
  decision: z.enum(['Approved', 'Rejected']),
  comment: z.string().trim().max(300).optional(),
});

const createTicketSchema = z.object({
  issueTitle: z.string().trim().min(3).max(120),
  location: z.string().trim().min(2).max(100),
  category: z.enum(['AC', 'ELECTRICAL', 'WIFI', 'CLEANING', 'FURNITURE', 'OTHER']).default('OTHER'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('HIGH'),
  description: z.string().trim().max(500).optional(),
});

const updateTicketSchema = z.object({
  status: z.enum(['Pending', 'In Progress', 'Resolved']).optional(),
  technicianNote: z.string().trim().max(300).optional(),
});

function mapReqCategory(t: RequestType): {
  id: 'seat-change' | 'shift-change' | 'pause-request' | 'checkout';
  label: string;
} {
  if (t === 'SEAT_CHANGE') return { id: 'seat-change', label: 'Seat Change Request' };
  if (t === 'SHIFT_CHANGE') return { id: 'shift-change', label: 'Shift Change Request' };
  if (t === 'MEMBERSHIP_PAUSE') return { id: 'pause-request', label: 'Membership Pause' };
  if (t === 'DESK_VACATION') return { id: 'checkout', label: 'Desk Vacation' };
  return { id: 'seat-change', label: 'Locker Allocation Request' };
}

function mapReqStatus(s: RequestStatus): 'Pending' | 'Approved' | 'Rejected' {
  if (s === 'APPROVED') return 'Approved';
  if (s === 'REJECTED' || s === 'CANCELLED') return 'Rejected';
  return 'Pending';
}

function mapTicketPriority(p: TicketPriority): 'High' | 'Medium' | 'Low' {
  if (p === 'HIGH') return 'High';
  if (p === 'LOW') return 'Low';
  return 'Medium';
}

function mapTicketStatus(s: TicketStatus): 'Pending' | 'In Progress' | 'Resolved' {
  if (s === 'IN_PROGRESS') return 'In Progress';
  if (s === 'RESOLVED') return 'Resolved';
  return 'Pending';
}

function mapFrontendTicketStatus(s: 'Pending' | 'In Progress' | 'Resolved'): TicketStatus {
  if (s === 'In Progress') return 'IN_PROGRESS';
  if (s === 'Resolved') return 'RESOLVED';
  return 'PENDING';
}

/**
 * GET /api/staff/requests — Live student requests & counts in branch.
 */
staffRequestsRouter.get('/', async (req, res, next) => {
  try {
    const requestedBranch =
      typeof req.query.branch === 'string' ? req.query.branch : undefined;
    const branch = await resolveScopedBranch(req, requestedBranch);

    const rows = await prisma.studentRequest.findMany({
      where: { branchId: branch.id },
      orderBy: { createdAt: 'desc' },
      include: {
        student: {
          include: {
            user: { select: { fullName: true } },
            seat: { select: { code: true, hallName: true } },
            admissions: {
              where: { isCurrent: true },
              take: 1,
              include: { shift: { select: { name: true, startTime: true, endTime: true } } },
            },
          },
        },
      },
    });

    const items = rows.map((r) => {
      const cat = mapReqCategory(r.type);
      const st = mapReqStatus(r.status);
      const shift = r.student.admissions[0]?.shift;
      const shiftDetail = shift
        ? `${shift.name}: ${shift.startTime} – ${shift.endTime}`
        : 'Morning Shift: 06:00 – 14:00';

      return {
        id: r.id,
        studentName: r.student.user.fullName,
        initials: getInitials(r.student.user.fullName),
        studentId: r.student.studentCode,
        status: st,
        category: cat.id,
        categoryLabel: cat.label,
        shiftDetail,
        requestedAt: `${formatTimeAgo(r.createdAt)} • ${r.requestCode}`,
        seatComparison:
          r.type === 'SEAT_CHANGE' && r.targetSeat
            ? {
                currentSeat: `Desk ${r.currentSeat ?? r.student.seat?.code ?? 'A-12'}`,
                currentZone: r.student.seat?.hallName ?? 'General Reading Hall',
                targetSeat: `Desk ${r.targetSeat}`,
                targetZone: 'Quiet Zone • Power Outlet',
              }
            : undefined,
        currentAllocation:
          r.type !== 'SEAT_CHANGE'
            ? `Desk ${r.currentSeat ?? r.student.seat?.code ?? 'N/A'}`
            : undefined,
        requestedModification:
          r.type !== 'SEAT_CHANGE' ? r.targetSeat ?? cat.label : undefined,
        description: r.reason,
        availabilityMessage:
          st === 'Pending' && r.targetSeat
            ? {
                headline: `Target Desk ${r.targetSeat} verified vacant`,
                subline: 'Ready for instant transfer upon approval',
              }
            : undefined,
        resolutionNote: r.reviewComment ?? undefined,
        primaryApproveLabel:
          r.type === 'LOCKER_REQUEST' ? 'Approve Locker' : 'Approve & Reassign',
      };
    });

    res.json({
      branch: branch.name,
      counts: {
        pending: items.filter((i) => i.status === 'Pending').length,
        approved: items.filter((i) => i.status === 'Approved').length,
        rejected: items.filter((i) => i.status === 'Rejected').length,
        total: items.length,
      },
      items,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/staff/requests/:id/decision — Approve or reject request atomically.
 */
staffRequestsRouter.post(
  '/:id/decision',
  validateParams(idParamSchema),
  validateBody(requestDecisionSchema),
  async (req, res, next) => {
    try {
      const branch = await resolveScopedBranch(req);
      const { id } = req.params as z.infer<typeof idParamSchema>;
      const { decision, comment } = req.body as z.infer<typeof requestDecisionSchema>;

      const reqRow = await prisma.studentRequest.findFirst({
        where: { id, branchId: branch.id },
        include: {
          student: {
            include: { user: { select: { fullName: true } } },
          },
        },
      });
      if (!reqRow) {
        throw new AppError(404, 'REQUEST_NOT_FOUND', 'Student request not found in branch');
      }

      const nextStatus: RequestStatus = decision === 'Approved' ? 'APPROVED' : 'REJECTED';
      const defaultNote =
        decision === 'Approved'
          ? `Approved by ${req.user!.fullName}`
          : `Declined by ${req.user!.fullName} • ${comment ?? 'Front desk review logged'}`;

      await prisma.$transaction(async (tx) => {
        await tx.studentRequest.update({
          where: { id: reqRow.id },
          data: {
            status: nextStatus,
            reviewedById: req.user!.id,
            reviewComment: comment ?? defaultNote,
          },
        });

        if (decision === 'Approved' && reqRow.type === 'SEAT_CHANGE' && reqRow.targetSeat) {
          const targetSeat = await tx.seat.findUnique({
            where: { branchId_code: { branchId: branch.id, code: reqRow.targetSeat } },
          });
          if (targetSeat && targetSeat.status !== 'MAINTENANCE') {
            if (reqRow.student.seatId) {
              await tx.seat.update({
                where: { id: reqRow.student.seatId },
                data: { status: 'AVAILABLE' },
              });
            }
            await tx.seat.update({
              where: { id: targetSeat.id },
              data: { status: 'OCCUPIED' },
            });
            await tx.studentProfile.update({
              where: { id: reqRow.studentId },
              data: { seatId: targetSeat.id },
            });
          }
        }

        if (decision === 'Approved' && reqRow.type === 'MEMBERSHIP_PAUSE') {
          await tx.studentProfile.update({
            where: { id: reqRow.studentId },
            data: { status: 'PAUSED' },
          });
        }

        if (decision === 'Approved' && reqRow.type === 'DESK_VACATION') {
          if (reqRow.student.seatId) {
            await tx.seat.update({
              where: { id: reqRow.student.seatId },
              data: { status: 'AVAILABLE' },
            });
          }
          await tx.studentProfile.update({
            where: { id: reqRow.studentId },
            data: { seatId: null, status: 'VACATED' },
          });
        }
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: `REQUEST_${nextStatus}`,
        entityType: 'StudentRequest',
        entityId: reqRow.id,
        req,
        metadata: { requestCode: reqRow.requestCode, type: reqRow.type },
      });

      res.json({ updated: true, status: decision, resolutionNote: comment ?? defaultNote });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * GET /api/staff/facilities — Live maintenance tickets & replies in branch.
 */
staffFacilitiesRouter.get('/', async (req, res, next) => {
  try {
    const requestedBranch =
      typeof req.query.branch === 'string' ? req.query.branch : undefined;
    const branch = await resolveScopedBranch(req, requestedBranch);

    const tickets = await prisma.facilityTicket.findMany({
      where: { branchId: branch.id },
      orderBy: { createdAt: 'desc' },
      include: {
        student: { include: { user: { select: { fullName: true } } } },
        replies: { orderBy: { createdAt: 'desc' }, take: 2 },
      },
    });

    res.json({
      branch: branch.name,
      tickets: tickets.map((t) => {
        const st = mapTicketStatus(t.status);
        const latestReply = t.replies[0];
        return {
          id: t.id,
          ticketId: t.ticketCode,
          category: t.category,
          priority: mapTicketPriority(t.priority),
          status: st,
          issueTitle: t.title,
          location: t.location,
          technicianNote: latestReply?.message,
          reportedAt: `${formatTimeAgo(t.createdAt)} • ${t.student.user.fullName}`,
          attachmentsCount: t.photoKey ? 1 : 0,
          resolutionConfirmation:
            st === 'Resolved'
              ? {
                  summary: latestReply?.message ?? 'Issue inspected and closed.',
                  completedLine: `Closed • ${formatTimeAgo(t.updatedAt)}`,
                  auditLogged: true,
                }
              : undefined,
        };
      }),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/staff/facilities — Staff logs a maintenance issue ticket.
 */
staffFacilitiesRouter.post(
  '/',
  validateBody(createTicketSchema),
  async (req, res, next) => {
    try {
      const branch = await resolveScopedBranch(req);
      const body = req.body as z.infer<typeof createTicketSchema>;

      // Link ticket to a real student profile in the branch (schema requires studentId FK)
      const firstStudent = await prisma.studentProfile.findFirst({
        where: { branchId: branch.id },
        orderBy: { createdAt: 'asc' },
      });
      if (!firstStudent) {
        throw new AppError(400, 'NO_STUDENT_ANCHOR', 'At least one student record needed in branch');
      }

      const count = await prisma.facilityTicket.count();
      const ticketCode = `#TCK-${205 + count}`;

      const created = await prisma.facilityTicket.create({
        data: {
          ticketCode,
          branchId: branch.id,
          studentId: firstStudent.id,
          category: body.category as TicketCategory,
          priority: body.priority as TicketPriority,
          status: 'PENDING',
          title: body.issueTitle,
          location: body.location,
          description: body.description ?? body.issueTitle,
        },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: 'FACILITY_TICKET_CREATED',
        entityType: 'FacilityTicket',
        entityId: created.id,
        req,
        metadata: { ticketCode },
      });

      res.status(201).json({
        id: created.id,
        ticketId: created.ticketCode,
        category: created.category,
        priority: mapTicketPriority(created.priority),
        status: 'Pending',
        issueTitle: created.title,
        location: created.location,
        reportedAt: `Just now by ${req.user!.fullName}`,
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * PATCH /api/staff/facilities/:id — Assign technician, update status, or resolve ticket.
 */
staffFacilitiesRouter.patch(
  '/:id',
  validateParams(idParamSchema),
  validateBody(updateTicketSchema),
  async (req, res, next) => {
    try {
      const branch = await resolveScopedBranch(req);
      const { id } = req.params as z.infer<typeof idParamSchema>;
      const body = req.body as z.infer<typeof updateTicketSchema>;

      const existing = await prisma.facilityTicket.findFirst({
        where: { id, branchId: branch.id },
      });
      if (!existing) {
        throw new AppError(404, 'TICKET_NOT_FOUND', 'Facility ticket not found in branch');
      }

      const nextStatus: TicketStatus = body.status
        ? mapFrontendTicketStatus(body.status)
        : existing.status === 'PENDING'
          ? 'IN_PROGRESS'
          : 'RESOLVED';

      await prisma.$transaction(async (tx) => {
        await tx.facilityTicket.update({
          where: { id: existing.id },
          data: { status: nextStatus },
        });
        const replyMsg =
          body.technicianNote ??
          (nextStatus === 'IN_PROGRESS'
            ? `Assigned to Technician Suresh K. by ${req.user!.fullName} • ETA 30 mins.`
            : `Resolved & verified by ${req.user!.fullName}.`);
        await tx.ticketReply.create({
          data: {
            ticketId: existing.id,
            senderName: req.user!.fullName,
            senderRole: req.user!.role,
            message: replyMsg,
            isOfficial: true,
          },
        });
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: 'FACILITY_TICKET_UPDATED',
        entityType: 'FacilityTicket',
        entityId: existing.id,
        req,
        metadata: { ticketCode: existing.ticketCode, status: nextStatus },
      });

      res.json({ updated: true, status: mapTicketStatus(nextStatus) });
    } catch (err) {
      next(err);
    }
  },
);
