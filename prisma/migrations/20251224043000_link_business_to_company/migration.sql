-- AlterTable: Add companyId to businesses
-- Step 1: Add column as nullable
ALTER TABLE "businesses" ADD COLUMN IF NOT EXISTS "company_id" UUID;

-- Step 2: Link existing business to existing company (if exists)
UPDATE "businesses" 
SET "company_id" = (SELECT id FROM companies ORDER BY created_at ASC LIMIT 1)
WHERE "company_id" IS NULL 
AND EXISTS (SELECT 1 FROM companies);

-- Step 3: Add foreign key constraint (only if it doesn't exist)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'businesses_company_id_fkey'
    ) THEN
ALTER TABLE "businesses" ADD CONSTRAINT "businesses_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

-- Step 4: Add unique constraint (one-to-one relationship)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'businesses_company_id_key'
    ) THEN
        ALTER TABLE "businesses" ADD CONSTRAINT "businesses_company_id_key" UNIQUE ("company_id");
    END IF;
END $$;

-- Step 5: Add index
CREATE INDEX IF NOT EXISTS "businesses_company_id_idx" ON "businesses"("company_id");
