-- AlterTable
ALTER TABLE "Locker" ADD COLUMN     "validUntil" TEXT;

-- CreateTable
CREATE TABLE "StaffAlert" (
    "id" UUID NOT NULL,
    "branchId" UUID NOT NULL,
    "category" TEXT NOT NULL,
    "priority" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "contextChip" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "isUnread" BOOLEAN NOT NULL DEFAULT true,
    "isSnoozed" BOOLEAN NOT NULL DEFAULT false,
    "isCompleted" BOOLEAN NOT NULL DEFAULT false,
    "primaryActionLabel" TEXT NOT NULL DEFAULT 'Review',
    "targetNav" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StaffAlert_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StaffAlert_branchId_isCompleted_createdAt_idx" ON "StaffAlert"("branchId", "isCompleted", "createdAt");

-- AddForeignKey
ALTER TABLE "StaffAlert" ADD CONSTRAINT "StaffAlert_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE CASCADE ON UPDATE CASCADE;
