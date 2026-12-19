import { Router } from 'express';
import { prisma } from '../../lib/prisma.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import {
  formatTimeAgo,
  getInitials,
  resolveScopedBranch,
} from './staffUtils.js';

export const staffDashboardRouter = Router();

staffDashboardRouter.use(requireAuth, requireRole('STAFF', 'OWNER'));

staffDashboardRouter.get('/', async (req, res, next) => {
  try {
    const requestedBranch =
      typeof req.query.branch === 'string' ? req.query.branch : undefined;
    const branch = await resolveScopedBranch(req, requestedBranch);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      staffRecord,
      totalSeats,
      occupiedSeats,
      availableSeats,
      pendingRequests,
      todayPayments,
      recentAttendance,
      recentPayments,
      recentRequests,
      staffAlerts,
      shiftSlots,
    ] = await Promise.all([
      prisma.staffProfile.findUnique({
        where: { userId: req.user!.id },
        include: { shiftSlot: true },
      }),
      prisma.seat.count({ where: { branchId: branch.id } }),
      prisma.seat.count({ where: { branchId: branch.id, status: 'OCCUPIED' } }),
      prisma.seat.count({ where: { branchId: branch.id, status: 'AVAILABLE' } }),
      prisma.studentRequest.findMany({
        where: { branchId: branch.id, status: 'PENDING' },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          student: {
            include: {
              user: { select: { fullName: true } },
              seat: { select: { code: true } },
            },
          },
        },
      }),
      prisma.payment.findMany({
        where: {
          paidAt: { gte: startOfToday },
          invoice: { branchId: branch.id },
        },
        orderBy: { paidAt: 'desc' },
        include: {
          invoice: {
            include: {
              student: { include: { user: { select: { fullName: true } } } },
            },
          },
        },
      }),
      prisma.attendanceLog.findMany({
        where: { branchId: branch.id },
        orderBy: { recordedAt: 'desc' },
        take: 6,
        include: {
          student: {
            include: { user: { select: { fullName: true } } },
          },
        },
      }),
      prisma.payment.findMany({
        where: { invoice: { branchId: branch.id } },
        orderBy: { paidAt: 'desc' },
        take: 5,
        include: {
          invoice: {
            include: {
              student: { include: { user: { select: { fullName: true } } } },
            },
          },
        },
      }),
      prisma.studentRequest.findMany({
        where: { branchId: branch.id },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          student: { include: { user: { select: { fullName: true } } } },
        },
      }),
      prisma.staffAlert.findMany({
        where: { branchId: branch.id, isCompleted: false },
        orderBy: { createdAt: 'desc' },
        take: 6,
      }),
      prisma.shiftSlot.findMany({
        where: { branchId: branch.id, isActive: true, isMaintenanceBreak: false },
        orderBy: { startTime: 'asc' },
      }),
    ]);

    const overdueInvoices = await prisma.invoice.findMany({
      where: { branchId: branch.id, status: { in: ['OVERDUE', 'PENDING', 'PARTIAL'] } },
      orderBy: { dueDate: 'asc' },
      take: 4,
      include: {
        student: {
          include: {
            user: { select: { fullName: true } },
            seat: { select: { code: true } },
          },
        },
      },
    });

    const todayCollectedInr = todayPayments.reduce((s, p) => s + p.amount, 0);
    const totalSeatCapacity = Math.max(totalSeats, 1);
    const occupancyPct = Math.round((occupiedSeats / totalSeatCapacity) * 100);

    const seatSwapCount = pendingRequests.filter((r) => r.type === 'SEAT_CHANGE').length;
    const lockerReqCount = pendingRequests.filter((r) => r.type === 'LOCKER_REQUEST').length;

    const urgentTasks = [
      ...pendingRequests.slice(0, 4).map((r) => {
        const isLocker = r.type === 'LOCKER_REQUEST';
        return {
          id: r.id,
          studentName: r.student.user.fullName,
          codeOrDesk: r.requestCode,
          codeLabel: '',
          description: isLocker
            ? `Locker Request: Locker ${r.targetSeat ?? 'L-08'} (Upper Tier)`
            : `Requesting transfer: Desk ${r.currentSeat ?? 'A-12'} → ${r.targetSeat ?? 'B-04'}`,
          metaText: isLocker ? 'Key Deposit Pending' : 'Morning Shift',
          statusVariant: isLocker ? ('blue' as const) : ('warning' as const),
          category: isLocker ? ('locker' as const) : ('swap' as const),
          actions: isLocker
            ? [{ id: 'approve', label: 'Approve', style: 'primary' as const }]
            : [
                { id: 'review', label: 'Review', style: 'secondary' as const },
                { id: 'assign', label: 'Assign', style: 'primary' as const },
              ],
        };
      }),
      ...overdueInvoices.slice(0, 2).map((inv) => {
        const balance = Math.max(0, inv.totalAmount - inv.paidAmount);
        return {
          id: inv.id,
          studentName: inv.student.user.fullName,
          codeOrDesk: inv.student.seat?.code ?? inv.invoiceNumber,
          codeLabel: 'Desk:',
          description: `${inv.status === 'OVERDUE' ? 'Monthly renewal overdue.' : 'Membership balance due.'}`,
          amountDue: `₹${balance.toLocaleString('en-IN')} due.`,
          statusVariant: 'danger' as const,
          category: 'overdue' as const,
          actions: [
            { id: 'remind', label: 'Remind', style: 'secondary' as const },
            { id: 'collect', label: 'Collect', style: 'success' as const },
          ],
        };
      }),
    ];

    const activities = [
      ...recentAttendance.map((a) => ({
        id: `att-${a.id}`,
        actorName: a.student.user.fullName,
        time: a.recordedAt.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }),
        ts: a.recordedAt.getTime(),
        description:
          a.eventType === 'CHECK_IN'
            ? `Checked in at Desk ${a.seatCode ?? 'Hall A'}`
            : `Checked out from Desk ${a.seatCode ?? 'Hall A'}`,
        meta: `${a.gateLabel ?? 'QR Scanner #01'} • ${a.shiftLabel ?? 'Morning Shift'}`,
        type: 'checkin' as const,
      })),
      ...recentPayments.map((p) => ({
        id: `pay-${p.id}`,
        actorName: p.invoice.student.user.fullName,
        time: p.paidAt.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }),
        ts: p.paidAt.getTime(),
        description: `Collected ₹${p.amount.toLocaleString('en-IN')} (${p.method})`,
        meta: `Receipt ${p.receiptNumber} • ${p.invoice.invoiceNumber}`,
        type: 'payment' as const,
      })),
      ...recentRequests.map((r) => ({
        id: `req-${r.id}`,
        actorName: r.student.user.fullName,
        time: r.createdAt.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }),
        ts: r.createdAt.getTime(),
        description: `${r.type.replace('_', ' ')} (${r.status})`,
        meta: `${r.requestCode} • ${r.targetSeat ?? 'Desk update'}`,
        type: 'swap' as const,
      })),
    ]
      .sort((a, b) => b.ts - a.ts)
      .slice(0, 12)
      .map(({ ts: _ts, ...rest }) => rest);

    const todayLabel = new Date().toLocaleDateString('en-GB', {
      weekday: 'long',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    res.json({
      branch: branch.name,
      branchOptions: branch.branchOptions,
      shiftOptions:
        shiftSlots.length > 0
          ? shiftSlots.map((s) => `${s.name} (${s.startTime}–${s.endTime})`)
          : ['Shift 1 • Morning', 'Shift 2 • Afternoon', 'Shift 3 • Evening'],
      staffProfile: {
        initials: getInitials(req.user!.fullName),
        name: req.user!.fullName,
        role: staffRecord?.roleTitle ?? 'Front Desk Staff',
        date: todayLabel,
        duty: staffRecord?.terminalLabel ?? 'Desk Duty',
        shiftTiming: staffRecord?.shiftSlot
          ? `${staffRecord.shiftSlot.startTime} – ${staffRecord.shiftSlot.endTime}`
          : '07:00 – 15:00',
        isLiveShift: (staffRecord?.dutyStatus ?? 'ON_DUTY') === 'ON_DUTY',
      },
      stats: [
        {
          id: 'members-inside',
          label: 'MEMBERS INSIDE',
          primaryValue: String(occupiedSeats).padStart(2, '0'),
          secondaryValue: `/ ${totalSeats}`,
          subtitle: `${occupancyPct}% Occupancy`,
          indicatorText: occupancyPct >= 80 ? 'High' : 'Moderate',
          indicatorVariant: occupancyPct >= 80 ? 'warning' : 'blue',
          icon: 'users',
          progressPercent: occupancyPct,
        },
        {
          id: 'available-seats',
          label: 'AVAILABLE SEATS',
          primaryValue: String(availableSeats).padStart(2, '0'),
          secondaryValue: 'vacant',
          subtitle: availableSeats > 5 ? 'Optimal Capacity' : 'Near Full',
          indicatorText: availableSeats > 5 ? 'Optimal' : 'Low',
          indicatorVariant: availableSeats > 5 ? 'success' : 'warning',
          icon: 'seats',
        },
        {
          id: 'pending-tasks',
          label: 'PENDING TASKS',
          primaryValue: String(pendingRequests.length + overdueInvoices.length).padStart(2, '0'),
          secondaryValue: 'requests',
          subtitle: `${seatSwapCount} Seat Swaps • ${lockerReqCount} Locker Requests`,
          icon: 'tasks',
        },
        {
          id: 'shift-collections',
          label: 'SHIFT COLLECTIONS',
          primaryValue: `₹${todayCollectedInr.toLocaleString('en-IN')}`,
          subtitle: `${todayPayments.length} transactions today • Cash & UPI`,
          icon: 'collections',
        },
      ],
      pendingTotalCount: pendingRequests.length + overdueInvoices.length,
      urgentTasks,
      activities,
      unreadNotifications: staffAlerts.filter((a) => a.isUnread).length,
      notifications: staffAlerts.map((a) => ({
        id: a.id,
        title: a.title,
        detail: `${a.contextChip} • ${a.message}`,
        time: formatTimeAgo(a.createdAt),
      })),
    });
  } catch (err) {
    next(err);
  }
});
