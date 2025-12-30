-- AlterTable: Add missing fields to distribution_boxes
ALTER TABLE "distribution_boxes" 
ADD COLUMN IF NOT EXISTS "business_id" UUID,
ADD COLUMN IF NOT EXISTS "box_name" VARCHAR(100),
ADD COLUMN IF NOT EXISTS "latitude" DECIMAL(10,8),
ADD COLUMN IF NOT EXISTS "longitude" DECIMAL(11,8),
ADD COLUMN IF NOT EXISTS "address" TEXT,
ADD COLUMN IF NOT EXISTS "max_connections" INTEGER DEFAULT 20,
ADD COLUMN IF NOT EXISTS "current_connections" INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS "status" VARCHAR(20) DEFAULT 'active',
ADD COLUMN IF NOT EXISTS "installation_date" DATE,
ADD COLUMN IF NOT EXISTS "decommission_date" DATE,
ADD COLUMN IF NOT EXISTS "replaces_box_id" UUID,
ADD COLUMN IF NOT EXISTS "replaced_by_box_id" UUID,
ADD COLUMN IF NOT EXISTS "installation_cost" DECIMAL(15,2),
ADD COLUMN IF NOT EXISTS "notes" TEXT,
ADD COLUMN IF NOT EXISTS "created_at" TIMESTAMP DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMP DEFAULT NOW();

-- Add foreign key constraints
ALTER TABLE "distribution_boxes"
ADD CONSTRAINT "distribution_boxes_business_id_fkey" 
FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE;

ALTER TABLE "distribution_boxes"
ADD CONSTRAINT "distribution_boxes_replaces_box_id_fkey" 
FOREIGN KEY ("replaces_box_id") REFERENCES "distribution_boxes"("id") ON DELETE SET NULL;

-- Create indexes
CREATE INDEX IF NOT EXISTS "idx_distribution_boxes_business" ON "distribution_boxes"("business_id");
CREATE INDEX IF NOT EXISTS "idx_distribution_boxes_type" ON "distribution_boxes"("box_type");
CREATE INDEX IF NOT EXISTS "idx_distribution_boxes_status" ON "distribution_boxes"("status");

-- Create migration_plans table
CREATE TABLE IF NOT EXISTS "migration_plans" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "business_id" UUID NOT NULL,
    "station_id" UUID,
    "plan_code" VARCHAR(50) NOT NULL,
    "plan_name" VARCHAR(200),
    "description" TEXT,
    "new_box_id" UUID,
    "old_box_id" UUID,
    "cost_policy" VARCHAR(30) NOT NULL,
    "cost_percentage" DECIMAL(5,2) DEFAULT 100,
    "total_customers" INTEGER DEFAULT 0,
    "total_wire_old" DECIMAL(10,2) DEFAULT 0,
    "total_wire_new" DECIMAL(10,2) DEFAULT 0,
    "total_wire_saved" DECIMAL(10,2) DEFAULT 0,
    "total_cost" DECIMAL(15,2) DEFAULT 0,
    "status" VARCHAR(20) DEFAULT 'draft',
    "planned_start_date" DATE,
    "planned_end_date" DATE,
    "actual_start_date" DATE,
    "actual_end_date" DATE,
    "created_by" UUID,
    "approved_by" UUID,
    "approved_at" TIMESTAMP,
    "created_at" TIMESTAMP DEFAULT NOW(),
    "updated_at" TIMESTAMP DEFAULT NOW(),
    CONSTRAINT "migration_plans_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE,
    CONSTRAINT "migration_plans_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL,
    CONSTRAINT "migration_plans_new_box_id_fkey" FOREIGN KEY ("new_box_id") REFERENCES "distribution_boxes"("id") ON DELETE SET NULL,
    CONSTRAINT "migration_plans_old_box_id_fkey" FOREIGN KEY ("old_box_id") REFERENCES "distribution_boxes"("id") ON DELETE SET NULL,
    CONSTRAINT "migration_plans_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL,
    CONSTRAINT "migration_plans_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL,
    CONSTRAINT "migration_plans_business_plan_code_unique" UNIQUE ("business_id", "plan_code")
);

CREATE INDEX IF NOT EXISTS "idx_migration_plans_business" ON "migration_plans"("business_id");
CREATE INDEX IF NOT EXISTS "idx_migration_plans_station" ON "migration_plans"("station_id");
CREATE INDEX IF NOT EXISTS "idx_migration_plans_status" ON "migration_plans"("status");

-- Create migration_plan_items table
CREATE TABLE IF NOT EXISTS "migration_plan_items" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "plan_id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "box_id" UUID,
    "old_wire_length" DECIMAL(6,2),
    "new_wire_length" DECIMAL(6,2),
    "wire_saved" DECIMAL(6,2),
    "meter_cost" DECIMAL(15,2),
    "wire_cost" DECIMAL(15,2),
    "installation_cost" DECIMAL(15,2),
    "total_cost" DECIMAL(15,2),
    "customer_share" DECIMAL(15,2),
    "status" VARCHAR(20) DEFAULT 'pending',
    "invoice_id" UUID,
    "work_order_id" UUID,
    "old_meter_serial" VARCHAR(50),
    "old_meter_returned" BOOLEAN DEFAULT false,
    "returned_to_fund" BOOLEAN DEFAULT false,
    "return_date" DATE,
    "created_at" TIMESTAMP DEFAULT NOW(),
    "updated_at" TIMESTAMP DEFAULT NOW(),
    CONSTRAINT "migration_plan_items_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "migration_plans"("id") ON DELETE CASCADE,
    CONSTRAINT "migration_plan_items_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE,
    CONSTRAINT "migration_plan_items_box_id_fkey" FOREIGN KEY ("box_id") REFERENCES "distribution_boxes"("id") ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS "idx_migration_plan_items_plan" ON "migration_plan_items"("plan_id");
CREATE INDEX IF NOT EXISTS "idx_migration_plan_items_customer" ON "migration_plan_items"("customer_id");
CREATE INDEX IF NOT EXISTS "idx_migration_plan_items_status" ON "migration_plan_items"("status");

-- AlterTable: Add missing fields to spare_parts
ALTER TABLE "spare_parts"
ADD COLUMN IF NOT EXISTS "description" TEXT,
ADD COLUMN IF NOT EXISTS "unit" VARCHAR(20),
ADD COLUMN IF NOT EXISTS "min_stock" INTEGER,
ADD COLUMN IF NOT EXISTS "max_stock" INTEGER,
ADD COLUMN IF NOT EXISTS "current_stock" INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS "unit_cost" DECIMAL(15,2),
ADD COLUMN IF NOT EXISTS "location" VARCHAR(255),
ADD COLUMN IF NOT EXISTS "is_critical" BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS "created_at" TIMESTAMP DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMP DEFAULT NOW();

