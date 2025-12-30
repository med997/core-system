-- DropIndex
DROP INDEX "businesses_company_id_key";

-- DropIndex
DROP INDEX "inv_categories_code_key";

-- DropIndex
DROP INDEX "inv_items_code_key";

-- DropIndex
DROP INDEX "inv_suppliers_code_key";

-- DropIndex
DROP INDEX "inv_units_code_key";

-- DropIndex
DROP INDEX "inv_warehouses_code_key";

-- AlterTable
ALTER TABLE "assets" ADD COLUMN     "accumulated_depreciation" DECIMAL(15,2) DEFAULT 0,
ADD COLUMN     "barcode" VARCHAR(100),
ADD COLUMN     "condition" VARCHAR(20) DEFAULT 'good',
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "current_value" DECIMAL(15,2),
ADD COLUMN     "custodian_id" UUID,
ADD COLUMN     "deleted_at" TIMESTAMP(3),
ADD COLUMN     "depreciation_method" VARCHAR(50),
ADD COLUMN     "depreciation_start_date" DATE,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "disposal_date" DATE,
ADD COLUMN     "disposal_reason" TEXT,
ADD COLUMN     "disposal_value" DECIMAL(15,2),
ADD COLUMN     "installation_cost" DECIMAL(15,2),
ADD COLUMN     "last_maintenance_date" DATE,
ADD COLUMN     "location" VARCHAR(255),
ADD COLUMN     "location_lat" DECIMAL(10,8),
ADD COLUMN     "location_lng" DECIMAL(11,8),
ADD COLUMN     "manufacturer" VARCHAR(255),
ADD COLUMN     "model" VARCHAR(255),
ADD COLUMN     "monthly_depreciation" DECIMAL(15,2),
ADD COLUMN     "purchase_date" DATE,
ADD COLUMN     "reference_id" UUID,
ADD COLUMN     "reference_type" VARCHAR(50),
ADD COLUMN     "salvage_value" DECIMAL(15,2),
ADD COLUMN     "serial_number" VARCHAR(100),
ADD COLUMN     "status" VARCHAR(20) NOT NULL DEFAULT 'active',
ADD COLUMN     "total_cost" DECIMAL(15,2),
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "useful_life_months" INTEGER,
ADD COLUMN     "warranty_end" DATE,
ADD COLUMN     "warranty_start" DATE;

-- AlterTable
ALTER TABLE "branches" DROP COLUMN "company_id",
ALTER COLUMN "business_id" SET NOT NULL;

-- AlterTable
ALTER TABLE "businesses" DROP COLUMN "company_id",
ALTER COLUMN "country" SET NOT NULL,
ALTER COLUMN "fiscal_year_start" SET NOT NULL,
ALTER COLUMN "default_currency" SET NOT NULL,
ALTER COLUMN "timezone" SET NOT NULL,
ALTER COLUMN "is_active" SET NOT NULL;

-- AlterTable
ALTER TABLE "contractors" ADD COLUMN     "address" TEXT,
ADD COLUMN     "bank_account" VARCHAR(50),
ADD COLUMN     "contact_person" VARCHAR(255),
ADD COLUMN     "contractor_code" VARCHAR(20),
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "email" VARCHAR(255),
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "phone" VARCHAR(20),
ADD COLUMN     "rating" DECIMAL(3,2) DEFAULT 0,
ADD COLUMN     "specializations" JSONB DEFAULT '[]',
ADD COLUMN     "status" VARCHAR(20) DEFAULT 'active',
ADD COLUMN     "tax_number" VARCHAR(50),
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "inv_goods_received_notes" ALTER COLUMN "business_id" SET NOT NULL;

-- AlterTable
ALTER TABLE "inv_purchase_invoices" ALTER COLUMN "business_id" SET NOT NULL;

-- AlterTable
ALTER TABLE "inv_purchase_orders" ALTER COLUMN "business_id" SET NOT NULL;

-- AlterTable
ALTER TABLE "inv_purchase_requests" ALTER COLUMN "business_id" SET NOT NULL;

-- AlterTable
ALTER TABLE "maintenance_requests" ADD COLUMN     "actual_completion" TIMESTAMP(3),
ADD COLUMN     "assigned_to" UUID,
ADD COLUMN     "attachments" JSONB DEFAULT '[]',
ADD COLUMN     "business_id" UUID,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "estimated_completion" TIMESTAMP(3),
ADD COLUMN     "location" VARCHAR(255),
ADD COLUMN     "priority" VARCHAR(20) DEFAULT 'medium',
ADD COLUMN     "reported_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "reported_by" UUID,
ADD COLUMN     "request_type" VARCHAR(50),
ADD COLUMN     "resolution" TEXT,
ADD COLUMN     "root_cause" TEXT,
ADD COLUMN     "status" VARCHAR(20) DEFAULT 'new',
ADD COLUMN     "team_id" UUID,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "work_orders" ADD COLUMN     "action_taken" TEXT,
ADD COLUMN     "actual_cost" DECIMAL(15,2),
ADD COLUMN     "actual_end" TIMESTAMP(3),
ADD COLUMN     "actual_hours" DECIMAL(5,2),
ADD COLUMN     "actual_start" TIMESTAMP(3),
ADD COLUMN     "approved_at" TIMESTAMP(3),
ADD COLUMN     "approved_by" UUID,
ADD COLUMN     "closed_at" TIMESTAMP(3),
ADD COLUMN     "closed_by" UUID,
ADD COLUMN     "condition_after" VARCHAR(20),
ADD COLUMN     "contractor_id" UUID,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "estimated_cost" DECIMAL(15,2),
ADD COLUMN     "estimated_hours" DECIMAL(5,2),
ADD COLUMN     "instructions" TEXT,
ADD COLUMN     "labor_cost" DECIMAL(15,2) DEFAULT 0,
ADD COLUMN     "materials_cost" DECIMAL(15,2) DEFAULT 0,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "order_type" VARCHAR(50),
ADD COLUMN     "priority" VARCHAR(20) DEFAULT 'medium',
ADD COLUMN     "root_cause" TEXT,
ADD COLUMN     "scheduled_end" TIMESTAMP(3),
ADD COLUMN     "scheduled_start" TIMESTAMP(3),
ADD COLUMN     "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
ADD COLUMN     "title" VARCHAR(255),
ADD COLUMN     "total_cost" DECIMAL(15,2) DEFAULT 0,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "work_order_number" VARCHAR(50);

-- DropTable
DROP TABLE "companies";

-- CreateIndex
CREATE INDEX "assets_business_id_idx" ON "assets"("business_id");

-- CreateIndex
CREATE INDEX "assets_station_id_idx" ON "assets"("station_id");

-- CreateIndex
CREATE INDEX "assets_status_idx" ON "assets"("status");

-- CreateIndex
CREATE INDEX "assets_reference_type_reference_id_idx" ON "assets"("reference_type", "reference_id");

-- CreateIndex
CREATE UNIQUE INDEX "assets_business_id_asset_code_key" ON "assets"("business_id", "asset_code");

-- CreateIndex
CREATE INDEX "contractors_business_id_idx" ON "contractors"("business_id");

-- CreateIndex
CREATE INDEX "customers_business_id_idx" ON "customers"("business_id");

-- CreateIndex
CREATE INDEX "maintenance_requests_business_id_idx" ON "maintenance_requests"("business_id");

-- CreateIndex
CREATE INDEX "maintenance_requests_station_id_idx" ON "maintenance_requests"("station_id");

-- CreateIndex
CREATE INDEX "maintenance_requests_asset_id_idx" ON "maintenance_requests"("asset_id");

-- CreateIndex
CREATE INDEX "maintenance_requests_status_idx" ON "maintenance_requests"("status");

-- CreateIndex
CREATE UNIQUE INDEX "maintenance_requests_request_number_key" ON "maintenance_requests"("request_number");

-- CreateIndex
CREATE INDEX "spare_parts_business_id_idx" ON "spare_parts"("business_id");

-- CreateIndex
CREATE UNIQUE INDEX "spare_parts_business_id_part_code_key" ON "spare_parts"("business_id", "part_code");

-- CreateIndex
CREATE INDEX "technicians_business_id_idx" ON "technicians"("business_id");

-- CreateIndex
CREATE UNIQUE INDEX "technicians_business_id_code_key" ON "technicians"("business_id", "code");

-- CreateIndex
CREATE INDEX "work_orders_business_id_idx" ON "work_orders"("business_id");

-- CreateIndex
CREATE INDEX "work_orders_station_id_idx" ON "work_orders"("station_id");

-- CreateIndex
CREATE INDEX "work_orders_request_id_idx" ON "work_orders"("request_id");

-- CreateIndex
CREATE INDEX "work_orders_asset_id_idx" ON "work_orders"("asset_id");

-- CreateIndex
CREATE INDEX "work_orders_technician_id_idx" ON "work_orders"("technician_id");

-- CreateIndex
CREATE INDEX "work_orders_status_idx" ON "work_orders"("status");

-- CreateIndex
CREATE UNIQUE INDEX "work_orders_work_order_number_key" ON "work_orders"("work_order_number");

-- AddForeignKey
ALTER TABLE "cost_centers" ADD CONSTRAINT "cost_centers_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_requests" ADD CONSTRAINT "maintenance_requests_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_orders" ADD CONSTRAINT "work_orders_contractor_id_fkey" FOREIGN KEY ("contractor_id") REFERENCES "contractors"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_requests" ADD CONSTRAINT "inv_purchase_requests_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_requests" ADD CONSTRAINT "inv_purchase_requests_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_orders" ADD CONSTRAINT "inv_purchase_orders_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_orders" ADD CONSTRAINT "inv_purchase_orders_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_goods_received_notes" ADD CONSTRAINT "inv_goods_received_notes_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_goods_received_notes" ADD CONSTRAINT "inv_goods_received_notes_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_invoices" ADD CONSTRAINT "inv_purchase_invoices_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_invoices" ADD CONSTRAINT "inv_purchase_invoices_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collectors" ADD CONSTRAINT "collectors_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collector_submissions" ADD CONSTRAINT "collector_submissions_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "financial_custodies" ADD CONSTRAINT "financial_custodies_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "branches" ADD CONSTRAINT "branches_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "idx_inv_categories_business_id" RENAME TO "inv_categories_business_id_idx";

-- RenameIndex
ALTER INDEX "idx_inv_items_business_id" RENAME TO "inv_items_business_id_idx";

-- RenameIndex
ALTER INDEX "idx_inv_suppliers_business_id" RENAME TO "inv_suppliers_business_id_idx";

-- RenameIndex
ALTER INDEX "idx_inv_units_business_id" RENAME TO "inv_units_business_id_idx";

-- RenameIndex
ALTER INDEX "idx_inv_warehouses_branch_id" RENAME TO "inv_warehouses_branch_id_idx";

-- RenameIndex
ALTER INDEX "idx_inv_warehouses_business_id" RENAME TO "inv_warehouses_business_id_idx";

-- RenameIndex
ALTER INDEX "idx_inv_warehouses_station_id" RENAME TO "inv_warehouses_station_id_idx";

