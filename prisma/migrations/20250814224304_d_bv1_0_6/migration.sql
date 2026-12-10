/*
  Warnings:

  - Made the column `isVerified` on table `Admin` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "public"."Admin" ALTER COLUMN "isVerified" SET NOT NULL,
ALTER COLUMN "isVerified" SET DEFAULT false;
