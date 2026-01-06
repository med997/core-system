-- Migration Script: Supplier Opening Balances
-- This script migrates historical supplier balances to the system

-- Create temporary table for supplier opening balances
CREATE TABLE IF NOT EXISTS inv_supplier_opening_balances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id UUID NOT NULL REFERENCES inv_suppliers(id) ON DELETE CASCADE,
  balance_date DATE NOT NULL,
  opening_balance DECIMAL(15, 2) NOT NULL DEFAULT 0,
  currency VARCHAR(10) DEFAULT 'YER',
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT unique_supplier_balance_date UNIQUE (supplier_id, balance_date)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_supplier_opening_balances_supplier ON inv_supplier_opening_balances(supplier_id);
CREATE INDEX IF NOT EXISTS idx_supplier_opening_balances_date ON inv_supplier_opening_balances(balance_date);

-- Function to migrate supplier balances from external source
-- This function should be called with data from your legacy system
CREATE OR REPLACE FUNCTION migrate_supplier_balances(
  p_supplier_code VARCHAR(20),
  p_balance_date DATE,
  p_opening_balance DECIMAL(15, 2),
  p_currency VARCHAR(10) DEFAULT 'YER',
  p_notes TEXT DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
  v_supplier_id UUID;
  v_balance_id UUID;
BEGIN
  -- Find supplier by code
  SELECT id INTO v_supplier_id
  FROM inv_suppliers
  WHERE code = p_supplier_code;
  
  IF v_supplier_id IS NULL THEN
    RAISE EXCEPTION 'Supplier not found: %', p_supplier_code;
  END IF;
  
  -- Insert or update opening balance
  INSERT INTO inv_supplier_opening_balances (
    supplier_id,
    balance_date,
    opening_balance,
    currency,
    notes
  ) VALUES (
    v_supplier_id,
    p_balance_date,
    p_opening_balance,
    p_currency,
    p_notes
  )
  ON CONFLICT (supplier_id, balance_date)
  DO UPDATE SET
    opening_balance = EXCLUDED.opening_balance,
    currency = EXCLUDED.currency,
    notes = EXCLUDED.notes,
    updated_at = NOW()
  RETURNING id INTO v_balance_id;
  
  -- Create corresponding journal entry for opening balance
  -- This assumes you have a function to create journal entries
  -- You may need to adjust this based on your accounting system structure
  
  RETURN v_balance_id;
END;
$$ LANGUAGE plpgsql;

-- View to see supplier opening balances summary
CREATE OR REPLACE VIEW v_supplier_opening_balances_summary AS
SELECT 
  s.id AS supplier_id,
  s.code AS supplier_code,
  s.name AS supplier_name,
  sob.balance_date,
  sob.opening_balance,
  sob.currency,
  sob.notes
FROM inv_supplier_opening_balances sob
JOIN inv_suppliers s ON s.id = sob.supplier_id
ORDER BY sob.balance_date DESC, s.code;

-- Example usage:
-- SELECT migrate_supplier_balances('SUP001', '2024-01-01', 50000.00, 'YER', 'Opening balance from legacy system');

