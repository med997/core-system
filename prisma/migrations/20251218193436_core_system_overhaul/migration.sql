/*
  Warnings:

  - You are about to drop the column `business_id` on the `core_accounts` table. All the data in the column will be lost.
  - You are about to drop the column `is_parent` on the `core_accounts` table. All the data in the column will be lost.
  - You are about to drop the column `system_account` on the `core_accounts` table. All the data in the column will be lost.
  - You are about to alter the column `name` on the `core_accounts` table. The data in that column could be lost. The data in that column will be cast from `VarChar(255)` to `VarChar(200)`.
  - You are about to drop the column `action` on the `core_permissions` table. All the data in the column will be lost.
  - You are about to drop the column `business_id` on the `core_roles` table. All the data in the column will be lost.
  - You are about to drop the column `business_id` on the `core_users` table. All the data in the column will be lost.
  - You are about to drop the column `is_owner` on the `core_users` table. All the data in the column will be lost.
  - You are about to drop the column `last_login` on the `core_users` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `core_users` table. All the data in the column will be lost.
  - You are about to drop the column `scope_ids` on the `core_users` table. All the data in the column will be lost.
  - You are about to drop the column `scope_type` on the `core_users` table. All the data in the column will be lost.
  - You are about to drop the `businesses` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `core_user_roles` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `financial_entities` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `journal_entries` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `journal_entry_lines` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `stations` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[code]` on the table `core_accounts` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[code]` on the table `core_permissions` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[code]` on the table `core_roles` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[username]` on the table `core_users` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `updated_at` to the `core_accounts` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `type` on the `core_accounts` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `nature` on the `core_accounts` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `code` to the `core_permissions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `code` to the `core_roles` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `core_roles` table without a default value. This is not possible if the table is not empty.
  - Added the required column `first_name` to the `core_users` table without a default value. This is not possible if the table is not empty.
  - Added the required column `last_name` to the `core_users` table without a default value. This is not possible if the table is not empty.
  - Added the required column `role_id` to the `core_users` table without a default value. This is not possible if the table is not empty.
  - Added the required column `username` to the `core_users` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "core_role_permissions" DROP CONSTRAINT "core_role_permissions_permission_id_fkey";

-- DropForeignKey
ALTER TABLE "core_role_permissions" DROP CONSTRAINT "core_role_permissions_role_id_fkey";

-- DropForeignKey
ALTER TABLE "core_user_roles" DROP CONSTRAINT "core_user_roles_role_id_fkey";

-- DropForeignKey
ALTER TABLE "core_user_roles" DROP CONSTRAINT "core_user_roles_user_id_fkey";

-- DropForeignKey
ALTER TABLE "core_users" DROP CONSTRAINT "core_users_business_id_fkey";

-- DropForeignKey
ALTER TABLE "financial_entities" DROP CONSTRAINT "financial_entities_business_id_fkey";

-- DropForeignKey
ALTER TABLE "journal_entries" DROP CONSTRAINT "journal_entries_business_id_fkey";

-- DropForeignKey
ALTER TABLE "journal_entry_lines" DROP CONSTRAINT "journal_entry_lines_account_id_fkey";

-- DropForeignKey
ALTER TABLE "journal_entry_lines" DROP CONSTRAINT "journal_entry_lines_journal_entry_id_fkey";

-- DropForeignKey
ALTER TABLE "stations" DROP CONSTRAINT "stations_business_id_fkey";

-- AlterTable
ALTER TABLE "core_accounts" DROP COLUMN "business_id",
DROP COLUMN "is_parent",
DROP COLUMN "system_account",
ADD COLUMN     "current_balance" DECIMAL(15,2) NOT NULL DEFAULT 0,
ADD COLUMN     "is_clearing_account" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "is_postable" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "linked_permanent_account_id" UUID,
ADD COLUMN     "name_en" VARCHAR(200),
ADD COLUMN     "opening_balance" DECIMAL(15,2) NOT NULL DEFAULT 0,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "name" SET DATA TYPE VARCHAR(200),
DROP COLUMN "type",
ADD COLUMN     "type" VARCHAR(20) NOT NULL,
DROP COLUMN "nature",
ADD COLUMN     "nature" VARCHAR(10) NOT NULL,
ALTER COLUMN "level" SET DEFAULT 1;

-- AlterTable
ALTER TABLE "core_permissions" DROP COLUMN "action",
ADD COLUMN     "code" VARCHAR(100) NOT NULL,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "name_en" VARCHAR(100);

-- AlterTable
ALTER TABLE "core_roles" DROP COLUMN "business_id",
ADD COLUMN     "code" VARCHAR(50) NOT NULL,
ADD COLUMN     "is_active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "name_en" VARCHAR(100),
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "core_users" DROP COLUMN "business_id",
DROP COLUMN "is_owner",
DROP COLUMN "last_login",
DROP COLUMN "name",
DROP COLUMN "scope_ids",
DROP COLUMN "scope_type",
ADD COLUMN     "avatar" VARCHAR(500),
ADD COLUMN     "deleted_at" TIMESTAMP(3),
ADD COLUMN     "email_verified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "first_name" VARCHAR(100) NOT NULL,
ADD COLUMN     "last_login_at" TIMESTAMP(3),
ADD COLUMN     "last_name" VARCHAR(100) NOT NULL,
ADD COLUMN     "organization_id" UUID,
ADD COLUMN     "role_id" UUID NOT NULL,
ADD COLUMN     "username" VARCHAR(50) NOT NULL;

-- DropTable
DROP TABLE "businesses";

-- DropTable
DROP TABLE "core_user_roles";

-- DropTable
DROP TABLE "financial_entities";

-- DropTable
DROP TABLE "journal_entries";

-- DropTable
DROP TABLE "journal_entry_lines";

-- DropTable
DROP TABLE "stations";

-- DropEnum
DROP TYPE "account_nature";

-- DropEnum
DROP TYPE "account_type";

-- DropEnum
DROP TYPE "financial_entity_type";

-- DropEnum
DROP TYPE "journal_entry_status";

-- DropEnum
DROP TYPE "scope_type";

-- DropEnum
DROP TYPE "station_type";

-- CreateTable
CREATE TABLE "core_sessions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token" VARCHAR(500) NOT NULL,
    "refresh_token" VARCHAR(500),
    "ip_address" VARCHAR(50),
    "user_agent" TEXT,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "core_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "core_organizations" (
    "id" UUID NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "name_en" VARCHAR(200),
    "type" VARCHAR(50) NOT NULL,
    "parent_id" UUID,
    "address" TEXT,
    "phone" VARCHAR(20),
    "email" VARCHAR(255),
    "latitude" DECIMAL(10,8),
    "longitude" DECIMAL(11,8),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "core_organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "core_journal_entries" (
    "id" UUID NOT NULL,
    "entry_number" VARCHAR(50) NOT NULL,
    "entry_date" DATE NOT NULL,
    "posting_date" DATE,
    "type" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "reference_type" VARCHAR(50),
    "reference_id" UUID,
    "reference_number" VARCHAR(50),
    "total_debit" DECIMAL(15,2) NOT NULL,
    "total_credit" DECIMAL(15,2) NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
    "created_by" UUID NOT NULL,
    "approved_by" UUID,
    "approved_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "core_journal_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "core_journal_lines" (
    "id" UUID NOT NULL,
    "journal_id" UUID NOT NULL,
    "account_id" UUID NOT NULL,
    "description" VARCHAR(500),
    "debit" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "credit" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "cost_center_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "core_journal_lines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "core_cost_centers" (
    "id" UUID NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "name_en" VARCHAR(200),
    "type" VARCHAR(50) NOT NULL,
    "parent_id" UUID,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "core_cost_centers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "core_fiscal_periods" (
    "id" UUID NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "quarter" INTEGER NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'open',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "core_fiscal_periods_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "core_settings" (
    "id" UUID NOT NULL,
    "key" VARCHAR(100) NOT NULL,
    "value" TEXT NOT NULL,
    "type" VARCHAR(20) NOT NULL DEFAULT 'string',
    "module" VARCHAR(50) NOT NULL DEFAULT 'general',
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "core_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_transactions" (
    "id" UUID NOT NULL,
    "transaction_date" DATE NOT NULL,
    "amount" DECIMAL(15,2) NOT NULL,
    "description" TEXT,
    "reference_number" VARCHAR(50),
    "debit_clearing_account_id" UUID NOT NULL,
    "credit_clearing_account_id" UUID NOT NULL,
    "reconciliation_status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "reconciliation_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "daily_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flexible_reconciliation_groups" (
    "id" UUID NOT NULL,
    "session_id" UUID,
    "total_debit" DECIMAL(15,2) NOT NULL,
    "total_credit" DECIMAL(15,2) NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reconciled_at" TIMESTAMP(3),
    "reconciled_by" UUID,
    "notes" TEXT,

    CONSTRAINT "flexible_reconciliation_groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_panel_layouts" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "layout_name" VARCHAR(100) NOT NULL,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "panels" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_panel_layouts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "core_sessions_token_key" ON "core_sessions"("token");

-- CreateIndex
CREATE INDEX "core_sessions_user_id_idx" ON "core_sessions"("user_id");

-- CreateIndex
CREATE INDEX "core_sessions_token_idx" ON "core_sessions"("token");

-- CreateIndex
CREATE UNIQUE INDEX "core_organizations_code_key" ON "core_organizations"("code");

-- CreateIndex
CREATE INDEX "core_organizations_parent_id_idx" ON "core_organizations"("parent_id");

-- CreateIndex
CREATE INDEX "core_organizations_type_idx" ON "core_organizations"("type");

-- CreateIndex
CREATE UNIQUE INDEX "core_journal_entries_entry_number_key" ON "core_journal_entries"("entry_number");

-- CreateIndex
CREATE INDEX "core_journal_entries_entry_date_idx" ON "core_journal_entries"("entry_date");

-- CreateIndex
CREATE INDEX "core_journal_entries_status_idx" ON "core_journal_entries"("status");

-- CreateIndex
CREATE INDEX "core_journal_entries_type_idx" ON "core_journal_entries"("type");

-- CreateIndex
CREATE INDEX "core_journal_lines_journal_id_idx" ON "core_journal_lines"("journal_id");

-- CreateIndex
CREATE INDEX "core_journal_lines_account_id_idx" ON "core_journal_lines"("account_id");

-- CreateIndex
CREATE UNIQUE INDEX "core_cost_centers_code_key" ON "core_cost_centers"("code");

-- CreateIndex
CREATE INDEX "core_cost_centers_parent_id_idx" ON "core_cost_centers"("parent_id");

-- CreateIndex
CREATE UNIQUE INDEX "core_fiscal_periods_code_key" ON "core_fiscal_periods"("code");

-- CreateIndex
CREATE UNIQUE INDEX "core_fiscal_periods_year_month_key" ON "core_fiscal_periods"("year", "month");

-- CreateIndex
CREATE UNIQUE INDEX "core_settings_key_key" ON "core_settings"("key");

-- CreateIndex
CREATE INDEX "core_settings_module_idx" ON "core_settings"("module");

-- CreateIndex
CREATE UNIQUE INDEX "user_panel_layouts_user_id_layout_name_key" ON "user_panel_layouts"("user_id", "layout_name");

-- CreateIndex
CREATE UNIQUE INDEX "core_accounts_code_key" ON "core_accounts"("code");

-- CreateIndex
CREATE INDEX "core_accounts_parent_id_idx" ON "core_accounts"("parent_id");

-- CreateIndex
CREATE INDEX "core_accounts_type_idx" ON "core_accounts"("type");

-- CreateIndex
CREATE INDEX "core_accounts_code_idx" ON "core_accounts"("code");

-- CreateIndex
CREATE UNIQUE INDEX "core_permissions_code_key" ON "core_permissions"("code");

-- CreateIndex
CREATE INDEX "core_permissions_module_idx" ON "core_permissions"("module");

-- CreateIndex
CREATE UNIQUE INDEX "core_roles_code_key" ON "core_roles"("code");

-- CreateIndex
CREATE UNIQUE INDEX "core_users_username_key" ON "core_users"("username");

-- CreateIndex
CREATE INDEX "core_users_email_idx" ON "core_users"("email");

-- CreateIndex
CREATE INDEX "core_users_role_id_idx" ON "core_users"("role_id");

-- CreateIndex
CREATE INDEX "core_users_organization_id_idx" ON "core_users"("organization_id");

-- AddForeignKey
ALTER TABLE "core_users" ADD CONSTRAINT "core_users_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "core_roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "core_users" ADD CONSTRAINT "core_users_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "core_organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "core_role_permissions" ADD CONSTRAINT "core_role_permissions_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "core_roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "core_role_permissions" ADD CONSTRAINT "core_role_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "core_permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "core_sessions" ADD CONSTRAINT "core_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "core_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "core_organizations" ADD CONSTRAINT "core_organizations_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "core_organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "core_accounts" ADD CONSTRAINT "core_accounts_linked_permanent_account_id_fkey" FOREIGN KEY ("linked_permanent_account_id") REFERENCES "core_accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "core_journal_lines" ADD CONSTRAINT "core_journal_lines_journal_id_fkey" FOREIGN KEY ("journal_id") REFERENCES "core_journal_entries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "core_journal_lines" ADD CONSTRAINT "core_journal_lines_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "core_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "core_journal_lines" ADD CONSTRAINT "core_journal_lines_cost_center_id_fkey" FOREIGN KEY ("cost_center_id") REFERENCES "core_cost_centers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "core_cost_centers" ADD CONSTRAINT "core_cost_centers_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "core_cost_centers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_transactions" ADD CONSTRAINT "daily_transactions_debit_clearing_account_id_fkey" FOREIGN KEY ("debit_clearing_account_id") REFERENCES "core_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_transactions" ADD CONSTRAINT "daily_transactions_credit_clearing_account_id_fkey" FOREIGN KEY ("credit_clearing_account_id") REFERENCES "core_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_transactions" ADD CONSTRAINT "daily_transactions_reconciliation_id_fkey" FOREIGN KEY ("reconciliation_id") REFERENCES "flexible_reconciliation_groups"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_panel_layouts" ADD CONSTRAINT "user_panel_layouts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "core_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
