-- Migration: Merge CoreCompany into CoreBusiness
-- Step 1: Add new columns to businesses table (if not already added)
ALTER TABLE "businesses" ADD COLUMN IF NOT EXISTS "code" VARCHAR(20);
ALTER TABLE "businesses" ADD COLUMN IF NOT EXISTS "name_ar" VARCHAR(200);
ALTER TABLE "businesses" ADD COLUMN IF NOT EXISTS "name_en" VARCHAR(200);
ALTER TABLE "businesses" ADD COLUMN IF NOT EXISTS "legal_name" VARCHAR(300);
ALTER TABLE "businesses" ADD COLUMN IF NOT EXISTS "registration_number" VARCHAR(50);
ALTER TABLE "businesses" ADD COLUMN IF NOT EXISTS "city" VARCHAR(100);
ALTER TABLE "businesses" ADD COLUMN IF NOT EXISTS "country" VARCHAR(100) DEFAULT 'اليمن';
ALTER TABLE "businesses" ADD COLUMN IF NOT EXISTS "website" VARCHAR(200);
ALTER TABLE "businesses" ADD COLUMN IF NOT EXISTS "fiscal_year_start" INTEGER DEFAULT 1;
ALTER TABLE "businesses" ADD COLUMN IF NOT EXISTS "default_currency" VARCHAR(3) DEFAULT 'YER';
ALTER TABLE "businesses" ADD COLUMN IF NOT EXISTS "timezone" VARCHAR(50) DEFAULT 'Asia/Aden';
ALTER TABLE "businesses" ADD COLUMN IF NOT EXISTS "is_active" BOOLEAN DEFAULT true;

-- Step 2: Migrate data from companies to businesses (if companies table exists)
DO $$
DECLARE
    company_record RECORD;
    business_record RECORD;
BEGIN
    -- For each company, update or create corresponding business
    FOR company_record IN SELECT * FROM companies LOOP
        -- Try to find existing business by company_id link
        SELECT * INTO business_record FROM businesses WHERE company_id = company_record.id LIMIT 1;
        
        IF business_record IS NOT NULL THEN
            -- Update existing business with company data
            UPDATE businesses SET
                code = company_record.code,
                name_ar = company_record.name_ar,
                name_en = company_record.name_en,
                legal_name = company_record.legal_name,
                registration_number = company_record.registration_number,
                tax_number = COALESCE(businesses.tax_number, company_record.tax_number),
                city = company_record.city,
                country = company_record.country,
                phone = COALESCE(businesses.phone, company_record.phone),
                email = COALESCE(businesses.email, company_record.email),
                website = company_record.website,
                address = COALESCE(businesses.address, company_record.address),
                fiscal_year_start = company_record.fiscal_year_start,
                default_currency = company_record.default_currency,
                timezone = company_record.timezone,
                is_active = company_record.is_active
            WHERE id = business_record.id;
        ELSE
            -- Create new business from company data
            INSERT INTO businesses (
                id, code, name, name_ar, name_en, legal_name, registration_number,
                tax_number, city, country, phone, email, website, address,
                fiscal_year_start, default_currency, timezone, is_active,
                created_at, updated_at
            ) VALUES (
                gen_random_uuid(),
                company_record.code,
                company_record.name_ar,
                company_record.name_ar,
                company_record.name_en,
                company_record.legal_name,
                company_record.registration_number,
                company_record.tax_number,
                company_record.city,
                company_record.country,
                company_record.phone,
                company_record.email,
                company_record.website,
                company_record.address,
                company_record.fiscal_year_start,
                company_record.default_currency,
                company_record.timezone,
                company_record.is_active,
                company_record.created_at,
                company_record.updated_at
            );
        END IF;
    END LOOP;
END $$;

-- Step 3: Update branches table to use business_id instead of company_id
ALTER TABLE "branches" ADD COLUMN IF NOT EXISTS "business_id" UUID;

-- Migrate branch data
UPDATE "branches" b
SET "business_id" = (
    SELECT business_id FROM businesses 
    WHERE company_id = b.company_id 
    LIMIT 1
)
WHERE "business_id" IS NULL AND "company_id" IS NOT NULL;

-- For branches without company_id, link to first business
UPDATE "branches"
SET "business_id" = (SELECT id FROM businesses ORDER BY created_at ASC LIMIT 1)
WHERE "business_id" IS NULL;

-- Step 4: Add constraints and indexes
ALTER TABLE "businesses" ADD CONSTRAINT "businesses_code_key" UNIQUE ("code");
CREATE INDEX IF NOT EXISTS "businesses_code_idx" ON "businesses"("code");
CREATE INDEX IF NOT EXISTS "businesses_is_active_idx" ON "businesses"("is_active");

-- Add foreign key for branches
ALTER TABLE "branches" ADD CONSTRAINT "branches_business_id_fkey" 
    FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE;

-- Add unique constraint for branches
ALTER TABLE "branches" ADD CONSTRAINT "branches_business_id_code_key" 
    UNIQUE ("business_id", "code");

CREATE INDEX IF NOT EXISTS "branches_business_id_idx" ON "branches"("business_id");

-- Step 5: Drop old company_id column from branches (after migration)
-- ALTER TABLE "branches" DROP COLUMN IF EXISTS "company_id";
-- ALTER TABLE "businesses" DROP COLUMN IF EXISTS "company_id";

-- Step 6: Drop companies table (commented out for safety - uncomment after verification)
-- DROP TABLE IF EXISTS "companies" CASCADE;
