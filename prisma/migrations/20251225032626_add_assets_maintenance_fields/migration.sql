-- Migration: Add Assets and Maintenance System Fields
-- This migration adds all necessary fields for the assets and maintenance system

-- Add description column to assets if not exists
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'description'
    ) THEN
        ALTER TABLE assets ADD COLUMN description TEXT;
    END IF;
END $$;

-- Add other missing columns to assets table
DO $$
BEGIN
    -- Add serial_number if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'serial_number'
    ) THEN
        ALTER TABLE assets ADD COLUMN serial_number VARCHAR(100);
    END IF;
    
    -- Add barcode if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'barcode'
    ) THEN
        ALTER TABLE assets ADD COLUMN barcode VARCHAR(100);
    END IF;
    
    -- Add manufacturer if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'manufacturer'
    ) THEN
        ALTER TABLE assets ADD COLUMN manufacturer VARCHAR(255);
    END IF;
    
    -- Add model if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'model'
    ) THEN
        ALTER TABLE assets ADD COLUMN model VARCHAR(255);
    END IF;
    
    -- Add reference_type if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'reference_type'
    ) THEN
        ALTER TABLE assets ADD COLUMN reference_type VARCHAR(50);
    END IF;
    
    -- Add reference_id if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'reference_id'
    ) THEN
        ALTER TABLE assets ADD COLUMN reference_id UUID;
    END IF;
    
    -- Add purchase_date if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'purchase_date'
    ) THEN
        ALTER TABLE assets ADD COLUMN purchase_date DATE;
    END IF;
    
    -- Add purchase_cost if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'purchase_cost'
    ) THEN
        ALTER TABLE assets ADD COLUMN purchase_cost DECIMAL(15,2);
    END IF;
    
    -- Add installation_cost if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'installation_cost'
    ) THEN
        ALTER TABLE assets ADD COLUMN installation_cost DECIMAL(15,2);
    END IF;
    
    -- Add total_cost if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'total_cost'
    ) THEN
        ALTER TABLE assets ADD COLUMN total_cost DECIMAL(15,2);
    END IF;
    
    -- Add useful_life_months if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'useful_life_months'
    ) THEN
        ALTER TABLE assets ADD COLUMN useful_life_months INTEGER;
    END IF;
    
    -- Add salvage_value if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'salvage_value'
    ) THEN
        ALTER TABLE assets ADD COLUMN salvage_value DECIMAL(15,2);
    END IF;
    
    -- Add depreciation_method if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'depreciation_method'
    ) THEN
        ALTER TABLE assets ADD COLUMN depreciation_method VARCHAR(50);
    END IF;
    
    -- Add depreciation_start_date if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'depreciation_start_date'
    ) THEN
        ALTER TABLE assets ADD COLUMN depreciation_start_date DATE;
    END IF;
    
    -- Add current_value if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'current_value'
    ) THEN
        ALTER TABLE assets ADD COLUMN current_value DECIMAL(15,2);
    END IF;
    
    -- Add accumulated_depreciation if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'accumulated_depreciation'
    ) THEN
        ALTER TABLE assets ADD COLUMN accumulated_depreciation DECIMAL(15,2) DEFAULT 0;
    END IF;
    
    -- Add monthly_depreciation if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'monthly_depreciation'
    ) THEN
        ALTER TABLE assets ADD COLUMN monthly_depreciation DECIMAL(15,2);
    END IF;
    
    -- Add location if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'location'
    ) THEN
        ALTER TABLE assets ADD COLUMN location VARCHAR(255);
    END IF;
    
    -- Add location_lat if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'location_lat'
    ) THEN
        ALTER TABLE assets ADD COLUMN location_lat DECIMAL(10,8);
    END IF;
    
    -- Add location_lng if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'location_lng'
    ) THEN
        ALTER TABLE assets ADD COLUMN location_lng DECIMAL(11,8);
    END IF;
    
    -- Add custodian_id if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'custodian_id'
    ) THEN
        ALTER TABLE assets ADD COLUMN custodian_id UUID;
    END IF;
    
    -- Add warranty_start if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'warranty_start'
    ) THEN
        ALTER TABLE assets ADD COLUMN warranty_start DATE;
    END IF;
    
    -- Add warranty_end if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'warranty_end'
    ) THEN
        ALTER TABLE assets ADD COLUMN warranty_end DATE;
    END IF;
    
    -- Add condition if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'condition'
    ) THEN
        ALTER TABLE assets ADD COLUMN condition VARCHAR(20) DEFAULT 'good';
    END IF;
    
    -- Add disposal_date if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'disposal_date'
    ) THEN
        ALTER TABLE assets ADD COLUMN disposal_date DATE;
    END IF;
    
    -- Add disposal_reason if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'disposal_reason'
    ) THEN
        ALTER TABLE assets ADD COLUMN disposal_reason TEXT;
    END IF;
    
    -- Add disposal_value if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'disposal_value'
    ) THEN
        ALTER TABLE assets ADD COLUMN disposal_value DECIMAL(15,2);
    END IF;
    
    -- Add last_maintenance_date if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'last_maintenance_date'
    ) THEN
        ALTER TABLE assets ADD COLUMN last_maintenance_date DATE;
    END IF;
    
    -- Add deleted_at if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'deleted_at'
    ) THEN
        ALTER TABLE assets ADD COLUMN deleted_at TIMESTAMP;
    END IF;
    
    -- Add status if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'status'
    ) THEN
        ALTER TABLE assets ADD COLUMN status VARCHAR(20) DEFAULT 'active';
    END IF;
    
    -- Add created_at if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'created_at'
    ) THEN
        ALTER TABLE assets ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
    END IF;
    
    -- Add updated_at if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'assets' AND column_name = 'updated_at'
    ) THEN
        ALTER TABLE assets ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
    END IF;
END $$;

-- Add unique constraints
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'assets_business_id_asset_code_key'
    ) THEN
        ALTER TABLE assets ADD CONSTRAINT assets_business_id_asset_code_key UNIQUE (business_id, asset_code);
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'technicians_business_id_code_key'
    ) THEN
        ALTER TABLE technicians ADD CONSTRAINT technicians_business_id_code_key UNIQUE (business_id, code);
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'spare_parts_business_id_part_code_key'
    ) THEN
        ALTER TABLE spare_parts ADD CONSTRAINT spare_parts_business_id_part_code_key UNIQUE (business_id, part_code);
    END IF;
END $$;

-- Add missing columns to contractors table
DO $$
BEGIN
    -- Add contractor_code if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'contractors' AND column_name = 'contractor_code'
    ) THEN
        ALTER TABLE contractors ADD COLUMN contractor_code VARCHAR(20);
    END IF;
    
    -- Add contact_person if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'contractors' AND column_name = 'contact_person'
    ) THEN
        ALTER TABLE contractors ADD COLUMN contact_person VARCHAR(255);
    END IF;
    
    -- Add phone if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'contractors' AND column_name = 'phone'
    ) THEN
        ALTER TABLE contractors ADD COLUMN phone VARCHAR(20);
    END IF;
    
    -- Add email if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'contractors' AND column_name = 'email'
    ) THEN
        ALTER TABLE contractors ADD COLUMN email VARCHAR(255);
    END IF;
    
    -- Add address if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'contractors' AND column_name = 'address'
    ) THEN
        ALTER TABLE contractors ADD COLUMN address TEXT;
    END IF;
    
    -- Add tax_number if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'contractors' AND column_name = 'tax_number'
    ) THEN
        ALTER TABLE contractors ADD COLUMN tax_number VARCHAR(50);
    END IF;
    
    -- Add bank_account if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'contractors' AND column_name = 'bank_account'
    ) THEN
        ALTER TABLE contractors ADD COLUMN bank_account VARCHAR(50);
    END IF;
    
    -- Add specializations if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'contractors' AND column_name = 'specializations'
    ) THEN
        ALTER TABLE contractors ADD COLUMN specializations JSONB DEFAULT '[]';
    END IF;
    
    -- Add rating if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'contractors' AND column_name = 'rating'
    ) THEN
        ALTER TABLE contractors ADD COLUMN rating DECIMAL(3,2) DEFAULT 0;
    END IF;
    
    -- Add status if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'contractors' AND column_name = 'status'
    ) THEN
        ALTER TABLE contractors ADD COLUMN status VARCHAR(20) DEFAULT 'active';
    END IF;
    
    -- Add notes if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'contractors' AND column_name = 'notes'
    ) THEN
        ALTER TABLE contractors ADD COLUMN notes TEXT;
    END IF;
    
    -- Add created_at if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'contractors' AND column_name = 'created_at'
    ) THEN
        ALTER TABLE contractors ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
    END IF;
    
    -- Add updated_at if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'contractors' AND column_name = 'updated_at'
    ) THEN
        ALTER TABLE contractors ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
    END IF;
END $$;

-- Add indexes
CREATE INDEX IF NOT EXISTS technicians_business_id_idx ON technicians(business_id);
CREATE INDEX IF NOT EXISTS spare_parts_business_id_idx ON spare_parts(business_id);
CREATE INDEX IF NOT EXISTS assets_status_idx ON assets(status);
CREATE INDEX IF NOT EXISTS assets_reference_idx ON assets(reference_type, reference_id);
