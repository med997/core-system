-- Fix missing business_id and branch_id columns in purchase tables
-- This migration checks if columns exist before adding them

-- Function to add column if not exists
CREATE OR REPLACE FUNCTION add_column_if_not_exists(
    p_table_name text,
    p_column_name text,
    p_column_type text,
    p_default_value text DEFAULT NULL
) RETURNS void AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public'
        AND table_name = p_table_name
        AND column_name = p_column_name
    ) THEN
        EXECUTE format('ALTER TABLE %I ADD COLUMN %I %s', 
            p_table_name, 
            p_column_name, 
            p_column_type);
        
        IF p_default_value IS NOT NULL THEN
            EXECUTE format('UPDATE %I SET %I = %s WHERE %I IS NULL', 
                p_table_name,
                p_column_name,
                p_default_value,
                p_column_name);
        END IF;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Get first business ID for defaults
DO $$
DECLARE
    first_business_id UUID;
BEGIN
    SELECT "id" INTO first_business_id FROM "businesses" ORDER BY "created_at" ASC LIMIT 1;
    
    -- inv_purchase_orders
    PERFORM add_column_if_not_exists('inv_purchase_orders', 'business_id', 'UUID', quote_literal(first_business_id));
    PERFORM add_column_if_not_exists('inv_purchase_orders', 'branch_id', 'UUID');
    
    -- inv_goods_received_notes
    PERFORM add_column_if_not_exists('inv_goods_received_notes', 'business_id', 'UUID', quote_literal(first_business_id));
    PERFORM add_column_if_not_exists('inv_goods_received_notes', 'branch_id', 'UUID');
    
    -- inv_purchase_invoices
    PERFORM add_column_if_not_exists('inv_purchase_invoices', 'business_id', 'UUID', quote_literal(first_business_id));
    PERFORM add_column_if_not_exists('inv_purchase_invoices', 'branch_id', 'UUID');
    
    -- inv_purchase_requests
    PERFORM add_column_if_not_exists('inv_purchase_requests', 'business_id', 'UUID', quote_literal(first_business_id));
    PERFORM add_column_if_not_exists('inv_purchase_requests', 'branch_id', 'UUID');
END $$;

-- Make business_id NOT NULL after setting defaults
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'inv_purchase_orders' AND column_name = 'business_id' AND is_nullable = 'YES') THEN
        ALTER TABLE "inv_purchase_orders" ALTER COLUMN "business_id" SET NOT NULL;
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'inv_goods_received_notes' AND column_name = 'business_id' AND is_nullable = 'YES') THEN
        ALTER TABLE "inv_goods_received_notes" ALTER COLUMN "business_id" SET NOT NULL;
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'inv_purchase_invoices' AND column_name = 'business_id' AND is_nullable = 'YES') THEN
        ALTER TABLE "inv_purchase_invoices" ALTER COLUMN "business_id" SET NOT NULL;
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'inv_purchase_requests' AND column_name = 'business_id' AND is_nullable = 'YES') THEN
        ALTER TABLE "inv_purchase_requests" ALTER COLUMN "business_id" SET NOT NULL;
    END IF;
END $$;

-- Add foreign key constraints if they don't exist
DO $$
BEGIN
    -- inv_purchase_orders
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'inv_purchase_orders_business_id_fkey'
    ) THEN
        ALTER TABLE "inv_purchase_orders" 
        ADD CONSTRAINT "inv_purchase_orders_business_id_fkey" 
        FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'inv_purchase_orders_branch_id_fkey'
    ) THEN
        ALTER TABLE "inv_purchase_orders" 
        ADD CONSTRAINT "inv_purchase_orders_branch_id_fkey" 
        FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL;
    END IF;
    
    -- inv_goods_received_notes
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'inv_goods_received_notes_business_id_fkey'
    ) THEN
        ALTER TABLE "inv_goods_received_notes" 
        ADD CONSTRAINT "inv_goods_received_notes_business_id_fkey" 
        FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'inv_goods_received_notes_branch_id_fkey'
    ) THEN
        ALTER TABLE "inv_goods_received_notes" 
        ADD CONSTRAINT "inv_goods_received_notes_branch_id_fkey" 
        FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL;
    END IF;
    
    -- inv_purchase_invoices
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'inv_purchase_invoices_business_id_fkey'
    ) THEN
        ALTER TABLE "inv_purchase_invoices" 
        ADD CONSTRAINT "inv_purchase_invoices_business_id_fkey" 
        FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'inv_purchase_invoices_branch_id_fkey'
    ) THEN
        ALTER TABLE "inv_purchase_invoices" 
        ADD CONSTRAINT "inv_purchase_invoices_branch_id_fkey" 
        FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL;
    END IF;
    
    -- inv_purchase_requests
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'inv_purchase_requests_business_id_fkey'
    ) THEN
        ALTER TABLE "inv_purchase_requests" 
        ADD CONSTRAINT "inv_purchase_requests_business_id_fkey" 
        FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'inv_purchase_requests_branch_id_fkey'
    ) THEN
        ALTER TABLE "inv_purchase_requests" 
        ADD CONSTRAINT "inv_purchase_requests_branch_id_fkey" 
        FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL;
    END IF;
END $$;

-- Add indexes if they don't exist
CREATE INDEX IF NOT EXISTS "inv_purchase_orders_business_id_idx" ON "inv_purchase_orders"("business_id");
CREATE INDEX IF NOT EXISTS "inv_purchase_orders_branch_id_idx" ON "inv_purchase_orders"("branch_id");
CREATE INDEX IF NOT EXISTS "inv_goods_received_notes_business_id_idx" ON "inv_goods_received_notes"("business_id");
CREATE INDEX IF NOT EXISTS "inv_goods_received_notes_branch_id_idx" ON "inv_goods_received_notes"("branch_id");
CREATE INDEX IF NOT EXISTS "inv_purchase_invoices_business_id_idx" ON "inv_purchase_invoices"("business_id");
CREATE INDEX IF NOT EXISTS "inv_purchase_invoices_branch_id_idx" ON "inv_purchase_invoices"("branch_id");
CREATE INDEX IF NOT EXISTS "inv_purchase_requests_business_id_idx" ON "inv_purchase_requests"("business_id");
CREATE INDEX IF NOT EXISTS "inv_purchase_requests_branch_id_idx" ON "inv_purchase_requests"("branch_id");

-- Drop the helper function
DROP FUNCTION IF EXISTS add_column_if_not_exists(text, text, text, text);

