import type { Prisma } from '@prisma/client';

/**
 * Ensures a newly created library branch has starter membership plans, shift slots,
 * study desks across 3 zones, and lockers so admissions work immediately.
 * Fully idempotent: skips each collection if rows already exist for the branch.
 */
export async function initializeBranchDefaults(
  tx: Prisma.TransactionClient,
  branchId: string,
  options?: { isNewBranch?: boolean },
): Promise<{ plansAdded: number; shiftsAdded: number; seatsAdded: number; lockersAdded: number }> {
  let plansAdded = 0;
  let shiftsAdded = 0;
  let seatsAdded = 0;
  let lockersAdded = 0;
  const skipCounts = options?.isNewBranch === true;

  const existingPlans = skipCounts ? 0 : await tx.membershipPlan.count({ where: { branchId } });
  if (existingPlans === 0) {
    const res = await tx.membershipPlan.createMany({
      data: [
        {
          branchId,
          name: 'Standard Monthly Desk',
          categoryLabel: 'General Reading Hall',
          durationDays: 30,
          priceInr: 2200,
          amenities: ['Flexible Shift Desk', 'Filtered Drinking Water', 'Wi-Fi 6'],
          isActive: true,
        },
        {
          branchId,
          name: 'Full Day Quiet Pass',
          categoryLabel: '16-Hour Unlimited Access',
          durationDays: 30,
          priceInr: 4200,
          amenities: ['Silent Cubicle', '06 AM – 10 PM Window', 'Locker Priority'],
          isActive: true,
        },
        {
          branchId,
          name: 'Reserved Desk Monthly AC',
          categoryLabel: 'Most Popular • Hall A & Cabin',
          durationDays: 30,
          priceInr: 5000,
          amenities: ['Dedicated AC Pod', 'Individual Power Outlet', 'High-Speed Fiber'],
          isActive: true,
        },
      ],
    });
    plansAdded = res.count;
  }

  const existingShifts = skipCounts ? 0 : await tx.shiftSlot.count({ where: { branchId } });
  if (existingShifts === 0) {
    const res = await tx.shiftSlot.createMany({
      data: [
        {
          branchId,
          name: 'Shift 1 • Morning',
          startTime: '06:00 AM',
          endTime: '02:00 PM',
          maxCapacity: 120,
          isMaintenanceBreak: false,
          isActive: true,
        },
        {
          branchId,
          name: 'Shift 2 • Evening',
          startTime: '02:00 PM',
          endTime: '10:00 PM',
          maxCapacity: 120,
          isMaintenanceBreak: false,
          isActive: true,
        },
        {
          branchId,
          name: 'Shift 3 • Night AC',
          startTime: '10:00 PM',
          endTime: '06:00 AM',
          maxCapacity: 60,
          isMaintenanceBreak: false,
          isActive: true,
        },
      ],
    });
    shiftsAdded = res.count;
  }

  const existingSeats = skipCounts ? 0 : await tx.seat.count({ where: { branchId } });
  if (existingSeats === 0) {
    const seatsData: Prisma.SeatCreateManyInput[] = [];
    for (let i = 1; i <= 18; i++) {
      seatsData.push({
        branchId,
        code: `A-${String(i).padStart(2, '0')}`,
        hallName: 'Study Hall A',
        isAcZone: true,
        hasPower: true,
        status: 'AVAILABLE',
      });
    }
    for (let i = 1; i <= 9; i++) {
      seatsData.push({
        branchId,
        code: `B-${String(i).padStart(2, '0')}`,
        hallName: 'Study Hall B',
        isAcZone: false,
        hasPower: i % 2 === 1,
        status: 'AVAILABLE',
      });
    }
    for (let i = 1; i <= 6; i++) {
      seatsData.push({
        branchId,
        code: `C-${String(i).padStart(2, '0')}`,
        hallName: 'Silent Cubicles',
        isAcZone: true,
        hasPower: true,
        status: 'AVAILABLE',
      });
    }
    const res = await tx.seat.createMany({ data: seatsData });
    seatsAdded = res.count;
  }

  const existingLockers = skipCounts ? 0 : await tx.locker.count({ where: { branchId } });
  if (existingLockers === 0) {
    const lockersData: Prisma.LockerCreateManyInput[] = [];
    for (let i = 1; i <= 12; i++) {
      lockersData.push({
        branchId,
        code: `L-${String(i).padStart(2, '0')}`,
        keyTag: `KEY-L${String(i).padStart(2, '0')}`,
        tier: i <= 6 ? 'UPPER' : 'LOWER',
        monthlyRent: 200,
        status: 'AVAILABLE',
      });
    }
    const res = await tx.locker.createMany({ data: lockersData });
    lockersAdded = res.count;
  }

  return { plansAdded, shiftsAdded, seatsAdded, lockersAdded };
}
