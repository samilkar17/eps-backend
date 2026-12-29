-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "affiliates" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "birth_date" DATE NOT NULL,

    CONSTRAINT "affiliates_pkey" PRIMARY KEY ("id")
);
