import 'dotenv/config';
import { env } from '../src/config/env.js';
import { prisma } from '../src/lib/prisma.js';
import { hashSecret } from '../src/utils/crypto.js';

async function main() {
  console.log('Seeding comprehensive Abhyasika PostgreSQL Owner + Operations dataset...');

  const mainBranch = await prisma.branch.upsert({
    where: { code: 'BR-01' },
    update: {
      managerName: 'Rahul Sharma',
      seatCapacity: 240,
      lockerCapacity: 32,
    },
    create: {
      code: 'BR-01',
      name: 'Main Branch • Pune',
      address: 'Karve Road, Deccan Gymkhana, Pune 411004',
      phone: '+91 20 2543 8810',
      supportEmail: 'main@abhyasikastudy.in',
      managerName: 'Rahul Sharma',
      openingHours: '06:00 AM – 11:30 PM',
      seatCapacity: 240,
      lockerCapacity: 32,
      gstNumber: '27AABCA8942K1Z5',
      status: 'ACTIVE',
      isPrimaryHq: true,
    },
  });

  const fcBranch = await prisma.branch.upsert({
    where: { code: 'BR-02' },
    update: {
      managerName: 'Sneha Deshpande',
      seatCapacity: 160,
      lockerCapacity: 24,
    },
    create: {
      code: 'BR-02',
      name: 'FC Road Annexe',
      address: 'Fergusson College Rd, Shivajinagar, Pune 411005',
      phone: '+91 20 2566 1940',
      supportEmail: 'fcroad@abhyasikastudy.in',
      managerName: 'Sneha Deshpande',
      openingHours: '06:00 AM – 11:00 PM',
      seatCapacity: 160,
      lockerCapacity: 24,
      gstNumber: '27AABCA8942K1Z5',
      status: 'ACTIVE',
    },
  });

  const kothrudBranch = await prisma.branch.upsert({
    where: { code: 'BR-03' },
    update: {
      managerName: 'Vikram Joshi',
      seatCapacity: 140,
      lockerCapacity: 16,
    },
    create: {
      code: 'BR-03',
      name: 'Kothrud Study Wing',
      address: 'Paud Road, Near MIT Corner, Kothrud 411038',
      phone: '+91 20 2538 7721',
      supportEmail: 'kothrud@abhyasikastudy.in',
      managerName: 'Vikram Joshi',
      openingHours: '07:00 AM – 10:30 PM',
      seatCapacity: 140,
      lockerCapacity: 16,
      gstNumber: '27AABCA8942K1Z5',
      status: 'ACTIVE',
    },
  });

  // Fee Policies per branch
  for (const b of [mainBranch, fcBranch, kothrudBranch]) {
    await prisma.feePolicy.upsert({
      where: { branchId: b.id },
      update: {},
      create: {
        branchId: b.id,
        securityDeposit: 1000,
        registrationFee: 250,
        gracePeriodDays: 3,
        latePenaltyPerDay: 50,
        annualDiscountPercent: 10,
        gstEnabled: true,
        gstPercent: 18,
        autoSmsReminderHours: 48,
      },
    });
  }

  // Role Permission Templates
  const roleTemplates = [
    {
      name: 'Front Desk Lead',
      description: 'Day-to-day check-in, admissions, seat swaps, and POS collection.',
      baseRole: 'STAFF' as const,
      permissions: {
        'perm-student-add': true,
        'perm-student-edit': true,
        'perm-student-archive': false,
        'perm-seat-assign': true,
        'perm-fee-collect': true,
        'perm-fee-discount': false,
        'perm-attendance-override': true,
        'perm-report-export': false,
      },
    },
    {
      name: 'Fees & Shift Cashier',
      description: 'Dedicated fee receipt terminal and invoice settlement.',
      baseRole: 'STAFF' as const,
      permissions: {
        'perm-student-add': true,
        'perm-student-edit': false,
        'perm-student-archive': false,
        'perm-seat-assign': false,
        'perm-fee-collect': true,
        'perm-fee-discount': false,
        'perm-attendance-override': false,
        'perm-report-export': false,
      },
    },
    {
      name: 'Floor Operations Supervisor',
      description: 'Senior floor coordinator with override & swap clearance.',
      baseRole: 'STAFF' as const,
      permissions: {
        'perm-student-add': true,
        'perm-student-edit': true,
        'perm-student-archive': false,
        'perm-seat-assign': true,
        'perm-fee-collect': true,
        'perm-fee-discount': true,
        'perm-attendance-override': true,
        'perm-report-export': true,
      },
    },
  ];

  const createdTemplates: Record<string, string> = {};
  for (const tpl of roleTemplates) {
    const saved = await prisma.rolePermissionTemplate.upsert({
      where: { name: tpl.name },
      update: {},
      create: {
        name: tpl.name,
        description: tpl.description,
        baseRole: tpl.baseRole,
        permissions: tpl.permissions,
        updatedBy: 'Tejas Sharma',
      },
    });
    createdTemplates[tpl.name] = saved.id;
  }

  const demoPasswordHash = await hashSecret('Abhyasika@2026');
  const ownerPinHash = await hashSecret('1234', env.OWNER_PIN_PEPPER);

  // Owner HQ account
  const ownerUser = await prisma.user.upsert({
    where: { phone: '+919820100001' },
    update: {},
    create: {
      fullName: 'Tejas Sharma',
      email: 'tejas.sharma@abhyasika.com',
      phone: '+919820100001',
      role: 'OWNER',
      branchId: mainBranch.id,
      passwordHash: demoPasswordHash,
      pinHash: ownerPinHash,
      twoFactorEnabled: true,
    },
  });

  // Shift Slots for Main Branch
  let morningShift = await prisma.shiftSlot.findFirst({
    where: { branchId: mainBranch.id, name: 'Shift 1 • Morning' },
  });
  if (!morningShift) {
    morningShift = await prisma.shiftSlot.create({
      data: {
        branchId: mainBranch.id,
        name: 'Shift 1 • Morning',
        startTime: '06:00 AM',
        endTime: '02:00 PM',
        maxCapacity: 120,
        leadStaffName: 'Rahul Sharma',
        isActive: true,
      },
    });
  }

  let eveningShift = await prisma.shiftSlot.findFirst({
    where: { branchId: mainBranch.id, name: 'Shift 2 • Evening' },
  });
  if (!eveningShift) {
    eveningShift = await prisma.shiftSlot.create({
      data: {
        branchId: mainBranch.id,
        name: 'Shift 2 • Evening',
        startTime: '02:00 PM',
        endTime: '10:00 PM',
        maxCapacity: 120,
        leadStaffName: 'Sneha Kulkarni',
        isActive: true,
      },
    });
  }

  let nightShift = await prisma.shiftSlot.findFirst({
    where: { branchId: mainBranch.id, name: 'Shift 3 • Night AC' },
  });
  if (!nightShift) {
    nightShift = await prisma.shiftSlot.create({
      data: {
        branchId: mainBranch.id,
        name: 'Shift 3 • Night AC',
        startTime: '10:00 PM',
        endTime: '06:00 AM',
        maxCapacity: 60,
        leadStaffName: 'Manoj Pawar',
        isActive: true,
      },
    });
  }

  // Membership Plans
  let monthlyAcPlan = await prisma.membershipPlan.findFirst({
    where: { branchId: mainBranch.id, name: 'Reserved Desk Monthly AC' },
  });
  if (!monthlyAcPlan) {
    monthlyAcPlan = await prisma.membershipPlan.create({
      data: {
        branchId: mainBranch.id,
        name: 'Reserved Desk Monthly AC',
        categoryLabel: 'Most Popular • Hall A & Cabin',
        durationDays: 30,
        priceInr: 3000,
        amenities: ['Dedicated AC Pod', 'Individual Power Outlet', 'High-Speed Fiber'],
        isActive: true,
      },
    });
    await prisma.membershipPlan.createMany({
      data: [
        {
          branchId: mainBranch.id,
          name: 'Standard Monthly Desk',
          categoryLabel: 'General Reading Hall',
          durationDays: 30,
          priceInr: 2200,
          amenities: ['Flexible Shift Desk', 'Filtered Drinking Water', 'Wi-Fi 6'],
          isActive: true,
        },
        {
          branchId: mainBranch.id,
          name: 'Full Day Quiet Pass',
          categoryLabel: '16-Hour Unlimited Access',
          durationDays: 30,
          priceInr: 4200,
          amenities: ['Silent Cubicle', '06 AM – 10 PM Window', 'Locker Priority'],
          isActive: true,
        },
      ],
    });
  }

  // Staff Accounts + Profiles
  const rahulUser = await prisma.user.upsert({
    where: { phone: '+919820100002' },
    update: {},
    create: {
      fullName: 'Rahul Sharma',
      email: 'rahul.desk@abhyasika.com',
      phone: '+919820100002',
      role: 'STAFF',
      branchId: mainBranch.id,
      roleTemplateId: createdTemplates['Front Desk Lead'],
      passwordHash: demoPasswordHash,
    },
  });

  await prisma.staffProfile.upsert({
    where: { userId: rahulUser.id },
    update: {},
    create: {
      userId: rahulUser.id,
      branchId: mainBranch.id,
      empCode: 'EMP-101',
      roleTitle: 'Front Desk Lead',
      roleCategory: 'front-desk',
      terminalLabel: 'Desk #01 • Main Gate',
      shiftSlotId: morningShift.id,
      dutyStatus: 'ON_DUTY',
      monthlySalary: 22000,
      attendanceDays: '24/24 days',
      permissions: { collectFees: true, assignSeats: true, manualOverride: true, viewReports: true },
    },
  });

  const snehaStaffUser = await prisma.user.upsert({
    where: { phone: '+919823011403' },
    update: {},
    create: {
      fullName: 'Sneha Kulkarni',
      email: 'sneha.staff@abhyasika.com',
      phone: '+919823011403',
      role: 'STAFF',
      branchId: fcBranch.id,
      roleTemplateId: createdTemplates['Floor Operations Supervisor'],
      passwordHash: demoPasswordHash,
    },
  });

  await prisma.staffProfile.upsert({
    where: { userId: snehaStaffUser.id },
    update: {},
    create: {
      userId: snehaStaffUser.id,
      branchId: fcBranch.id,
      empCode: 'EMP-102',
      roleTitle: 'Floor Operations Supervisor',
      roleCategory: 'supervisor',
      terminalLabel: 'FC Road Desk #01',
      shiftSlotId: eveningShift.id,
      dutyStatus: 'ON_DUTY',
      monthlySalary: 26000,
      attendanceDays: '23/24 days',
      permissions: { collectFees: true, assignSeats: true, manualOverride: true, viewReports: true },
    },
  });

  // Seats & Students
  const seatsToSeed = [
    { code: 'A-12', hallName: 'Study Hall A', status: 'OCCUPIED' as const },
    { code: 'B-04', hallName: 'Study Hall B', status: 'OCCUPIED' as const },
    { code: 'C-08', hallName: 'Silent Cubicles', status: 'OCCUPIED' as const },
    { code: 'C-19', hallName: 'Silent Cubicles', status: 'OCCUPIED' as const },
  ];
  const seatMap: Record<string, string> = {};
  for (const s of seatsToSeed) {
    const seat = await prisma.seat.upsert({
      where: { branchId_code: { branchId: mainBranch.id, code: s.code } },
      update: {},
      create: { branchId: mainBranch.id, ...s },
    });
    seatMap[s.code] = seat.id;
  }

  const studentSeeds = [
    {
      phone: '+919820144521',
      email: 'aarav.patel@abhyasika.com',
      fullName: 'Aarav Patel',
      studentCode: 'STU-1024',
      seatCode: 'A-12',
      examGoal: 'UPSC Civil Services',
    },
    {
      phone: '+919820144522',
      email: 'sneha.joshi@abhyasika.com',
      fullName: 'Sneha Joshi',
      studentCode: 'AMS-00126',
      seatCode: 'C-08',
      examGoal: 'MPSC Gazetted',
    },
    {
      phone: '+919820144523',
      email: 'kiran.patil@abhyasika.com',
      fullName: 'Kiran Patil',
      studentCode: 'STU-1071',
      seatCode: 'C-19',
      examGoal: 'CA Final',
    },
  ];

  const studentProfiles: Record<string, string> = {};
  for (const st of studentSeeds) {
    const u = await prisma.user.upsert({
      where: { phone: st.phone },
      update: {},
      create: {
        fullName: st.fullName,
        email: st.email,
        phone: st.phone,
        role: 'STUDENT',
        branchId: mainBranch.id,
        passwordHash: demoPasswordHash,
      },
    });
    const prof = await prisma.studentProfile.upsert({
      where: { userId: u.id },
      update: {},
      create: {
        userId: u.id,
        branchId: mainBranch.id,
        studentCode: st.studentCode,
        examGoal: st.examGoal,
        govtIdLast4: '8841',
        seatId: seatMap[st.seatCode],
        status: 'ACTIVE',
      },
    });
    studentProfiles[st.studentCode] = prof.id;
  }

  // Admissions (if empty)
  if ((await prisma.admission.count()) === 0) {
    const now = new Date();
    const nextMonth = new Date(now.getTime() + 25 * 86400000);
    await prisma.admission.createMany({
      data: [
        {
          studentId: studentProfiles['STU-1024'],
          planId: monthlyAcPlan.id,
          shiftId: morningShift.id,
          startDate: now,
          endDate: nextMonth,
          isCurrent: true,
        },
        {
          studentId: studentProfiles['AMS-00126'],
          planId: monthlyAcPlan.id,
          shiftId: morningShift.id,
          startDate: now,
          endDate: nextMonth,
          isCurrent: true,
        },
      ],
    });
  }

  // Invoices & Payments
  const inv1 = await prisma.invoice.upsert({
    where: { invoiceNumber: 'AMS-INV-101' },
    update: {},
    create: {
      invoiceNumber: 'AMS-INV-101',
      branchId: mainBranch.id,
      studentId: studentProfiles['STU-1024'],
      totalAmount: 3000,
      paidAmount: 3000,
      status: 'PAID',
      dueDate: new Date(),
    },
  });
  await prisma.invoice.upsert({
    where: { invoiceNumber: 'AMS-INV-118' },
    update: {},
    create: {
      invoiceNumber: 'AMS-INV-118',
      branchId: mainBranch.id,
      studentId: studentProfiles['STU-1071'],
      totalAmount: 2200,
      paidAmount: 0,
      status: 'OVERDUE',
      dueDate: new Date(Date.now() - 2 * 86400000),
    },
  });
  await prisma.invoice.upsert({
    where: { invoiceNumber: 'AMS-INV-124' },
    update: {},
    create: {
      invoiceNumber: 'AMS-INV-124',
      branchId: mainBranch.id,
      studentId: studentProfiles['AMS-00126'],
      totalAmount: 3000,
      paidAmount: 1500,
      status: 'PARTIAL',
      dueDate: new Date(Date.now() + 4 * 86400000),
    },
  });

  if ((await prisma.payment.count()) === 0) {
    await prisma.payment.create({
      data: {
        receiptNumber: 'RCP-2026-8841',
        invoiceId: inv1.id,
        amount: 3000,
        method: 'UPI',
        collectedById: ownerUser.id,
      },
    });
  }

  // Expenses
  if ((await prisma.expense.count()) === 0) {
    await prisma.expense.createMany({
      data: [
        {
          voucherCode: 'EXP-1048',
          branchId: mainBranch.id,
          title: 'MSEDCL Commercial Power & HVAC Meter',
          vendorName: 'MSEDCL Pune Urban',
          category: 'UTILITIES',
          amountInr: 18400,
          paymentMode: 'UPI',
          status: 'DUE',
          loggedById: ownerUser.id,
        },
        {
          voucherCode: 'EXP-1047',
          branchId: mainBranch.id,
          title: 'Monthly Hall Lease — Deccan Wing',
          vendorName: 'Deshmukh Properties LLP',
          category: 'RENT',
          amountInr: 45000,
          paymentMode: 'NEFT',
          status: 'PAID',
          loggedById: ownerUser.id,
        },
        {
          voucherCode: 'EXP-1046',
          branchId: fcBranch.id,
          title: 'Split AC Coil Wash & Gas Top-up',
          vendorName: 'CoolTech HVAC Services',
          category: 'MAINTENANCE',
          amountInr: 4250,
          paymentMode: 'UPI',
          status: 'PAID',
          loggedById: ownerUser.id,
        },
      ],
    });
  }

  // Attendance Logs
  if ((await prisma.attendanceLog.count()) === 0) {
    await prisma.attendanceLog.createMany({
      data: [
        {
          branchId: mainBranch.id,
          studentId: studentProfiles['STU-1024'],
          eventType: 'CHECK_IN',
          method: 'QR_SCANNER',
          gateLabel: 'QR Scanner #01',
          shiftLabel: 'Morning Shift (06:00 AM – 12:00 PM)',
          seatCode: 'A-12 (Hall A)',
          statusLabel: 'PRESENT',
          durationLabel: '3h 56m',
        },
        {
          branchId: mainBranch.id,
          studentId: studentProfiles['AMS-00126'],
          eventType: 'CHECK_IN',
          method: 'TURNSTILE',
          gateLabel: 'Turnstile #02',
          shiftLabel: 'Morning Shift (06:00 AM – 12:00 PM)',
          seatCode: 'C-08',
          statusLabel: 'IN_HALL',
          durationLabel: 'Active in Hall',
        },
      ],
    });
  }

  // Student Requests (for Owner Approvals)
  if ((await prisma.studentRequest.count()) === 0) {
    await prisma.studentRequest.createMany({
      data: [
        {
          requestCode: '#SR-88',
          branchId: mainBranch.id,
          studentId: studentProfiles['STU-1024'],
          type: 'SEAT_CHANGE',
          status: 'PENDING',
          currentSeat: 'D-11',
          targetSeat: 'B-04',
          reason: 'Quiet study corner transfer requested for UPSC mains prep',
        },
        {
          requestCode: '#LR-12',
          branchId: fcBranch.id,
          studentId: studentProfiles['AMS-00126'],
          type: 'LOCKER_REQUEST',
          status: 'PENDING',
          targetSeat: 'L-08',
          reason: 'Upper tier locker allocation requested with ₹500 UPI deposit',
        },
      ],
    });
  }

  // Reminder Notices
  if ((await prisma.reminderNotice.count()) === 0) {
    await prisma.reminderNotice.createMany({
      data: [
        {
          branchId: mainBranch.id,
          studentName: 'Aarav Patel',
          studentCode: 'STU-1024',
          deskCode: 'A-12',
          location: 'Ground Floor • Hall A',
          shiftLabel: 'Morning (06:00–12:00)',
          category: 'RENEWAL',
          status: 'DUE_SOON',
          title: 'Membership Renewal Due in 2 Days',
          message: 'Monthly AC Study Space renewal upcoming for Desk A-12.',
          dueDateText: 'Expires in 2 days',
          planOrInv: 'Reserved Desk Monthly AC',
          amountInr: 3000,
        },
        {
          branchId: mainBranch.id,
          studentName: 'Kiran Patil',
          studentCode: 'STU-1071',
          deskCode: 'C-19',
          location: '1st Floor • Silent Zone',
          shiftLabel: 'Evening (02:00–08:00)',
          category: 'FEE_DUE',
          status: 'OVERDUE',
          title: 'Overdue Fee Invoice #AMS-INV-118',
          message: 'Invoice overdue by 2 days. Automatic SMS reminder queued.',
          dueDateText: 'Overdue by 2 days',
          planOrInv: '#AMS-INV-118',
          amountInr: 2200,
        },
      ],
    });
  }

  console.log('Seeded full PostgreSQL Owner dataset cleanly!');
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
