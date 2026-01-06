-- Manual migration to create HR tables
-- This migration creates all HR system tables that are missing

-- Create hr_positions table
CREATE TABLE IF NOT EXISTS "hr_positions" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "branch_id" UUID,
    "department_id" UUID,
    "grade_id" UUID,
    "code" VARCHAR(50) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "title_ar" VARCHAR(255),
    "title_en" VARCHAR(255),
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hr_positions_pkey" PRIMARY KEY ("id")
);

-- Add indexes and constraints for hr_positions
CREATE INDEX IF NOT EXISTS "hr_positions_business_id_idx" ON "hr_positions"("business_id");
CREATE INDEX IF NOT EXISTS "hr_positions_branch_id_idx" ON "hr_positions"("branch_id");
CREATE INDEX IF NOT EXISTS "hr_positions_department_id_idx" ON "hr_positions"("department_id");
CREATE UNIQUE INDEX IF NOT EXISTS "hr_positions_business_id_code_key" ON "hr_positions"("business_id", "code");

-- Add foreign keys for hr_positions
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'hr_positions_business_id_fkey'
    ) THEN
        ALTER TABLE "hr_positions" ADD CONSTRAINT "hr_positions_business_id_fkey" 
        FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'hr_positions_branch_id_fkey'
    ) THEN
        ALTER TABLE "hr_positions" ADD CONSTRAINT "hr_positions_branch_id_fkey" 
        FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'hr_positions_department_id_fkey'
    ) THEN
        ALTER TABLE "hr_positions" ADD CONSTRAINT "hr_positions_department_id_fkey" 
        FOREIGN KEY ("department_id") REFERENCES "hr_departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'hr_positions_grade_id_fkey'
    ) THEN
        ALTER TABLE "hr_positions" ADD CONSTRAINT "hr_positions_grade_id_fkey" 
        FOREIGN KEY ("grade_id") REFERENCES "hr_salary_grades"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

