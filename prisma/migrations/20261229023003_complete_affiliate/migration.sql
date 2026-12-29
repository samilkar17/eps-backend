/*
  Warnings:

  - A unique constraint covering the columns `[document_type,document_number]` on the table `affiliates` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `document_number` to the `affiliates` table without a default value. This is not possible if the table is not empty.
  - Added the required column `document_type` to the `affiliates` table without a default value. This is not possible if the table is not empty.
  - Added the required column `phone` to the `affiliates` table without a default value. This is not possible if the table is not empty.
  - Added the required column `status` to the `affiliates` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('CC', 'TI', 'CE', 'PA');

-- CreateEnum
CREATE TYPE "affiliates_status" AS ENUM ('activo', 'inactivo');

-- AlterTable
ALTER TABLE "affiliates" ADD COLUMN     "document_number" TEXT NOT NULL,
ADD COLUMN     "document_type" "DocumentType" NOT NULL,
ADD COLUMN     "email" TEXT,
ADD COLUMN     "phone" TEXT NOT NULL,
ADD COLUMN     "status" "affiliates_status" NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "affiliates_document_type_document_number_key" ON "affiliates"("document_type", "document_number");
