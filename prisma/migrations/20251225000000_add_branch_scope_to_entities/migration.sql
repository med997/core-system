-- Add branchId to inventory purchase entities
ALTER TABLE "inv_purchase_requests" 
  ADD COLUMN "business_id" UUID,
  ADD COLUMN "branch_id" UUID;

ALTER TABLE "inv_purchase_orders" 
  ADD COLUMN "business_id" UUID,
  ADD COLUMN "branch_id" UUID;

ALTER TABLE "inv_goods_received_notes" 
  ADD COLUMN "business_id" UUID,
  ADD COLUMN "branch_id" UUID;

ALTER TABLE "inv_purchase_invoices" 
  ADD COLUMN "business_id" UUID,
  ADD COLUMN "branch_id" UUID;

-- Add branchId to collection entities
ALTER TABLE "collectors" 
  ADD COLUMN "branch_id" UUID;

ALTER TABLE "collector_submissions" 
  ADD COLUMN "branch_id" UUID;

-- Add branchId to customer entity
ALTER TABLE "customers" 
  ADD COLUMN "branch_id" UUID;

-- Add branchId to financial entities
ALTER TABLE "financial_custodies" 
  ADD COLUMN "branch_id" UUID;

ALTER TABLE "cost_centers" 
  ADD COLUMN "branch_id" UUID;

-- Set business_id from related entities where possible
UPDATE "inv_purchase_requests" pr
SET "business_id" = (
  SELECT "business_id" FROM "inv_purchase_orders" po 
  WHERE po."purchase_request_id" = pr."id" 
  LIMIT 1
)
WHERE "business_id" IS NULL;

UPDATE "inv_purchase_orders" po
SET "business_id" = (
  SELECT "business_id" FROM "inv_suppliers" s 
  WHERE s."id" = po."supplier_id" 
  LIMIT 1
)
WHERE "business_id" IS NULL;

UPDATE "inv_goods_received_notes" grn
SET "business_id" = (
  SELECT po."business_id" FROM "inv_purchase_orders" po 
  WHERE po."id" = grn."purchase_order_id" 
  LIMIT 1
),
"branch_id" = (
  SELECT po."branch_id" FROM "inv_purchase_orders" po 
  WHERE po."id" = grn."purchase_order_id" 
  LIMIT 1
)
WHERE "business_id" IS NULL;

UPDATE "inv_purchase_invoices" pi
SET "business_id" = (
  SELECT po."business_id" FROM "inv_purchase_orders" po 
  WHERE po."id" = pi."purchase_order_id" 
  LIMIT 1
),
"branch_id" = (
  SELECT po."branch_id" FROM "inv_purchase_orders" po 
  WHERE po."id" = pi."purchase_order_id" 
  LIMIT 1
)
WHERE "business_id" IS NULL;

-- Set branch_id from warehouses for purchase orders
UPDATE "inv_purchase_orders" po
SET "branch_id" = (
  SELECT "branch_id" FROM "inv_warehouses" w 
  WHERE w."id" = po."warehouse_id" 
  LIMIT 1
)
WHERE "branch_id" IS NULL AND "warehouse_id" IS NOT NULL;

-- Set branch_id from stations for purchase requests (if they have station context)
-- This is optional as purchase requests might not have direct station link

-- Set branch_id for collectors from user scopes or assign to first branch
UPDATE "collectors" c
SET "branch_id" = (
  SELECT "scope_id" FROM "core_user_scopes" us 
  WHERE us."user_id" = c."user_id" 
  AND us."scope_type" = 'branch' 
  AND us."is_active" = true 
  LIMIT 1
)
WHERE "branch_id" IS NULL;

-- Set branch_id for collector submissions from collector's branch
UPDATE "collector_submissions" cs
SET "branch_id" = (
  SELECT "branch_id" FROM "collectors" c 
  WHERE c."id" = cs."collector_id" 
  LIMIT 1
)
WHERE "branch_id" IS NULL;

-- Set branch_id for customers from meters (stations -> branches)
UPDATE "customers" cust
SET "branch_id" = (
  SELECT s."branch_id" FROM "core_meters" m
  JOIN "core_stations" s ON s."id" = m."station_id"
  WHERE m."id" = cust."meter_id" 
  LIMIT 1
)
WHERE "branch_id" IS NULL AND "meter_id" IS NOT NULL;

-- Set branch_id for financial custodies (assign to first branch if not set)
UPDATE "financial_custodies" fc
SET "branch_id" = (
  SELECT "id" FROM "branches" 
  WHERE "business_id" = fc."business_id" 
  ORDER BY "created_at" ASC 
  LIMIT 1
)
WHERE "branch_id" IS NULL;

-- Set branch_id for cost centers from stations
UPDATE "cost_centers" cc
SET "branch_id" = (
  SELECT "branch_id" FROM "core_stations" s 
  WHERE s."id" = cc."station_id" 
  LIMIT 1
)
WHERE "branch_id" IS NULL AND "station_id" IS NOT NULL;

-- Set default business_id for any remaining NULL values (use first business)
UPDATE "inv_purchase_requests" SET "business_id" = (SELECT "id" FROM "businesses" ORDER BY "created_at" ASC LIMIT 1) WHERE "business_id" IS NULL;
UPDATE "inv_purchase_orders" SET "business_id" = (SELECT "id" FROM "businesses" ORDER BY "created_at" ASC LIMIT 1) WHERE "business_id" IS NULL;
UPDATE "inv_goods_received_notes" SET "business_id" = (SELECT "id" FROM "businesses" ORDER BY "created_at" ASC LIMIT 1) WHERE "business_id" IS NULL;
UPDATE "inv_purchase_invoices" SET "business_id" = (SELECT "id" FROM "businesses" ORDER BY "created_at" ASC LIMIT 1) WHERE "business_id" IS NULL;

-- Add foreign key constraints
ALTER TABLE "inv_purchase_requests" 
  ADD CONSTRAINT "inv_purchase_requests_business_id_fkey" 
  FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE,
  ADD CONSTRAINT "inv_purchase_requests_branch_id_fkey" 
  FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL;

ALTER TABLE "inv_purchase_orders" 
  ADD CONSTRAINT "inv_purchase_orders_business_id_fkey" 
  FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE,
  ADD CONSTRAINT "inv_purchase_orders_branch_id_fkey" 
  FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL;

ALTER TABLE "inv_goods_received_notes" 
  ADD CONSTRAINT "inv_goods_received_notes_business_id_fkey" 
  FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE,
  ADD CONSTRAINT "inv_goods_received_notes_branch_id_fkey" 
  FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL;

ALTER TABLE "inv_purchase_invoices" 
  ADD CONSTRAINT "inv_purchase_invoices_business_id_fkey" 
  FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE,
  ADD CONSTRAINT "inv_purchase_invoices_branch_id_fkey" 
  FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL;

ALTER TABLE "collectors" 
  ADD CONSTRAINT "collectors_branch_id_fkey" 
  FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL;

ALTER TABLE "collector_submissions" 
  ADD CONSTRAINT "collector_submissions_branch_id_fkey" 
  FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL;

ALTER TABLE "customers" 
  ADD CONSTRAINT "customers_branch_id_fkey" 
  FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL;

ALTER TABLE "financial_custodies" 
  ADD CONSTRAINT "financial_custodies_branch_id_fkey" 
  FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL;

ALTER TABLE "cost_centers" 
  ADD CONSTRAINT "cost_centers_branch_id_fkey" 
  FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL;

-- Create indexes
CREATE INDEX IF NOT EXISTS "inv_purchase_requests_business_id_idx" ON "inv_purchase_requests"("business_id");
CREATE INDEX IF NOT EXISTS "inv_purchase_requests_branch_id_idx" ON "inv_purchase_requests"("branch_id");
CREATE INDEX IF NOT EXISTS "inv_purchase_orders_business_id_idx" ON "inv_purchase_orders"("business_id");
CREATE INDEX IF NOT EXISTS "inv_purchase_orders_branch_id_idx" ON "inv_purchase_orders"("branch_id");
CREATE INDEX IF NOT EXISTS "inv_goods_received_notes_business_id_idx" ON "inv_goods_received_notes"("business_id");
CREATE INDEX IF NOT EXISTS "inv_goods_received_notes_branch_id_idx" ON "inv_goods_received_notes"("branch_id");
CREATE INDEX IF NOT EXISTS "inv_purchase_invoices_business_id_idx" ON "inv_purchase_invoices"("business_id");
CREATE INDEX IF NOT EXISTS "inv_purchase_invoices_branch_id_idx" ON "inv_purchase_invoices"("branch_id");
CREATE INDEX IF NOT EXISTS "collectors_branch_id_idx" ON "collectors"("branch_id");
CREATE INDEX IF NOT EXISTS "collector_submissions_branch_id_idx" ON "collector_submissions"("branch_id");
CREATE INDEX IF NOT EXISTS "customers_branch_id_idx" ON "customers"("branch_id");
CREATE INDEX IF NOT EXISTS "financial_custodies_branch_id_idx" ON "financial_custodies"("branch_id");
CREATE INDEX IF NOT EXISTS "cost_centers_branch_id_idx" ON "cost_centers"("branch_id");

