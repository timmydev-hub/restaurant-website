-- CreateEnum
CREATE TYPE "public"."ContactStatus" AS ENUM ('RESOLVED', 'UNRESOLVED');

-- AlterTable
ALTER TABLE "public"."Contact" ADD COLUMN     "status" "public"."ContactStatus" NOT NULL DEFAULT 'UNRESOLVED';
