/*
  Warnings:

  - You are about to drop the `_StationManager` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `core_accounts` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `core_cost_centers` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `core_fiscal_periods` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `core_journal_entries` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `core_journal_lines` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `core_organizations` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `core_permissions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `core_role_permissions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `core_roles` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `core_sessions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `core_settings` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `core_users` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_StationManager" DROP CONSTRAINT "_StationManager_A_fkey";

-- DropForeignKey
ALTER TABLE "_StationManager" DROP CONSTRAINT "_StationManager_B_fkey";

-- DropForeignKey
ALTER TABLE "core_accounts" DROP CONSTRAINT "core_accounts_linked_permanent_account_id_fkey";

-- DropForeignKey
ALTER TABLE "core_accounts" DROP CONSTRAINT "core_accounts_parent_id_fkey";

-- DropForeignKey
ALTER TABLE "core_cost_centers" DROP CONSTRAINT "core_cost_centers_parent_id_fkey";

-- DropForeignKey
ALTER TABLE "core_journal_lines" DROP CONSTRAINT "core_journal_lines_account_id_fkey";

-- DropForeignKey
ALTER TABLE "core_journal_lines" DROP CONSTRAINT "core_journal_lines_cost_center_id_fkey";

-- DropForeignKey
ALTER TABLE "core_journal_lines" DROP CONSTRAINT "core_journal_lines_journal_id_fkey";

-- DropForeignKey
ALTER TABLE "core_organizations" DROP CONSTRAINT "core_organizations_parent_id_fkey";

-- DropForeignKey
ALTER TABLE "core_role_permissions" DROP CONSTRAINT "core_role_permissions_permission_id_fkey";

-- DropForeignKey
ALTER TABLE "core_role_permissions" DROP CONSTRAINT "core_role_permissions_role_id_fkey";

-- DropForeignKey
ALTER TABLE "core_sessions" DROP CONSTRAINT "core_sessions_user_id_fkey";

-- DropForeignKey
ALTER TABLE "core_users" DROP CONSTRAINT "core_users_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "core_users" DROP CONSTRAINT "core_users_role_id_fkey";

-- DropForeignKey
ALTER TABLE "daily_transactions" DROP CONSTRAINT "daily_transactions_credit_clearing_account_id_fkey";

-- DropForeignKey
ALTER TABLE "daily_transactions" DROP CONSTRAINT "daily_transactions_debit_clearing_account_id_fkey";

-- DropForeignKey
ALTER TABLE "reconciliation_basket" DROP CONSTRAINT "reconciliation_basket_clearing_account_id_fkey";

-- DropForeignKey
ALTER TABLE "reconciliation_basket" DROP CONSTRAINT "reconciliation_basket_user_id_fkey";

-- DropForeignKey
ALTER TABLE "user_panel_layouts" DROP CONSTRAINT "user_panel_layouts_user_id_fkey";

-- DropTable
DROP TABLE "_StationManager";

-- DropTable
DROP TABLE "core_accounts";

-- DropTable
DROP TABLE "core_cost_centers";

-- DropTable
DROP TABLE "core_fiscal_periods";

-- DropTable
DROP TABLE "core_journal_entries";

-- DropTable
DROP TABLE "core_journal_lines";

-- DropTable
DROP TABLE "core_organizations";

-- DropTable
DROP TABLE "core_permissions";

-- DropTable
DROP TABLE "core_role_permissions";

-- DropTable
DROP TABLE "core_roles";

-- DropTable
DROP TABLE "core_sessions";

-- DropTable
DROP TABLE "core_settings";

-- DropTable
DROP TABLE "core_users";

-- CreateTable
CREATE TABLE "businesses" (
    "id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "logo" VARCHAR(500),
    "address" TEXT,
    "phone" VARCHAR(20),
    "email" VARCHAR(255),
    "tax_number" VARCHAR(50),
    "settings" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "businesses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stations" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "location" VARCHAR(255),
    "latitude" DECIMAL(10,8),
    "longitude" DECIMAL(11,8),
    "has_generators" BOOLEAN NOT NULL DEFAULT false,
    "has_solar" BOOLEAN NOT NULL DEFAULT false,
    "settings" JSONB,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings" (
    "id" UUID NOT NULL,
    "business_id" UUID,
    "station_id" UUID,
    "key" VARCHAR(100) NOT NULL,
    "value" JSONB NOT NULL,
    "category" VARCHAR(50) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "business_id" UUID,
    "name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(20),
    "username" VARCHAR(50) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "scope_type" VARCHAR(20),
    "scope_ids" JSONB,
    "is_owner" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_login" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles" (
    "id" UUID NOT NULL,
    "business_id" UUID,
    "code" VARCHAR(50),
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "is_system" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permissions" (
    "id" UUID NOT NULL,
    "module" VARCHAR(50) NOT NULL,
    "action" VARCHAR(50) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "code" VARCHAR(100),

    CONSTRAINT "permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "role_permissions" (
    "role_id" UUID NOT NULL,
    "permission_id" UUID NOT NULL,

    CONSTRAINT "role_permissions_pkey" PRIMARY KEY ("role_id","permission_id")
);

-- CreateTable
CREATE TABLE "user_roles" (
    "user_id" UUID NOT NULL,
    "role_id" UUID NOT NULL,

    CONSTRAINT "user_roles_pkey" PRIMARY KEY ("user_id","role_id")
);

-- CreateTable
CREATE TABLE "accounts" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "parent_id" UUID,
    "code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "type" VARCHAR(20) NOT NULL,
    "nature" VARCHAR(10) NOT NULL,
    "level" INTEGER NOT NULL DEFAULT 1,
    "is_parent" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "system_account" VARCHAR(50),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "is_clearing_account" BOOLEAN NOT NULL DEFAULT false,
    "linked_permanent_account_id" UUID,

    CONSTRAINT "accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journal_entries" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "station_id" UUID,
    "entry_number" VARCHAR(20) NOT NULL,
    "entry_date" DATE NOT NULL,
    "description" TEXT,
    "reference_type" VARCHAR(50),
    "reference_id" UUID,
    "source_system" VARCHAR(50),
    "total_debit" DECIMAL(15,2) NOT NULL,
    "total_credit" DECIMAL(15,2) NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
    "posted_by" UUID,
    "posted_at" TIMESTAMP(3),
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "journal_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journal_entry_lines" (
    "id" UUID NOT NULL,
    "journal_entry_id" UUID NOT NULL,
    "account_id" UUID NOT NULL,
    "debit" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "credit" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "description" TEXT,
    "cost_center_id" UUID,

    CONSTRAINT "journal_entry_lines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cost_centers" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "station_id" UUID,
    "code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "parent_id" UUID,

    CONSTRAINT "cost_centers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token" VARCHAR(500) NOT NULL,
    "refresh_token" VARCHAR(500),
    "ip_address" VARCHAR(50),
    "user_agent" TEXT,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "stations_business_id_idx" ON "stations"("business_id");

-- CreateIndex
CREATE UNIQUE INDEX "unique_setting_key" ON "settings"("business_id", "station_id", "key");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE INDEX "users_business_id_idx" ON "users"("business_id");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "roles_code_key" ON "roles"("code");

-- CreateIndex
CREATE UNIQUE INDEX "permissions_code_key" ON "permissions"("code");

-- CreateIndex
CREATE UNIQUE INDEX "unique_permission_action" ON "permissions"("module", "action");

-- CreateIndex
CREATE INDEX "accounts_parent_id_idx" ON "accounts"("parent_id");

-- CreateIndex
CREATE UNIQUE INDEX "unique_account_code_per_business" ON "accounts"("business_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "unique_entry_number_per_business" ON "journal_entries"("business_id", "entry_number");

-- CreateIndex
CREATE UNIQUE INDEX "unique_cost_center_code_per_business" ON "cost_centers"("business_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_token_key" ON "sessions"("token");

-- AddForeignKey
ALTER TABLE "stations" ADD CONSTRAINT "stations_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roles" ADD CONSTRAINT "roles_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_linked_permanent_account_id_fkey" FOREIGN KEY ("linked_permanent_account_id") REFERENCES "accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journal_entries" ADD CONSTRAINT "journal_entries_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journal_entries" ADD CONSTRAINT "journal_entries_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journal_entry_lines" ADD CONSTRAINT "journal_entry_lines_journal_entry_id_fkey" FOREIGN KEY ("journal_entry_id") REFERENCES "journal_entries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journal_entry_lines" ADD CONSTRAINT "journal_entry_lines_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journal_entry_lines" ADD CONSTRAINT "journal_entry_lines_cost_center_id_fkey" FOREIGN KEY ("cost_center_id") REFERENCES "cost_centers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cost_centers" ADD CONSTRAINT "cost_centers_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "cost_centers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cost_centers" ADD CONSTRAINT "cost_centers_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_transactions" ADD CONSTRAINT "daily_transactions_debit_clearing_account_id_fkey" FOREIGN KEY ("debit_clearing_account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_transactions" ADD CONSTRAINT "daily_transactions_credit_clearing_account_id_fkey" FOREIGN KEY ("credit_clearing_account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reconciliation_basket" ADD CONSTRAINT "reconciliation_basket_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reconciliation_basket" ADD CONSTRAINT "reconciliation_basket_clearing_account_id_fkey" FOREIGN KEY ("clearing_account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_panel_layouts" ADD CONSTRAINT "user_panel_layouts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
