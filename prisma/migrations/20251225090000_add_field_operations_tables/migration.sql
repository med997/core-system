-- CreateTable: Field Operations
CREATE TABLE IF NOT EXISTS "field_operations" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "station_id" UUID,
    "branch_id" UUID,
    "operation_number" VARCHAR(20) NOT NULL,
    "operation_type" VARCHAR(30) NOT NULL,
    "status" VARCHAR(30) NOT NULL DEFAULT 'draft',
    "priority" VARCHAR(20) NOT NULL DEFAULT 'medium',
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "reference_type" VARCHAR(50),
    "reference_id" UUID,
    "location_lat" DECIMAL(10,8),
    "location_lng" DECIMAL(11,8),
    "address" TEXT,
    "scheduled_date" DATE,
    "scheduled_time" VARCHAR(10),
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "assigned_team_id" UUID,
    "assigned_worker_id" UUID,
    "estimated_duration" INTEGER,
    "actual_duration" INTEGER,
    "notes" TEXT,
    "created_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "field_operations_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Field Operation Status Log
CREATE TABLE IF NOT EXISTS "field_operation_status_log" (
    "id" UUID NOT NULL,
    "operation_id" UUID NOT NULL,
    "from_status" VARCHAR(30),
    "to_status" VARCHAR(30) NOT NULL,
    "changed_by" UUID,
    "changed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reason" TEXT,
    "notes" TEXT,

    CONSTRAINT "field_operation_status_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Field Installation Details
CREATE TABLE IF NOT EXISTS "field_installation_details" (
    "id" UUID NOT NULL,
    "operation_id" UUID NOT NULL,
    "customer_id" UUID,
    "meter_serial_number" VARCHAR(100),
    "meter_type" VARCHAR(30),
    "seal_number" VARCHAR(50),
    "seal_color" VARCHAR(30),
    "seal_type" VARCHAR(50),
    "breaker_type" VARCHAR(50),
    "breaker_capacity" VARCHAR(20),
    "breaker_brand" VARCHAR(50),
    "cable_length" DECIMAL(10,2),
    "cable_type" VARCHAR(50),
    "cable_size" VARCHAR(20),
    "initial_reading" DECIMAL(15,3),
    "installation_date" DATE,
    "installation_time" VARCHAR(10),
    "technician_id" UUID,
    "notes" TEXT,
    "customer_signature" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "field_installation_details_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Field Installation Photos
CREATE TABLE IF NOT EXISTS "field_installation_photos" (
    "id" UUID NOT NULL,
    "installation_id" UUID,
    "operation_id" UUID NOT NULL,
    "photo_type" VARCHAR(30) NOT NULL,
    "photo_url" VARCHAR(500) NOT NULL,
    "caption" VARCHAR(200),
    "latitude" DECIMAL(10,8),
    "longitude" DECIMAL(11,8),
    "captured_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "uploaded_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "field_installation_photos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "field_operations_operation_number_key" ON "field_operations"("operation_number");
CREATE INDEX IF NOT EXISTS "field_operations_business_id_idx" ON "field_operations"("business_id");
CREATE INDEX IF NOT EXISTS "field_operations_station_id_idx" ON "field_operations"("station_id");
CREATE INDEX IF NOT EXISTS "field_operations_branch_id_idx" ON "field_operations"("branch_id");
CREATE INDEX IF NOT EXISTS "field_operations_operation_type_idx" ON "field_operations"("operation_type");
CREATE INDEX IF NOT EXISTS "field_operations_status_idx" ON "field_operations"("status");
CREATE INDEX IF NOT EXISTS "field_operations_priority_idx" ON "field_operations"("priority");
CREATE INDEX IF NOT EXISTS "field_operations_scheduled_date_idx" ON "field_operations"("scheduled_date");
CREATE INDEX IF NOT EXISTS "field_operations_assigned_team_id_idx" ON "field_operations"("assigned_team_id");
CREATE INDEX IF NOT EXISTS "field_operations_assigned_worker_id_idx" ON "field_operations"("assigned_worker_id");
CREATE INDEX IF NOT EXISTS "field_operations_created_at_idx" ON "field_operations"("created_at");

CREATE UNIQUE INDEX IF NOT EXISTS "field_installation_details_operation_id_key" ON "field_installation_details"("operation_id");
CREATE INDEX IF NOT EXISTS "field_installation_details_operation_id_idx" ON "field_installation_details"("operation_id");
CREATE INDEX IF NOT EXISTS "field_installation_details_customer_id_idx" ON "field_installation_details"("customer_id");
CREATE INDEX IF NOT EXISTS "field_installation_details_meter_serial_number_idx" ON "field_installation_details"("meter_serial_number");

CREATE INDEX IF NOT EXISTS "field_operation_status_log_operation_id_idx" ON "field_operation_status_log"("operation_id");
CREATE INDEX IF NOT EXISTS "field_operation_status_log_changed_at_idx" ON "field_operation_status_log"("changed_at");

CREATE INDEX IF NOT EXISTS "field_installation_photos_operation_id_idx" ON "field_installation_photos"("operation_id");
CREATE INDEX IF NOT EXISTS "field_installation_photos_installation_id_idx" ON "field_installation_photos"("installation_id");
CREATE INDEX IF NOT EXISTS "field_installation_photos_photo_type_idx" ON "field_installation_photos"("photo_type");

-- AddForeignKey
ALTER TABLE "field_operations" ADD CONSTRAINT "field_operations_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_operations" ADD CONSTRAINT "field_operations_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "field_operations" ADD CONSTRAINT "field_operations_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "field_operations" ADD CONSTRAINT "field_operations_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "field_operation_status_log" ADD CONSTRAINT "field_operation_status_log_operation_id_fkey" FOREIGN KEY ("operation_id") REFERENCES "field_operations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_operation_status_log" ADD CONSTRAINT "field_operation_status_log_changed_by_fkey" FOREIGN KEY ("changed_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "field_installation_details" ADD CONSTRAINT "field_installation_details_operation_id_fkey" FOREIGN KEY ("operation_id") REFERENCES "field_operations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_installation_details" ADD CONSTRAINT "field_installation_details_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "field_installation_details" ADD CONSTRAINT "field_installation_details_technician_id_fkey" FOREIGN KEY ("technician_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "field_installation_photos" ADD CONSTRAINT "field_installation_photos_operation_id_fkey" FOREIGN KEY ("operation_id") REFERENCES "field_operations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_installation_photos" ADD CONSTRAINT "field_installation_photos_uploaded_by_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

