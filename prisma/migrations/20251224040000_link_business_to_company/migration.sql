-- AlterTable: Add companyId to businesses
-- Step 1: Add column as nullable
ALTER TABLE "businesses" ADD COLUMN IF NOT EXISTS "company_id" UUID;

-- Step 2: Link existing business to existing company (if exists)
-- This will link the first business to the first company
UPDATE "businesses" 
SET "company_id" = (SELECT id FROM companies ORDER BY created_at ASC LIMIT 1)
WHERE "company_id" IS NULL 
AND EXISTS (SELECT 1 FROM companies);

-- Step 3: Add foreign key constraint
ALTER TABLE "businesses" ADD CONSTRAINT "businesses_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Step 4: Add unique constraint (one-to-one relationship)
ALTER TABLE "businesses" ADD CONSTRAINT "businesses_company_id_key" UNIQUE ("company_id");

-- Step 5: Add index
CREATE INDEX IF NOT EXISTS "businesses_company_id_idx" ON "businesses"("company_id");

