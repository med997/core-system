-- CreateTable: Field Plans
CREATE TABLE IF NOT EXISTS "field_plans" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "station_id" UUID,
    "branch_id" UUID,
    "plan_number" VARCHAR(20) NOT NULL,
    "plan_type" VARCHAR(30) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
    "total_operations" INTEGER NOT NULL DEFAULT 0,
    "completed_operations" INTEGER NOT NULL DEFAULT 0,
    "assigned_team_id" UUID,
    "created_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "field_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Plan Operations
CREATE TABLE IF NOT EXISTS "field_plan_operations" (
    "id" UUID NOT NULL,
    "plan_id" UUID NOT NULL,
    "operation_id" UUID NOT NULL,
    "sequence_order" INTEGER NOT NULL DEFAULT 0,
    "scheduled_date" DATE,
    "scheduled_time" VARCHAR(10),
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "field_plan_operations_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Field Schedules
CREATE TABLE IF NOT EXISTS "field_schedules" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "plan_id" UUID,
    "schedule_type" VARCHAR(30) NOT NULL,
    "reference_type" VARCHAR(30) NOT NULL,
    "reference_id" UUID NOT NULL,
    "schedule_date" DATE NOT NULL,
    "start_time" VARCHAR(10),
    "end_time" VARCHAR(10),
    "status" VARCHAR(20) NOT NULL DEFAULT 'scheduled',
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "field_schedules_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "field_plans_plan_number_key" ON "field_plans"("plan_number");
CREATE INDEX IF NOT EXISTS "field_plans_business_id_idx" ON "field_plans"("business_id");
CREATE INDEX IF NOT EXISTS "field_plans_station_id_idx" ON "field_plans"("station_id");
CREATE INDEX IF NOT EXISTS "field_plans_branch_id_idx" ON "field_plans"("branch_id");
CREATE INDEX IF NOT EXISTS "field_plans_plan_type_idx" ON "field_plans"("plan_type");
CREATE INDEX IF NOT EXISTS "field_plans_status_idx" ON "field_plans"("status");
CREATE INDEX IF NOT EXISTS "field_plans_start_date_idx" ON "field_plans"("start_date");
CREATE INDEX IF NOT EXISTS "field_plans_end_date_idx" ON "field_plans"("end_date");
CREATE INDEX IF NOT EXISTS "field_plans_assigned_team_id_idx" ON "field_plans"("assigned_team_id");

CREATE UNIQUE INDEX IF NOT EXISTS "unique_plan_operation" ON "field_plan_operations"("plan_id", "operation_id");
CREATE INDEX IF NOT EXISTS "field_plan_operations_plan_id_idx" ON "field_plan_operations"("plan_id");
CREATE INDEX IF NOT EXISTS "field_plan_operations_operation_id_idx" ON "field_plan_operations"("operation_id");
CREATE INDEX IF NOT EXISTS "field_plan_operations_status_idx" ON "field_plan_operations"("status");

CREATE INDEX IF NOT EXISTS "field_schedules_business_id_idx" ON "field_schedules"("business_id");
CREATE INDEX IF NOT EXISTS "field_schedules_plan_id_idx" ON "field_schedules"("plan_id");
CREATE INDEX IF NOT EXISTS "field_schedules_schedule_type_idx" ON "field_schedules"("schedule_type");
CREATE INDEX IF NOT EXISTS "field_schedules_reference_idx" ON "field_schedules"("reference_type", "reference_id");
CREATE INDEX IF NOT EXISTS "field_schedules_schedule_date_idx" ON "field_schedules"("schedule_date");
CREATE INDEX IF NOT EXISTS "field_schedules_status_idx" ON "field_schedules"("status");

-- AddForeignKey
ALTER TABLE "field_plans" ADD CONSTRAINT "field_plans_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_plans" ADD CONSTRAINT "field_plans_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "field_plans" ADD CONSTRAINT "field_plans_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "field_plans" ADD CONSTRAINT "field_plans_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "field_plans" ADD CONSTRAINT "field_plans_assigned_team_id_fkey" FOREIGN KEY ("assigned_team_id") REFERENCES "field_teams"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "field_plan_operations" ADD CONSTRAINT "field_plan_operations_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "field_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_plan_operations" ADD CONSTRAINT "field_plan_operations_operation_id_fkey" FOREIGN KEY ("operation_id") REFERENCES "field_operations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "field_schedules" ADD CONSTRAINT "field_schedules_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_schedules" ADD CONSTRAINT "field_schedules_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "field_plans"("id") ON DELETE SET NULL ON UPDATE CASCADE;

