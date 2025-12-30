-- CreateTable: Material Requests
CREATE TABLE IF NOT EXISTS "field_material_requests" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "station_id" UUID,
    "branch_id" UUID,
    "operation_id" UUID,
    "request_number" VARCHAR(20) NOT NULL,
    "request_date" DATE NOT NULL DEFAULT CURRENT_DATE,
    "requested_by" UUID,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "approved_by" UUID,
    "approved_at" TIMESTAMP(3),
    "issued_by" UUID,
    "issued_at" TIMESTAMP(3),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "field_material_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Material Request Items
CREATE TABLE IF NOT EXISTS "field_material_request_items" (
    "id" UUID NOT NULL,
    "request_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "requested_quantity" DECIMAL(15,3) NOT NULL,
    "issued_quantity" DECIMAL(15,3) NOT NULL DEFAULT 0,
    "returned_quantity" DECIMAL(15,3) NOT NULL DEFAULT 0,
    "unit_id" UUID,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "field_material_request_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Field Equipment
CREATE TABLE IF NOT EXISTS "field_equipment" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "station_id" UUID,
    "branch_id" UUID,
    "equipment_code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "equipment_type" VARCHAR(50) NOT NULL,
    "brand" VARCHAR(100),
    "model" VARCHAR(100),
    "serial_number" VARCHAR(100),
    "status" VARCHAR(20) NOT NULL DEFAULT 'available',
    "current_holder_id" UUID,
    "holder_type" VARCHAR(20),
    "current_location" TEXT,
    "description" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "field_equipment_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Equipment Movements
CREATE TABLE IF NOT EXISTS "field_equipment_movements" (
    "id" UUID NOT NULL,
    "equipment_id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "movement_type" VARCHAR(20) NOT NULL,
    "from_holder_id" UUID,
    "from_holder_type" VARCHAR(20),
    "to_holder_id" UUID,
    "to_holder_type" VARCHAR(20),
    "reference_type" VARCHAR(50),
    "reference_id" UUID,
    "movement_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expected_return_date" DATE,
    "actual_return_date" TIMESTAMP(3),
    "status" VARCHAR(20) NOT NULL DEFAULT 'active',
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "field_equipment_movements_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "field_material_requests_request_number_key" ON "field_material_requests"("request_number");
CREATE INDEX IF NOT EXISTS "field_material_requests_business_id_idx" ON "field_material_requests"("business_id");
CREATE INDEX IF NOT EXISTS "field_material_requests_station_id_idx" ON "field_material_requests"("station_id");
CREATE INDEX IF NOT EXISTS "field_material_requests_branch_id_idx" ON "field_material_requests"("branch_id");
CREATE INDEX IF NOT EXISTS "field_material_requests_operation_id_idx" ON "field_material_requests"("operation_id");
CREATE INDEX IF NOT EXISTS "field_material_requests_status_idx" ON "field_material_requests"("status");
CREATE INDEX IF NOT EXISTS "field_material_requests_request_date_idx" ON "field_material_requests"("request_date");

CREATE INDEX IF NOT EXISTS "field_material_request_items_request_id_idx" ON "field_material_request_items"("request_id");
CREATE INDEX IF NOT EXISTS "field_material_request_items_item_id_idx" ON "field_material_request_items"("item_id");

CREATE UNIQUE INDEX IF NOT EXISTS "field_equipment_equipment_code_key" ON "field_equipment"("equipment_code");
CREATE INDEX IF NOT EXISTS "field_equipment_business_id_idx" ON "field_equipment"("business_id");
CREATE INDEX IF NOT EXISTS "field_equipment_station_id_idx" ON "field_equipment"("station_id");
CREATE INDEX IF NOT EXISTS "field_equipment_branch_id_idx" ON "field_equipment"("branch_id");
CREATE INDEX IF NOT EXISTS "field_equipment_equipment_type_idx" ON "field_equipment"("equipment_type");
CREATE INDEX IF NOT EXISTS "field_equipment_status_idx" ON "field_equipment"("status");
CREATE INDEX IF NOT EXISTS "field_equipment_current_holder_id_idx" ON "field_equipment"("current_holder_id");

CREATE INDEX IF NOT EXISTS "field_equipment_movements_equipment_id_idx" ON "field_equipment_movements"("equipment_id");
CREATE INDEX IF NOT EXISTS "field_equipment_movements_business_id_idx" ON "field_equipment_movements"("business_id");
CREATE INDEX IF NOT EXISTS "field_equipment_movements_movement_type_idx" ON "field_equipment_movements"("movement_type");
CREATE INDEX IF NOT EXISTS "field_equipment_movements_movement_date_idx" ON "field_equipment_movements"("movement_date");
CREATE INDEX IF NOT EXISTS "field_equipment_movements_status_idx" ON "field_equipment_movements"("status");

-- AddForeignKey
ALTER TABLE "field_material_requests" ADD CONSTRAINT "field_material_requests_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_material_requests" ADD CONSTRAINT "field_material_requests_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "field_material_requests" ADD CONSTRAINT "field_material_requests_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "field_material_requests" ADD CONSTRAINT "field_material_requests_operation_id_fkey" FOREIGN KEY ("operation_id") REFERENCES "field_operations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "field_material_requests" ADD CONSTRAINT "field_material_requests_requested_by_fkey" FOREIGN KEY ("requested_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "field_material_requests" ADD CONSTRAINT "field_material_requests_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "field_material_requests" ADD CONSTRAINT "field_material_requests_issued_by_fkey" FOREIGN KEY ("issued_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "field_material_request_items" ADD CONSTRAINT "field_material_request_items_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "field_material_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "field_equipment" ADD CONSTRAINT "field_equipment_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_equipment" ADD CONSTRAINT "field_equipment_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "field_equipment" ADD CONSTRAINT "field_equipment_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "field_equipment_movements" ADD CONSTRAINT "field_equipment_movements_equipment_id_fkey" FOREIGN KEY ("equipment_id") REFERENCES "field_equipment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_equipment_movements" ADD CONSTRAINT "field_equipment_movements_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

