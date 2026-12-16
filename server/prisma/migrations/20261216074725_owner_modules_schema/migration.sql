-- AlterTable
ALTER TABLE "AttendanceLog" ADD COLUMN     "checkOutAt" TIMESTAMP(3),
ADD COLUMN     "durationLabel" TEXT,
ADD COLUMN     "seatCode" TEXT,
ADD COLUMN     "shiftLabel" TEXT,
ADD COLUMN     "statusLabel" TEXT;

-- AlterTable
ALTER TABLE "Branch" ADD COLUMN     "lockerCapacity" INTEGER NOT NULL DEFAULT 24,
ADD COLUMN     "managerName" TEXT NOT NULL DEFAULT 'Branch Coordinator',
ADD COLUMN     "seatCapacity" INTEGER NOT NULL DEFAULT 120;

-- AlterTable
ALTER TABLE "RolePermissionTemplate" ADD COLUMN     "description" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "ShiftSlot" ADD COLUMN     "leadStaffName" TEXT NOT NULL DEFAULT 'Front Desk Staff';

-- CreateTable
CREATE TABLE "FeePolicy" (
    "id" UUID NOT NULL,
    "branchId" UUID NOT NULL,
    "securityDeposit" INTEGER NOT NULL DEFAULT 1000,
    "registrationFee" INTEGER NOT NULL DEFAULT 250,
    "gracePeriodDays" INTEGER NOT NULL DEFAULT 3,
    "latePenaltyPerDay" INTEGER NOT NULL DEFAULT 50,
    "annualDiscountPercent" INTEGER NOT NULL DEFAULT 10,
    "gstEnabled" BOOLEAN NOT NULL DEFAULT true,
    "gstPercent" INTEGER NOT NULL DEFAULT 18,
    "autoSmsReminderHours" INTEGER NOT NULL DEFAULT 48,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FeePolicy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StaffProfile" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "branchId" UUID NOT NULL,
    "empCode" TEXT NOT NULL,
    "roleTitle" TEXT NOT NULL,
    "roleCategory" TEXT NOT NULL,
    "terminalLabel" TEXT NOT NULL DEFAULT 'Desk #01 • Main Gate',
    "shiftSlotId" UUID,
    "dutyStatus" TEXT NOT NULL DEFAULT 'ON_DUTY',
    "monthlySalary" INTEGER NOT NULL DEFAULT 18000,
    "attendanceDays" TEXT NOT NULL DEFAULT '24/24 days',
    "permissions" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StaffProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReminderNotice" (
    "id" UUID NOT NULL,
    "branchId" UUID NOT NULL,
    "studentName" TEXT NOT NULL,
    "studentCode" TEXT NOT NULL,
    "deskCode" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "shiftLabel" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "dueDateText" TEXT NOT NULL,
    "planOrInv" TEXT NOT NULL,
    "amountInr" INTEGER NOT NULL,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReminderNotice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FeePolicy_branchId_key" ON "FeePolicy"("branchId");

-- CreateIndex
CREATE UNIQUE INDEX "StaffProfile_userId_key" ON "StaffProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "StaffProfile_empCode_key" ON "StaffProfile"("empCode");

-- CreateIndex
CREATE INDEX "StaffProfile_branchId_roleCategory_idx" ON "StaffProfile"("branchId", "roleCategory");

-- CreateIndex
CREATE INDEX "ReminderNotice_branchId_status_idx" ON "ReminderNotice"("branchId", "status");

-- AddForeignKey
ALTER TABLE "FeePolicy" ADD CONSTRAINT "FeePolicy_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StaffProfile" ADD CONSTRAINT "StaffProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StaffProfile" ADD CONSTRAINT "StaffProfile_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StaffProfile" ADD CONSTRAINT "StaffProfile_shiftSlotId_fkey" FOREIGN KEY ("shiftSlotId") REFERENCES "ShiftSlot"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReminderNotice" ADD CONSTRAINT "ReminderNotice_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE CASCADE ON UPDATE CASCADE;
