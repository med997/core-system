-- AlterTable: Add businessId to inv_categories
-- Step 1: Add column as nullable
ALTER TABLE "inv_categories" ADD COLUMN IF NOT EXISTS "business_id" UUID;

-- Step 2: Update existing rows with first business ID
UPDATE "inv_categories" 
SET "business_id" = (SELECT id FROM businesses ORDER BY created_at ASC LIMIT 1)
WHERE "business_id" IS NULL;

-- Step 3: Make column NOT NULL
ALTER TABLE "inv_categories" ALTER COLUMN "business_id" SET NOT NULL;

-- Step 4: Add foreign key constraint
ALTER TABLE "inv_categories" ADD CONSTRAINT "inv_categories_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Step 5: Drop old unique constraint on code if exists
ALTER TABLE "inv_categories" DROP CONSTRAINT IF EXISTS "inv_categories_code_key";

-- Step 6: Add new unique constraint on business_id + code
ALTER TABLE "inv_categories" ADD CONSTRAINT "unique_category_code_per_business" UNIQUE ("business_id", "code");

-- Step 7: Add index
CREATE INDEX IF NOT EXISTS "idx_inv_categories_business_id" ON "inv_categories"("business_id");

-- AlterTable: Add businessId to inv_units
-- Step 1: Add column as nullable
ALTER TABLE "inv_units" ADD COLUMN IF NOT EXISTS "business_id" UUID;

-- Step 2: Update existing rows with first business ID
UPDATE "inv_units" 
SET "business_id" = (SELECT id FROM businesses ORDER BY created_at ASC LIMIT 1)
WHERE "business_id" IS NULL;

-- Step 3: Make column NOT NULL
ALTER TABLE "inv_units" ALTER COLUMN "business_id" SET NOT NULL;

-- Step 4: Add foreign key constraint
ALTER TABLE "inv_units" ADD CONSTRAINT "inv_units_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Step 5: Drop old unique constraint on code if exists
ALTER TABLE "inv_units" DROP CONSTRAINT IF EXISTS "inv_units_code_key";

-- Step 6: Add new unique constraint on business_id + code
ALTER TABLE "inv_units" ADD CONSTRAINT "unique_unit_code_per_business" UNIQUE ("business_id", "code");

-- Step 7: Add index
CREATE INDEX IF NOT EXISTS "idx_inv_units_business_id" ON "inv_units"("business_id");

-- AlterTable: Add businessId, branchId, stationId to inv_warehouses
-- Step 1: Add columns as nullable
ALTER TABLE "inv_warehouses" ADD COLUMN IF NOT EXISTS "business_id" UUID;
ALTER TABLE "inv_warehouses" ADD COLUMN IF NOT EXISTS "branch_id" UUID;
ALTER TABLE "inv_warehouses" ADD COLUMN IF NOT EXISTS "station_id" UUID;

-- Step 2: Update existing rows with first business ID and first branch/station
UPDATE "inv_warehouses" 
SET "business_id" = (SELECT id FROM businesses ORDER BY created_at ASC LIMIT 1),
    "branch_id" = (SELECT id FROM branches ORDER BY created_at ASC LIMIT 1),
    "station_id" = (SELECT id FROM stations WHERE branch_id = (SELECT id FROM branches ORDER BY created_at ASC LIMIT 1) ORDER BY created_at ASC LIMIT 1)
WHERE "business_id" IS NULL;

-- Step 3: Make business_id NOT NULL (branch_id and station_id can remain nullable)
ALTER TABLE "inv_warehouses" ALTER COLUMN "business_id" SET NOT NULL;

-- Step 4: Add foreign key constraints
ALTER TABLE "inv_warehouses" ADD CONSTRAINT "inv_warehouses_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "inv_warehouses" ADD CONSTRAINT "inv_warehouses_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "inv_warehouses" ADD CONSTRAINT "inv_warehouses_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Step 5: Drop old unique constraint on code if exists
ALTER TABLE "inv_warehouses" DROP CONSTRAINT IF EXISTS "inv_warehouses_code_key";

-- Step 6: Add new unique constraint on business_id + code
ALTER TABLE "inv_warehouses" ADD CONSTRAINT "unique_warehouse_code_per_business" UNIQUE ("business_id", "code");

-- Step 7: Add indexes
CREATE INDEX IF NOT EXISTS "idx_inv_warehouses_business_id" ON "inv_warehouses"("business_id");
CREATE INDEX IF NOT EXISTS "idx_inv_warehouses_branch_id" ON "inv_warehouses"("branch_id");
CREATE INDEX IF NOT EXISTS "idx_inv_warehouses_station_id" ON "inv_warehouses"("station_id");

-- AlterTable: Add businessId to inv_items
-- Step 1: Add column as nullable
ALTER TABLE "inv_items" ADD COLUMN IF NOT EXISTS "business_id" UUID;

-- Step 2: Update existing rows with first business ID
UPDATE "inv_items" 
SET "business_id" = (SELECT id FROM businesses ORDER BY created_at ASC LIMIT 1)
WHERE "business_id" IS NULL;

-- Step 3: Make column NOT NULL
ALTER TABLE "inv_items" ALTER COLUMN "business_id" SET NOT NULL;

-- Step 4: Add foreign key constraint
ALTER TABLE "inv_items" ADD CONSTRAINT "inv_items_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Step 5: Drop old unique constraint on code if exists
ALTER TABLE "inv_items" DROP CONSTRAINT IF EXISTS "inv_items_code_key";

-- Step 6: Add new unique constraint on business_id + code
ALTER TABLE "inv_items" ADD CONSTRAINT "unique_item_code_per_business" UNIQUE ("business_id", "code");

-- Step 7: Add index
CREATE INDEX IF NOT EXISTS "idx_inv_items_business_id" ON "inv_items"("business_id");

-- AlterTable: Add businessId to inv_suppliers
-- Step 1: Add column as nullable
ALTER TABLE "inv_suppliers" ADD COLUMN IF NOT EXISTS "business_id" UUID;

-- Step 2: Update existing rows with first business ID
UPDATE "inv_suppliers" 
SET "business_id" = (SELECT id FROM businesses ORDER BY created_at ASC LIMIT 1)
WHERE "business_id" IS NULL;

-- Step 3: Make column NOT NULL
ALTER TABLE "inv_suppliers" ALTER COLUMN "business_id" SET NOT NULL;

-- Step 4: Add foreign key constraint
ALTER TABLE "inv_suppliers" ADD CONSTRAINT "inv_suppliers_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Step 5: Drop old unique constraint on code if exists
ALTER TABLE "inv_suppliers" DROP CONSTRAINT IF EXISTS "inv_suppliers_code_key";

-- Step 6: Add new unique constraint on business_id + code
ALTER TABLE "inv_suppliers" ADD CONSTRAINT "unique_supplier_code_per_business" UNIQUE ("business_id", "code");

-- Step 7: Add index
CREATE INDEX IF NOT EXISTS "idx_inv_suppliers_business_id" ON "inv_suppliers"("business_id");

