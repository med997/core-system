-- CreateTable: Field Inspections
CREATE TABLE IF NOT EXISTS "field_inspections" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "operation_id" UUID NOT NULL,
    "inspection_number" VARCHAR(20) NOT NULL,
    "inspection_type" VARCHAR(30) NOT NULL,
    "inspector_id" UUID NOT NULL,
    "inspection_date" TIMESTAMP(3) NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "overall_score" DECIMAL(3,2),
    "notes" TEXT,
    "checklist_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "field_inspections_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Field Inspection Items
CREATE TABLE IF NOT EXISTS "field_inspection_items" (
    "id" UUID NOT NULL,
    "inspection_id" UUID NOT NULL,
    "checklist_item_id" UUID,
    "item_name" VARCHAR(255) NOT NULL,
    "is_passed" BOOLEAN NOT NULL DEFAULT false,
    "score" DECIMAL(3,2),
    "notes" TEXT,
    "photo_url" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "field_inspection_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Field Inspection Checklists
CREATE TABLE IF NOT EXISTS "field_inspection_checklists" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "operation_type" VARCHAR(30) NOT NULL,
    "items" JSONB NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "field_inspection_checklists_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Field Operation Approvals
CREATE TABLE IF NOT EXISTS "field_operation_approvals" (
    "id" UUID NOT NULL,
    "operation_id" UUID NOT NULL,
    "approval_level" INTEGER NOT NULL,
    "approver_id" UUID NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "decision_date" TIMESTAMP(3),
    "notes" TEXT,
    "signature_url" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "field_operation_approvals_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "field_inspections_inspection_number_key" ON "field_inspections"("inspection_number");
CREATE INDEX IF NOT EXISTS "field_inspections_business_id_idx" ON "field_inspections"("business_id");
CREATE INDEX IF NOT EXISTS "field_inspections_operation_id_idx" ON "field_inspections"("operation_id");
CREATE INDEX IF NOT EXISTS "field_inspections_inspector_id_idx" ON "field_inspections"("inspector_id");
CREATE INDEX IF NOT EXISTS "field_inspections_inspection_type_idx" ON "field_inspections"("inspection_type");
CREATE INDEX IF NOT EXISTS "field_inspections_status_idx" ON "field_inspections"("status");
CREATE INDEX IF NOT EXISTS "field_inspections_inspection_date_idx" ON "field_inspections"("inspection_date");

CREATE INDEX IF NOT EXISTS "field_inspection_items_inspection_id_idx" ON "field_inspection_items"("inspection_id");
CREATE INDEX IF NOT EXISTS "field_inspection_items_checklist_item_id_idx" ON "field_inspection_items"("checklist_item_id");

CREATE INDEX IF NOT EXISTS "field_inspection_checklists_business_id_idx" ON "field_inspection_checklists"("business_id");
CREATE INDEX IF NOT EXISTS "field_inspection_checklists_operation_type_idx" ON "field_inspection_checklists"("operation_type");
CREATE INDEX IF NOT EXISTS "field_inspection_checklists_is_active_idx" ON "field_inspection_checklists"("is_active");

CREATE INDEX IF NOT EXISTS "field_operation_approvals_operation_id_idx" ON "field_operation_approvals"("operation_id");
CREATE INDEX IF NOT EXISTS "field_operation_approvals_approver_id_idx" ON "field_operation_approvals"("approver_id");
CREATE INDEX IF NOT EXISTS "field_operation_approvals_status_idx" ON "field_operation_approvals"("status");
CREATE INDEX IF NOT EXISTS "field_operation_approvals_approval_level_idx" ON "field_operation_approvals"("approval_level");

-- AddForeignKey
ALTER TABLE "field_inspections" ADD CONSTRAINT "field_inspections_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_inspections" ADD CONSTRAINT "field_inspections_operation_id_fkey" FOREIGN KEY ("operation_id") REFERENCES "field_operations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_inspections" ADD CONSTRAINT "field_inspections_inspector_id_fkey" FOREIGN KEY ("inspector_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "field_inspections" ADD CONSTRAINT "field_inspections_checklist_id_fkey" FOREIGN KEY ("checklist_id") REFERENCES "field_inspection_checklists"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "field_inspection_items" ADD CONSTRAINT "field_inspection_items_inspection_id_fkey" FOREIGN KEY ("inspection_id") REFERENCES "field_inspections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "field_inspection_checklists" ADD CONSTRAINT "field_inspection_checklists_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "field_operation_approvals" ADD CONSTRAINT "field_operation_approvals_operation_id_fkey" FOREIGN KEY ("operation_id") REFERENCES "field_operations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_operation_approvals" ADD CONSTRAINT "field_operation_approvals_approver_id_fkey" FOREIGN KEY ("approver_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

