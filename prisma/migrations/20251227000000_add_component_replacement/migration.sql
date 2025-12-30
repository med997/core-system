-- CreateTable: Component Replacement Requests
CREATE TABLE IF NOT EXISTS "field_component_replacement_requests" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "operation_id" UUID NOT NULL,
    "old_component_type" VARCHAR(50) NOT NULL,
    "old_serial_number" VARCHAR(100) NOT NULL,
    "old_item_id" UUID,
    "old_asset_id" UUID,
    "new_component_type" VARCHAR(50) NOT NULL,
    "new_serial_number" VARCHAR(100) NOT NULL,
    "new_item_id" UUID,
    "replacement_reason" VARCHAR(50) NOT NULL,
    "failure_description" TEXT,
    "meter_reading_at_replacement" DECIMAL(15,3),
    "technician_id" UUID,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "requested_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMP(3),
    "returned_at" TIMESTAMP(3),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "field_component_replacement_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "field_component_replacement_requests_business_id_idx" ON "field_component_replacement_requests"("business_id");
CREATE INDEX IF NOT EXISTS "field_component_replacement_requests_operation_id_idx" ON "field_component_replacement_requests"("operation_id");
CREATE INDEX IF NOT EXISTS "field_component_replacement_requests_status_idx" ON "field_component_replacement_requests"("status");
CREATE INDEX IF NOT EXISTS "field_component_replacement_requests_old_serial_number_idx" ON "field_component_replacement_requests"("old_serial_number");
CREATE INDEX IF NOT EXISTS "field_component_replacement_requests_new_serial_number_idx" ON "field_component_replacement_requests"("new_serial_number");

-- AddForeignKey
ALTER TABLE "field_component_replacement_requests" ADD CONSTRAINT "field_component_replacement_requests_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_component_replacement_requests" ADD CONSTRAINT "field_component_replacement_requests_operation_id_fkey" FOREIGN KEY ("operation_id") REFERENCES "field_operations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_component_replacement_requests" ADD CONSTRAINT "field_component_replacement_requests_technician_id_fkey" FOREIGN KEY ("technician_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

