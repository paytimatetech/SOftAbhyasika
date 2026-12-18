-- AlterTable
ALTER TABLE "User" ADD COLUMN "supabaseUid" TEXT;
ALTER TABLE "User" ALTER COLUMN "passwordHash" SET DEFAULT 'SUPABASE_MANAGED';

-- CreateIndex
CREATE UNIQUE INDEX "User_supabaseUid_key" ON "User"("supabaseUid");
