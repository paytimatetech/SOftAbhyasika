import { type AttendanceEventType, type AttendanceMethod } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { validateBody, validateParams } from '../../middleware/validate.js';
import { writeAuditLog } from '../../services/audit.service.js';
import { isSignedQrToken, verifyStudentQrPass } from '../../utils/qrPass.js';
import {
  formatIstTime,
  formatShortDate,
  getInitials,
  resolveScopedBranch,
} from './staffUtils.js';

export const staffAttendanceRouter = Router();

staffAttendanceRouter.use(requireAuth, requireRole('STAFF', 'OWNER'));

const logIdParamSchema = z.object({ id: z.string().uuid('Invalid attendance log ID') });

const scanQrSchema = z.object({
  studentQuery: z.string().trim().min(2).max(600),
  eventType: z.enum(['CHECK_IN', 'CHECK_OUT']).optional(),
  shiftLabel: z.string().trim().max(80).optional(),
  gateLabel: z.string().trim().max(80).default('QR Scanner #01 (Front Gate)'),
});

const manualPunchSchema = z.object({
  studentQuery: z.string().trim().min(2).max(100),
  eventType: z.enum(['CHECK_IN', 'CHECK_OUT']).default('CHECK_IN'),
  govtIdLast4: z.string().trim().length(4, '4-digit Govt ID check required').optional(),
  overrideNote: z.string().trim().min(5).max(300),
});

function mapStatusType(
  eventType: AttendanceEventType,
  method: AttendanceMethod,
): 'checkin' | 'override-checkin' | 'checkout' | 'auto-checkout' {
  if (eventType === 'CHECK_OUT') {
    return method === 'AUTO_CHECKOUT' ? 'auto-checkout' : 'checkout';
  }
  return method === 'MANUAL_OVERRIDE' ? 'override-checkin' : 'checkin';
}

function buildEntryMethodLabel(method: AttendanceMethod, gateLabel: string | null): string {
  if (gateLabel) return gateLabel;
  if (method === 'MANUAL_OVERRIDE') return 'Desk Staff Override';
  if (method === 'TURNSTILE') return 'Turnstile Gate #02';
  if (method === 'AUTO_CHECKOUT') return 'System Auto-Checkout';
  return 'QR Scanner #01 (Front Gate)';
}

/**
 * GET /api/staff/attendance — Daily attendance statistics, activity stream & QR terminal summary.
 */
staffAttendanceRouter.get('/', async (req, res, next) => {
  try {
    const requestedBranch =
      typeof req.query.branch === 'string' ? req.query.branch : undefined;
    const branch = await resolveScopedBranch(req, requestedBranch);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [logs, totalStudents, studentsForLookup] = await Promise.all([
      prisma.attendanceLog.findMany({
        where: { branchId: branch.id },
        orderBy: { recordedAt: 'desc' },
        take: 40,
        include: {
          student: {
            include: {
              user: { select: { fullName: true, phone: true } },
              seat: { select: { code: true, hallName: true } },
              admissions: {
                where: { isCurrent: true },
                take: 1,
                include: {
                  plan: { select: { name: true } },
                  shift: { select: { name: true, startTime: true, endTime: true } },
                },
              },
            },
          },
        },
      }),
      prisma.studentProfile.count({ where: { branchId: branch.id, status: 'ACTIVE' } }),
      prisma.studentProfile.findMany({
        where: { branchId: branch.id, status: 'ACTIVE' },
        take: 15,
        include: {
          user: { select: { fullName: true, phone: true } },
          seat: { select: { code: true, hallName: true } },
          admissions: {
            where: { isCurrent: true },
            take: 1,
            include: {
              plan: { select: { name: true } },
              shift: { select: { name: true, startTime: true, endTime: true } },
            },
          },
        },
      }),
    ]);

    const checkIns = logs.filter((l) => l.eventType === 'CHECK_IN').length;
    const checkOuts = logs.filter((l) => l.eventType === 'CHECK_OUT').length;
    const presentCount = Math.max(
      0,
      logs.filter((l) => l.statusLabel === 'IN_HALL' || l.statusLabel === 'PRESENT').length,
    );

    const events = logs.map((l) => {
      const statusType = mapStatusType(l.eventType, l.method);
      const seat = l.seatCode ?? (l.student.seat ? `Seat ${l.student.seat.code}` : 'General Desk');
      const zone = l.student.seat?.hallName ?? 'General Reading Hall';
      return {
        id: l.id,
        name: l.student.user.fullName,
        initials: getInitials(l.student.user.fullName),
        studentId: l.student.studentCode,
        status: statusType,
        seat: seat.startsWith('Seat ') ? seat : `Seat ${seat}`,
        zone,
        time: formatIstTime(l.recordedAt),
        entryMethod: buildEntryMethodLabel(l.method, l.gateLabel),
        additionalInfo: l.durationLabel ? `Session: ${l.durationLabel}` : undefined,
        overrideWarning:
          l.method === 'MANUAL_OVERRIDE' && l.overrideNote
            ? {
                title: 'Manual Override Logged',
                detail: l.overrideNote,
              }
            : undefined,
        actions:
          statusType === 'override-checkin'
            ? [
                { id: 'view' as const, label: 'View' },
                { id: 'audit' as const, label: 'Audit' },
              ]
            : [
                { id: 'view' as const, label: 'View' },
                { id: 'edit' as const, label: 'Edit' },
              ],
      };
    });

    const latestLog = logs[0];
    const fallbackStudent = studentsForLookup[0];

    res.json({
      branch: branch.name,
      branchOptions: branch.branchOptions,
      stats: {
        present: presentCount,
        inCount: checkIns,
        outCount: checkOuts,
        totalStudents: Math.max(totalStudents, 1),
      },
      events,
      recentVerification: latestLog
        ? {
            id: latestLog.id,
            logId: latestLog.id,
            name: latestLog.student.user.fullName,
            initials: getInitials(latestLog.student.user.fullName),
            statusLabel: latestLog.eventType === 'CHECK_OUT' ? 'Checked Out' : 'Checked In',
            studentId: latestLog.student.studentCode,
            seatInfo: latestLog.student.seat
              ? `Seat ${latestLog.student.seat.code} • ${latestLog.student.seat.hallName}`
              : 'General Reading Hall',
            timestamp: formatIstTime(latestLog.recordedAt),
            membershipPlan: latestLog.student.admissions[0]?.plan?.name ?? 'Monthly AC Plan',
            validUntil: latestLog.student.admissions[0]?.endDate
              ? `Valid till ${formatShortDate(latestLog.student.admissions[0].endDate)}`
              : 'Active Plan',
          }
        : fallbackStudent
          ? {
              id: fallbackStudent.id,
              logId: '',
              name: fallbackStudent.user.fullName,
              initials: getInitials(fallbackStudent.user.fullName),
              statusLabel: 'Ready',
              studentId: fallbackStudent.studentCode,
              seatInfo: fallbackStudent.seat
                ? `Seat ${fallbackStudent.seat.code} • ${fallbackStudent.seat.hallName}`
                : 'General Reading Hall',
              timestamp: 'Ready',
              membershipPlan: fallbackStudent.admissions[0]?.plan?.name ?? 'Monthly AC Plan',
              validUntil: 'Active Plan',
            }
          : null,
      studentDirectoryQuickList: studentsForLookup.map((s) => ({
        studentCode: s.studentCode,
        name: s.user.fullName,
        seatInfo: s.seat ? `Seat ${s.seat.code} • ${s.seat.hallName}` : 'General Reading Hall',
      })),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/staff/attendance/scan — QR Scan verification or manual student lookup entry.
 */
staffAttendanceRouter.post(
  '/scan',
  validateBody(scanQrSchema),
  async (req, res, next) => {
    try {
      const branch = await resolveScopedBranch(req);
      const { studentQuery, eventType, shiftLabel, gateLabel } =
        req.body as z.infer<typeof scanQrSchema>;

      let verifiedQrCode: string | null = null;
      if (isSignedQrToken(studentQuery)) {
        const verified = verifyStudentQrPass(studentQuery);
        if (!verified.valid) {
          throw new AppError(
            403,
            verified.reason === 'EXPIRED' ? 'QR_EXPIRED' : 'INVALID_QR',
            verified.reason === 'EXPIRED'
              ? 'This QR pass has expired. Ask the student to refresh their QR pass.'
              : 'Invalid or tampered QR attendance pass.',
          );
        }
        if (verified.payload.branchId !== branch.id) {
          throw new AppError(
            403,
            'QR_WRONG_BRANCH',
            'This student QR pass belongs to a different library branch.',
          );
        }
        verifiedQrCode = verified.payload.code;
      }

      const lookupTerm = verifiedQrCode ?? studentQuery;
      const qDigits = lookupTerm.replace(/\D/g, '');
      const student = await prisma.studentProfile.findFirst({
        where: {
          branchId: branch.id,
          OR: verifiedQrCode
            ? [{ studentCode: { equals: verifiedQrCode, mode: 'insensitive' } }]
            : [
                { studentCode: { equals: lookupTerm, mode: 'insensitive' } },
                { user: { fullName: { contains: lookupTerm, mode: 'insensitive' } } },
                ...(qDigits.length >= 6
                  ? [{ user: { phone: { endsWith: qDigits.slice(-10) } } }]
                  : []),
              ],
        },
        include: {
          user: { select: { fullName: true } },
          seat: { select: { code: true, hallName: true } },
          admissions: {
            where: { isCurrent: true },
            take: 1,
            include: { plan: { select: { name: true } }, shift: { select: { name: true } } },
          },
        },
      });

      if (!student) {
        throw new AppError(404, 'STUDENT_NOT_FOUND', `No student matched "${studentQuery}" in branch`);
      }
      if (student.status === 'PAUSED' || student.status === 'VACATED') {
        throw new AppError(
          403,
          'PASS_INACTIVE',
          `Pass for ${student.user.fullName} is ${student.status.toLowerCase()}`,
        );
      }

      const lastEntry = await prisma.attendanceLog.findFirst({
        where: { branchId: branch.id, studentId: student.id },
        orderBy: { recordedAt: 'desc' },
      });

      const resolvedEventType: AttendanceEventType =
        eventType ?? (lastEntry?.eventType === 'CHECK_IN' ? 'CHECK_OUT' : 'CHECK_IN');

      const log = await prisma.attendanceLog.create({
        data: {
          branchId: branch.id,
          studentId: student.id,
          eventType: resolvedEventType,
          method: 'QR_SCANNER',
          gateLabel,
          shiftLabel: shiftLabel ?? student.admissions[0]?.shift?.name ?? 'Morning Shift',
          seatCode: student.seat?.code ?? 'General',
          statusLabel: resolvedEventType === 'CHECK_IN' ? 'IN_HALL' : 'PRESENT',
          durationLabel: resolvedEventType === 'CHECK_OUT' ? 'Active Session Closed' : 'Active in Hall',
          checkOutAt: resolvedEventType === 'CHECK_OUT' ? new Date() : null,
          recordedById: req.user!.id,
        },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: 'ATTENDANCE_QR_SCAN',
        entityType: 'AttendanceLog',
        entityId: log.id,
        req,
        metadata: { studentCode: student.studentCode, eventType: resolvedEventType },
      });

      res.status(201).json({
        logId: log.id,
        eventType: resolvedEventType,
        verification: {
          id: log.id,
          logId: log.id,
          name: student.user.fullName,
          initials: getInitials(student.user.fullName),
          statusLabel: resolvedEventType === 'CHECK_OUT' ? 'Checked Out' : 'Checked In',
          studentId: student.studentCode,
          seatInfo: student.seat
            ? `Seat ${student.seat.code} • ${student.seat.hallName}`
            : 'General Reading Hall',
          timestamp: formatIstTime(log.recordedAt),
          membershipPlan: student.admissions[0]?.plan?.name ?? 'Monthly AC Plan',
          validUntil: student.admissions[0]?.endDate
            ? `Valid till ${formatShortDate(student.admissions[0].endDate)}`
            : 'Active Plan',
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * POST /api/staff/attendance/manual — Staff desk override attendance punch with audit trail.
 */
staffAttendanceRouter.post(
  '/manual',
  validateBody(manualPunchSchema),
  async (req, res, next) => {
    try {
      const branch = await resolveScopedBranch(req);
      const { studentQuery, eventType, govtIdLast4, overrideNote } =
        req.body as z.infer<typeof manualPunchSchema>;

      const student = await prisma.studentProfile.findFirst({
        where: {
          branchId: branch.id,
          OR: [
            { studentCode: { equals: studentQuery, mode: 'insensitive' } },
            { user: { fullName: { contains: studentQuery, mode: 'insensitive' } } },
          ],
        },
        include: {
          user: { select: { fullName: true } },
          seat: { select: { code: true } },
        },
      });

      if (!student) {
        throw new AppError(404, 'STUDENT_NOT_FOUND', `Student "${studentQuery}" not found in branch`);
      }

      const fullNote = govtIdLast4
        ? `${overrideNote} (Govt ID Last 4: ${govtIdLast4}) — Verified by ${req.user!.fullName}`
        : `${overrideNote} — Verified by ${req.user!.fullName}`;

      const log = await prisma.attendanceLog.create({
        data: {
          branchId: branch.id,
          studentId: student.id,
          eventType,
          method: 'MANUAL_OVERRIDE',
          gateLabel: 'Desk Staff Override',
          shiftLabel: 'Morning Shift',
          seatCode: student.seat?.code ?? 'Desk #1',
          statusLabel: eventType === 'CHECK_IN' ? 'IN_HALL' : 'PRESENT',
          overrideNote: fullNote,
          recordedById: req.user!.id,
        },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: 'ATTENDANCE_MANUAL_PUNCH',
        entityType: 'AttendanceLog',
        entityId: log.id,
        req,
        metadata: { studentCode: student.studentCode, eventType, govtIdLast4 },
      });

      res.status(201).json({ id: log.id, studentName: student.user.fullName, eventType });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * DELETE /api/staff/attendance/:id — Revert / undo an erroneous QR scan entry cleanly.
 */
staffAttendanceRouter.delete(
  '/:id',
  validateParams(logIdParamSchema),
  async (req, res, next) => {
    try {
      const branch = await resolveScopedBranch(req);
      const { id } = req.params as z.infer<typeof logIdParamSchema>;

      const log = await prisma.attendanceLog.findFirst({
        where: { id, branchId: branch.id },
      });
      if (!log) {
        throw new AppError(404, 'LOG_NOT_FOUND', 'Attendance record not found in branch');
      }

      await prisma.attendanceLog.delete({ where: { id: log.id } });

      await writeAuditLog({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        branchId: branch.id,
        action: 'ATTENDANCE_ENTRY_REVERTED',
        entityType: 'AttendanceLog',
        entityId: log.id,
        req,
      });

      res.json({ reverted: true });
    } catch (err) {
      next(err);
    }
  },
);
