-- Migration Script: Inventory Opening Balances
-- This script migrates historical inventory balances to the system

-- Create temporary table for inventory opening balances
CREATE TABLE IF NOT EXISTS inv_inventory_opening_balances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID NOT NULL REFERENCES inv_items(id) ON DELETE CASCADE,
  warehouse_id UUID NOT NULL REFERENCES inv_warehouses(id) ON DELETE CASCADE,
  location_id UUID REFERENCES inv_storage_locations(id) ON DELETE SET NULL,
  balance_date DATE NOT NULL,
  opening_quantity DECIMAL(15, 3) NOT NULL DEFAULT 0,
  opening_unit_cost DECIMAL(15, 4),
  opening_total_cost DECIMAL(15, 2),
  batch_number VARCHAR(100),
  serial_number VARCHAR(100),
  expiry_date DATE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT unique_inventory_balance UNIQUE (item_id, warehouse_id, location_id, batch_number, serial_number, balance_date)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_inventory_opening_balances_item ON inv_inventory_opening_balances(item_id);
CREATE INDEX IF NOT EXISTS idx_inventory_opening_balances_warehouse ON inv_inventory_opening_balances(warehouse_id);
CREATE INDEX IF NOT EXISTS idx_inventory_opening_balances_date ON inv_inventory_opening_balances(balance_date);

-- Function to migrate inventory balances from external source
CREATE OR REPLACE FUNCTION migrate_inventory_balances(
  p_item_code VARCHAR(50),
  p_warehouse_code VARCHAR(20),
  p_balance_date DATE,
  p_opening_quantity DECIMAL(15, 3),
  p_opening_unit_cost DECIMAL(15, 4) DEFAULT NULL,
  p_location_code VARCHAR(50) DEFAULT NULL,
  p_batch_number VARCHAR(100) DEFAULT NULL,
  p_serial_number VARCHAR(100) DEFAULT NULL,
  p_expiry_date DATE DEFAULT NULL,
  p_notes TEXT DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
  v_item_id UUID;
  v_warehouse_id UUID;
  v_location_id UUID;
  v_balance_id UUID;
  v_total_cost DECIMAL(15, 2);
BEGIN
  -- Find item by code
  SELECT id INTO v_item_id
  FROM inv_items
  WHERE code = p_item_code;
  
  IF v_item_id IS NULL THEN
    RAISE EXCEPTION 'Item not found: %', p_item_code;
  END IF;
  
  -- Find warehouse by code
  SELECT id INTO v_warehouse_id
  FROM inv_warehouses
  WHERE code = p_warehouse_code;
  
  IF v_warehouse_id IS NULL THEN
    RAISE EXCEPTION 'Warehouse not found: %', p_warehouse_code;
  END IF;
  
  -- Find location by code if provided
  IF p_location_code IS NOT NULL THEN
    SELECT id INTO v_location_id
    FROM inv_storage_locations
    WHERE code = p_location_code AND warehouse_id = v_warehouse_id;
  END IF;
  
  -- Calculate total cost
  IF p_opening_unit_cost IS NOT NULL THEN
    v_total_cost := p_opening_quantity * p_opening_unit_cost;
  END IF;
  
  -- Insert or update opening balance
  INSERT INTO inv_inventory_opening_balances (
    item_id,
    warehouse_id,
    location_id,
    balance_date,
    opening_quantity,
    opening_unit_cost,
    opening_total_cost,
    batch_number,
    serial_number,
    expiry_date,
    notes
  ) VALUES (
    v_item_id,
    v_warehouse_id,
    v_location_id,
    p_balance_date,
    p_opening_quantity,
    p_opening_unit_cost,
    v_total_cost,
    p_batch_number,
    p_serial_number,
    p_expiry_date,
    p_notes
  )
  ON CONFLICT (item_id, warehouse_id, location_id, batch_number, serial_number, balance_date)
  DO UPDATE SET
    opening_quantity = EXCLUDED.opening_quantity,
    opening_unit_cost = EXCLUDED.opening_unit_cost,
    opening_total_cost = EXCLUDED.opening_total_cost,
    expiry_date = EXCLUDED.expiry_date,
    notes = EXCLUDED.notes,
    updated_at = NOW()
  RETURNING id INTO v_balance_id;
  
  -- Create inventory record if it doesn't exist
  INSERT INTO inv_inventory (
    item_id,
    warehouse_id,
    location_id,
    quantity,
    unit_cost,
    total_cost,
    batch_number,
    serial_number,
    expiry_date,
    last_movement_date
  ) VALUES (
    v_item_id,
    v_warehouse_id,
    v_location_id,
    p_opening_quantity,
    p_opening_unit_cost,
    v_total_cost,
    p_batch_number,
    p_serial_number,
    p_expiry_date,
    p_balance_date
  )
  ON CONFLICT (item_id, warehouse_id, location_id, batch_number, serial_number)
  DO UPDATE SET
    quantity = inv_inventory.quantity + p_opening_quantity,
    unit_cost = COALESCE(p_opening_unit_cost, inv_inventory.unit_cost),
    total_cost = COALESCE(inv_inventory.total_cost, 0) + COALESCE(v_total_cost, 0),
    last_movement_date = GREATEST(inv_inventory.last_movement_date, p_balance_date);
  
  -- Create opening entry movement
  INSERT INTO inv_inventory_movements (
    movement_number,
    movement_date,
    movement_type,
    item_id,
    to_warehouse_id,
    to_location_id,
    quantity,
    unit_cost,
    total_cost,
    batch_number,
    serial_number,
    reference_type,
    notes
  ) VALUES (
    'OPEN-' || TO_CHAR(p_balance_date, 'YYYY') || '-' || LPAD((SELECT COUNT(*)::TEXT FROM inv_inventory_movements WHERE movement_date::date = p_balance_date), 6, '0'),
    p_balance_date,
    'in',
    v_item_id,
    v_warehouse_id,
    v_location_id,
    p_opening_quantity,
    p_opening_unit_cost,
    v_total_cost,
    p_batch_number,
    p_serial_number,
    'opening_balance',
    COALESCE(p_notes, 'Opening balance migration')
  );
  
  RETURN v_balance_id;
END;
$$ LANGUAGE plpgsql;

-- View to see inventory opening balances summary
CREATE OR REPLACE VIEW v_inventory_opening_balances_summary AS
SELECT 
  i.id AS item_id,
  i.code AS item_code,
  i.name AS item_name,
  w.code AS warehouse_code,
  w.name AS warehouse_name,
  sl.code AS location_code,
  iob.balance_date,
  iob.opening_quantity,
  iob.opening_unit_cost,
  iob.opening_total_cost,
  iob.batch_number,
  iob.serial_number,
  iob.expiry_date
FROM inv_inventory_opening_balances iob
JOIN inv_items i ON i.id = iob.item_id
JOIN inv_warehouses w ON w.id = iob.warehouse_id
LEFT JOIN inv_storage_locations sl ON sl.id = iob.location_id
ORDER BY iob.balance_date DESC, i.code, w.code;

-- Example usage:
-- SELECT migrate_inventory_balances('ITEM001', 'WH001', '2024-01-01', 100.00, 50.00, 'LOC001', NULL, NULL, NULL, 'Opening balance from legacy system');

