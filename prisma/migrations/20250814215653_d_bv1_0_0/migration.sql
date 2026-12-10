-- AlterTable
ALTER TABLE "public"."Admin" ADD COLUMN     "verificationExpiry" TIMESTAMP(3),
ADD COLUMN     "verificationToken" TEXT;
