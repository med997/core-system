-- CreateTable: Field Teams
CREATE TABLE IF NOT EXISTS "field_teams" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "station_id" UUID,
    "branch_id" UUID,
    "name" VARCHAR(255) NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "team_leader_id" UUID,
    "specialization" VARCHAR(50),
    "max_capacity" INTEGER,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "field_teams_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Field Team Members
CREATE TABLE IF NOT EXISTS "field_team_members" (
    "id" UUID NOT NULL,
    "team_id" UUID NOT NULL,
    "worker_id" UUID NOT NULL,
    "role" VARCHAR(20) NOT NULL DEFAULT 'member',
    "joined_at" DATE NOT NULL DEFAULT CURRENT_DATE,
    "left_at" DATE,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "field_team_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Field Workers
CREATE TABLE IF NOT EXISTS "field_workers" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "branch_id" UUID,
    "user_id" UUID,
    "employee_id" UUID,
    "worker_code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(20),
    "email" VARCHAR(255),
    "specializations" JSONB,
    "skills" JSONB,
    "rating" DECIMAL(3,2) DEFAULT 0,
    "total_operations" INTEGER NOT NULL DEFAULT 0,
    "completed_operations" INTEGER NOT NULL DEFAULT 0,
    "cancelled_operations" INTEGER NOT NULL DEFAULT 0,
    "is_available" BOOLEAN NOT NULL DEFAULT true,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "current_location_lat" DECIMAL(10,8),
    "current_location_lng" DECIMAL(11,8),
    "last_location_update" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "field_workers_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Field Worker Location Log
CREATE TABLE IF NOT EXISTS "field_worker_location_log" (
    "id" UUID NOT NULL,
    "worker_id" UUID NOT NULL,
    "latitude" DECIMAL(10,8) NOT NULL,
    "longitude" DECIMAL(11,8) NOT NULL,
    "accuracy" DECIMAL(10,2),
    "altitude" DECIMAL(10,2),
    "speed" DECIMAL(10,2),
    "activity_type" VARCHAR(50),
    "operation_id" UUID,
    "recorded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "field_worker_location_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Field Worker Performance
CREATE TABLE IF NOT EXISTS "field_worker_performance" (
    "id" UUID NOT NULL,
    "worker_id" UUID NOT NULL,
    "period_type" VARCHAR(20) NOT NULL,
    "period_date" DATE NOT NULL,
    "total_operations" INTEGER NOT NULL DEFAULT 0,
    "completed_operations" INTEGER NOT NULL DEFAULT 0,
    "cancelled_operations" INTEGER NOT NULL DEFAULT 0,
    "on_time_completions" INTEGER NOT NULL DEFAULT 0,
    "late_completions" INTEGER NOT NULL DEFAULT 0,
    "total_work_time" INTEGER NOT NULL DEFAULT 0,
    "average_work_time" DECIMAL(10,2),
    "total_travel_time" INTEGER NOT NULL DEFAULT 0,
    "average_rating" DECIMAL(3,2),
    "quality_score" DECIMAL(5,2),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "field_worker_performance_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Field Worker Incentives
CREATE TABLE IF NOT EXISTS "field_worker_incentives" (
    "id" UUID NOT NULL,
    "worker_id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "incentive_type" VARCHAR(50) NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'YER',
    "period_type" VARCHAR(20),
    "period_date" DATE,
    "reason" TEXT,
    "operation_id" UUID,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "approved_by" UUID,
    "approved_at" TIMESTAMP(3),
    "paid_at" TIMESTAMP(3),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "field_worker_incentives_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "field_teams_code_key" ON "field_teams"("code");
CREATE INDEX IF NOT EXISTS "field_teams_business_id_idx" ON "field_teams"("business_id");
CREATE INDEX IF NOT EXISTS "field_teams_station_id_idx" ON "field_teams"("station_id");
CREATE INDEX IF NOT EXISTS "field_teams_branch_id_idx" ON "field_teams"("branch_id");
CREATE INDEX IF NOT EXISTS "field_teams_code_idx" ON "field_teams"("code");
CREATE INDEX IF NOT EXISTS "field_teams_is_active_idx" ON "field_teams"("is_active");

CREATE UNIQUE INDEX IF NOT EXISTS "unique_team_member" ON "field_team_members"("team_id", "worker_id");
CREATE INDEX IF NOT EXISTS "field_team_members_team_id_idx" ON "field_team_members"("team_id");
CREATE INDEX IF NOT EXISTS "field_team_members_worker_id_idx" ON "field_team_members"("worker_id");
CREATE INDEX IF NOT EXISTS "field_team_members_is_active_idx" ON "field_team_members"("is_active");

CREATE UNIQUE INDEX IF NOT EXISTS "field_workers_user_id_key" ON "field_workers"("user_id");
CREATE UNIQUE INDEX IF NOT EXISTS "field_workers_worker_code_key" ON "field_workers"("worker_code");
CREATE INDEX IF NOT EXISTS "field_workers_business_id_idx" ON "field_workers"("business_id");
CREATE INDEX IF NOT EXISTS "field_workers_branch_id_idx" ON "field_workers"("branch_id");
CREATE INDEX IF NOT EXISTS "field_workers_worker_code_idx" ON "field_workers"("worker_code");
CREATE INDEX IF NOT EXISTS "field_workers_user_id_idx" ON "field_workers"("user_id");
CREATE INDEX IF NOT EXISTS "field_workers_employee_id_idx" ON "field_workers"("employee_id");
CREATE INDEX IF NOT EXISTS "field_workers_is_active_idx" ON "field_workers"("is_active");
CREATE INDEX IF NOT EXISTS "field_workers_is_available_idx" ON "field_workers"("is_available");

CREATE INDEX IF NOT EXISTS "field_worker_location_log_worker_id_idx" ON "field_worker_location_log"("worker_id");
CREATE INDEX IF NOT EXISTS "field_worker_location_log_operation_id_idx" ON "field_worker_location_log"("operation_id");
CREATE INDEX IF NOT EXISTS "field_worker_location_log_recorded_at_idx" ON "field_worker_location_log"("recorded_at");

CREATE UNIQUE INDEX IF NOT EXISTS "unique_worker_performance" ON "field_worker_performance"("worker_id", "period_type", "period_date");
CREATE INDEX IF NOT EXISTS "field_worker_performance_worker_id_idx" ON "field_worker_performance"("worker_id");
CREATE INDEX IF NOT EXISTS "field_worker_performance_period_date_idx" ON "field_worker_performance"("period_date");

CREATE INDEX IF NOT EXISTS "field_worker_incentives_worker_id_idx" ON "field_worker_incentives"("worker_id");
CREATE INDEX IF NOT EXISTS "field_worker_incentives_business_id_idx" ON "field_worker_incentives"("business_id");
CREATE INDEX IF NOT EXISTS "field_worker_incentives_period_date_idx" ON "field_worker_incentives"("period_date");
CREATE INDEX IF NOT EXISTS "field_worker_incentives_status_idx" ON "field_worker_incentives"("status");

-- AddForeignKey
ALTER TABLE "field_teams" ADD CONSTRAINT "field_teams_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_teams" ADD CONSTRAINT "field_teams_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "field_teams" ADD CONSTRAINT "field_teams_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "field_teams" ADD CONSTRAINT "field_teams_team_leader_id_fkey" FOREIGN KEY ("team_leader_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "field_team_members" ADD CONSTRAINT "field_team_members_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "field_teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_team_members" ADD CONSTRAINT "field_team_members_worker_id_fkey" FOREIGN KEY ("worker_id") REFERENCES "field_workers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "field_workers" ADD CONSTRAINT "field_workers_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_workers" ADD CONSTRAINT "field_workers_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "field_workers" ADD CONSTRAINT "field_workers_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- Note: hr_employees table may not exist yet, so we'll add this constraint separately if needed
-- ALTER TABLE "field_workers" ADD CONSTRAINT "field_workers_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "hr_employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "field_worker_location_log" ADD CONSTRAINT "field_worker_location_log_worker_id_fkey" FOREIGN KEY ("worker_id") REFERENCES "field_workers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_worker_location_log" ADD CONSTRAINT "field_worker_location_log_operation_id_fkey" FOREIGN KEY ("operation_id") REFERENCES "field_operations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "field_worker_performance" ADD CONSTRAINT "field_worker_performance_worker_id_fkey" FOREIGN KEY ("worker_id") REFERENCES "field_workers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "field_worker_incentives" ADD CONSTRAINT "field_worker_incentives_worker_id_fkey" FOREIGN KEY ("worker_id") REFERENCES "field_workers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_worker_incentives" ADD CONSTRAINT "field_worker_incentives_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_worker_incentives" ADD CONSTRAINT "field_worker_incentives_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "field_worker_incentives" ADD CONSTRAINT "field_worker_incentives_operation_id_fkey" FOREIGN KEY ("operation_id") REFERENCES "field_operations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add foreign keys for assigned_team_id and assigned_worker_id in field_operations
ALTER TABLE "field_operations" ADD CONSTRAINT "field_operations_assigned_team_id_fkey" FOREIGN KEY ("assigned_team_id") REFERENCES "field_teams"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "field_operations" ADD CONSTRAINT "field_operations_assigned_worker_id_fkey" FOREIGN KEY ("assigned_worker_id") REFERENCES "field_workers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

