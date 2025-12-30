-- AlterTable
ALTER TABLE "stations" ADD COLUMN     "branch_id" UUID;

-- CreateTable
CREATE TABLE "projects" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "station_id" UUID,
    "manager_id" UUID,
    "name" VARCHAR(255) NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "budget" DECIMAL(15,2),
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "duration_weeks" INTEGER,
    "status" VARCHAR(50) NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_plans" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "budget" DECIMAL(15,2),

    CONSTRAINT "project_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_tasks" (
    "id" UUID NOT NULL,
    "plan_id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "cost" DECIMAL(15,2),
    "duration" INTEGER,
    "start_date" DATE,
    "end_date" DATE,
    "status" VARCHAR(50) NOT NULL DEFAULT 'pending',
    "progress" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "project_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_milestones" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "planned_date" DATE NOT NULL,
    "actual_date" DATE,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "is_critical" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "project_milestones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "critical_path_cache" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "critical_tasks" JSONB NOT NULL,
    "total_duration" INTEGER,
    "earliest_finish" DATE,
    "latest_finish" DATE,
    "calculated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "critical_path_cache_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_baselines" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "baseline_number" INTEGER NOT NULL DEFAULT 1,
    "name" VARCHAR(100),
    "description" TEXT,
    "baseline_data" JSONB NOT NULL,
    "created_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_baselines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_items" (
    "id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "name_en" VARCHAR(200),
    "description" TEXT,
    "category_id" UUID NOT NULL,
    "unit_id" UUID NOT NULL,
    "barcode" VARCHAR(100),
    "purchase_price" DECIMAL(15,2),
    "selling_price" DECIMAL(15,2),
    "last_purchase_price" DECIMAL(15,2),
    "average_cost" DECIMAL(15,2),
    "minimum_stock" DECIMAL(15,3) NOT NULL DEFAULT 0,
    "maximum_stock" DECIMAL(15,3),
    "reorder_point" DECIMAL(15,3),
    "reorder_quantity" DECIMAL(15,3),
    "inventory_account_id" UUID,
    "cogs_account_id" UUID,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_stockable" BOOLEAN NOT NULL DEFAULT true,
    "is_purchasable" BOOLEAN NOT NULL DEFAULT true,
    "track_serial" BOOLEAN NOT NULL DEFAULT false,
    "track_batch" BOOLEAN NOT NULL DEFAULT false,
    "track_expiry" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inv_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_categories" (
    "id" UUID NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "parent_id" UUID,
    "level" INTEGER NOT NULL DEFAULT 1,
    "path" VARCHAR(500),
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_units" (
    "id" UUID NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "name_en" VARCHAR(50),
    "base_unit_id" UUID,
    "conversion_factor" DECIMAL(15,6) NOT NULL DEFAULT 1,
    "is_base" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_warehouses" (
    "id" UUID NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "type" VARCHAR(50),
    "location" VARCHAR(200),
    "address" TEXT,
    "manager_id" UUID,
    "stock_condition" VARCHAR(50) DEFAULT 'new',
    "allow_negative" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "inventory_account_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inv_warehouses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_storage_locations" (
    "id" UUID NOT NULL,
    "warehouse_id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(100),
    "zone" VARCHAR(50),
    "rack" VARCHAR(50),
    "shelf" VARCHAR(50),
    "bin" VARCHAR(50),
    "capacity" DECIMAL(15,3),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_storage_locations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_inventory" (
    "id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "warehouse_id" UUID NOT NULL,
    "location_id" UUID,
    "quantity" DECIMAL(15,3) NOT NULL DEFAULT 0,
    "reserved_quantity" DECIMAL(15,3) NOT NULL DEFAULT 0,
    "batch_number" VARCHAR(100),
    "serial_number" VARCHAR(100),
    "expiry_date" DATE,
    "unit_cost" DECIMAL(15,4),
    "total_cost" DECIMAL(15,2),
    "last_movement_date" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inv_inventory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_inventory_movements" (
    "id" UUID NOT NULL,
    "movement_number" VARCHAR(50) NOT NULL,
    "movement_date" TIMESTAMP(3) NOT NULL,
    "movement_type" VARCHAR(50) NOT NULL,
    "item_id" UUID NOT NULL,
    "from_warehouse_id" UUID,
    "to_warehouse_id" UUID,
    "from_location_id" UUID,
    "to_location_id" UUID,
    "quantity" DECIMAL(15,3) NOT NULL,
    "unit_cost" DECIMAL(15,4),
    "total_cost" DECIMAL(15,2),
    "reference_type" VARCHAR(50),
    "reference_id" UUID,
    "batch_number" VARCHAR(100),
    "serial_number" VARCHAR(100),
    "notes" TEXT,
    "created_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_inventory_movements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_suppliers" (
    "id" UUID NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "name_en" VARCHAR(200),
    "type" VARCHAR(50),
    "phone" VARCHAR(20),
    "mobile" VARCHAR(20),
    "email" VARCHAR(100),
    "website" VARCHAR(200),
    "address" TEXT,
    "city" VARCHAR(100),
    "country" VARCHAR(100),
    "tax_number" VARCHAR(50),
    "commercial_register" VARCHAR(50),
    "payment_terms" VARCHAR(50),
    "credit_limit" DECIMAL(15,2),
    "currency" VARCHAR(10) NOT NULL DEFAULT 'YER',
    "rating" DECIMAL(3,2),
    "is_approved" BOOLEAN NOT NULL DEFAULT false,
    "is_blacklisted" BOOLEAN NOT NULL DEFAULT false,
    "account_id" UUID,
    "status" VARCHAR(20) NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "category_id" UUID,

    CONSTRAINT "inv_suppliers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_purchase_requests" (
    "id" UUID NOT NULL,
    "request_number" VARCHAR(50) NOT NULL,
    "request_date" DATE NOT NULL,
    "department_id" UUID,
    "requested_by" UUID,
    "priority" VARCHAR(20) NOT NULL DEFAULT 'normal',
    "purpose" TEXT,
    "notes" TEXT,
    "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
    "approved_by" UUID,
    "approved_at" TIMESTAMP(3),
    "rejection_reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inv_purchase_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_purchase_request_items" (
    "id" UUID NOT NULL,
    "request_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "quantity" DECIMAL(15,3) NOT NULL,
    "unit_id" UUID,
    "estimated_price" DECIMAL(15,2),
    "specifications" TEXT,
    "preferred_supplier_id" UUID,
    "required_date" DATE,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_purchase_request_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_supplier_quotations" (
    "id" UUID NOT NULL,
    "quotation_number" VARCHAR(50),
    "supplier_id" UUID NOT NULL,
    "quotation_date" DATE,
    "validity_date" DATE,
    "total_amount" DECIMAL(15,2),
    "currency" VARCHAR(10) NOT NULL DEFAULT 'YER',
    "status" VARCHAR(20) NOT NULL DEFAULT 'received',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_supplier_quotations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_purchase_orders" (
    "id" UUID NOT NULL,
    "order_number" VARCHAR(50) NOT NULL,
    "order_date" DATE NOT NULL,
    "supplier_id" UUID NOT NULL,
    "purchase_request_id" UUID,
    "quotation_id" UUID,
    "subtotal" DECIMAL(15,2),
    "tax_amount" DECIMAL(15,2),
    "discount_amount" DECIMAL(15,2),
    "total_amount" DECIMAL(15,2),
    "currency" VARCHAR(10) NOT NULL DEFAULT 'YER',
    "payment_terms" VARCHAR(50),
    "delivery_terms" TEXT,
    "expected_delivery" DATE,
    "warehouse_id" UUID,
    "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
    "notes" TEXT,
    "created_by" UUID,
    "approved_by" UUID,
    "approved_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inv_purchase_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_purchase_order_items" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "quantity" DECIMAL(15,3) NOT NULL,
    "unit_id" UUID,
    "unit_price" DECIMAL(15,4) NOT NULL,
    "discount_percent" DECIMAL(5,2) DEFAULT 0,
    "discount_amount" DECIMAL(15,2) DEFAULT 0,
    "tax_percent" DECIMAL(5,2) DEFAULT 0,
    "tax_amount" DECIMAL(15,2) DEFAULT 0,
    "total_amount" DECIMAL(15,2),
    "received_quantity" DECIMAL(15,3) NOT NULL DEFAULT 0,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_purchase_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_goods_received_notes" (
    "id" UUID NOT NULL,
    "grn_number" VARCHAR(50) NOT NULL,
    "grn_date" DATE NOT NULL,
    "purchase_order_id" UUID,
    "supplier_id" UUID,
    "warehouse_id" UUID,
    "delivery_note_number" VARCHAR(100),
    "invoice_number" VARCHAR(100),
    "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
    "notes" TEXT,
    "received_by" UUID,
    "inspected_by" UUID,
    "inspected_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inv_goods_received_notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_grn_items" (
    "id" UUID NOT NULL,
    "grn_id" UUID NOT NULL,
    "po_item_id" UUID,
    "item_id" UUID NOT NULL,
    "ordered_quantity" DECIMAL(15,3),
    "received_quantity" DECIMAL(15,3) NOT NULL,
    "accepted_quantity" DECIMAL(15,3),
    "rejected_quantity" DECIMAL(15,3) DEFAULT 0,
    "unit_id" UUID,
    "unit_cost" DECIMAL(15,4),
    "batch_number" VARCHAR(100),
    "serial_numbers" TEXT[],
    "expiry_date" DATE,
    "inspection_status" VARCHAR(20),
    "rejection_reason" TEXT,
    "location_id" UUID,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_grn_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_meter_status_tracking" (
    "id" UUID NOT NULL,
    "serial_number" VARCHAR(100) NOT NULL,
    "item_id" UUID,
    "current_status" VARCHAR(50) NOT NULL DEFAULT 'in_main_warehouse',
    "current_warehouse_id" UUID,
    "current_station_id" UUID,
    "current_holder_id" UUID,
    "customer_id" UUID,
    "received_date" DATE,
    "issued_to_station_date" DATE,
    "issued_to_technician_date" DATE,
    "installation_date" DATE,
    "purchase_order_id" UUID,
    "grn_id" UUID,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inv_meter_status_tracking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_purchase_invoices" (
    "id" UUID NOT NULL,
    "invoice_number" VARCHAR(50) NOT NULL,
    "supplier_invoice_number" VARCHAR(100),
    "invoice_date" DATE NOT NULL,
    "due_date" DATE,
    "supplier_id" UUID,
    "purchase_order_id" UUID,
    "grn_id" UUID,
    "subtotal" DECIMAL(15,2),
    "tax_amount" DECIMAL(15,2),
    "discount_amount" DECIMAL(15,2),
    "total_amount" DECIMAL(15,2),
    "paid_amount" DECIMAL(15,2) DEFAULT 0,
    "currency" VARCHAR(10) NOT NULL DEFAULT 'YER',
    "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
    "posted_by" UUID,
    "posted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inv_purchase_invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_supplier_payments" (
    "id" UUID NOT NULL,
    "payment_number" VARCHAR(50) NOT NULL,
    "payment_date" DATE NOT NULL,
    "supplier_id" UUID,
    "invoice_id" UUID,
    "amount" DECIMAL(15,2) NOT NULL,
    "currency" VARCHAR(10) NOT NULL DEFAULT 'YER',
    "payment_method" VARCHAR(50),
    "reference_number" VARCHAR(100),
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "notes" TEXT,
    "created_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_supplier_payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_stock_counts" (
    "id" UUID NOT NULL,
    "count_number" VARCHAR(50) NOT NULL,
    "count_date" DATE NOT NULL,
    "warehouse_id" UUID,
    "count_type" VARCHAR(50),
    "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
    "notes" TEXT,
    "created_by" UUID,
    "approved_by" UUID,
    "approved_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inv_stock_counts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_stock_count_items" (
    "id" UUID NOT NULL,
    "count_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "location_id" UUID,
    "system_quantity" DECIMAL(15,3),
    "counted_quantity" DECIMAL(15,3),
    "batch_number" VARCHAR(100),
    "serial_number" VARCHAR(100),
    "notes" TEXT,
    "counted_by" UUID,
    "counted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_stock_count_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_inventory_adjustments" (
    "id" UUID NOT NULL,
    "adjustment_number" VARCHAR(50) NOT NULL,
    "adjustment_date" DATE NOT NULL,
    "warehouse_id" UUID,
    "stock_count_id" UUID,
    "adjustment_type" VARCHAR(50),
    "reason" VARCHAR(200),
    "total_value" DECIMAL(15,2),
    "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
    "created_by" UUID,
    "approved_by" UUID,
    "approved_at" TIMESTAMP(3),
    "journal_entry_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_inventory_adjustments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_damaged_inventory" (
    "id" UUID NOT NULL,
    "component_type" VARCHAR(50) NOT NULL,
    "serial_number" VARCHAR(100),
    "source_type" VARCHAR(50),
    "damage_reason" VARCHAR(200),
    "damage_description" TEXT,
    "damage_date" DATE,
    "warehouse_id" UUID,
    "status" VARCHAR(50) NOT NULL DEFAULT 'pending_inspection',
    "decision" VARCHAR(50),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inv_damaged_inventory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_repair_orders" (
    "id" UUID NOT NULL,
    "order_number" VARCHAR(50) NOT NULL,
    "damaged_item_id" UUID,
    "repair_type" VARCHAR(50),
    "estimated_cost" DECIMAL(15,2),
    "actual_cost" DECIMAL(15,2),
    "start_date" DATE,
    "status" VARCHAR(50) NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_repair_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_purchase_matches" (
    "id" UUID NOT NULL,
    "purchase_order_id" UUID NOT NULL,
    "grn_id" UUID NOT NULL,
    "supplier_invoice_id" UUID,
    "match_status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "quantity_variance" DECIMAL(15,3) NOT NULL DEFAULT 0,
    "price_variance" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "total_variance" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "variance_percent" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "tolerance_percent" DECIMAL(5,2) NOT NULL DEFAULT 5.00,
    "approved_by" UUID,
    "approved_at" TIMESTAMP(3),
    "approval_notes" TEXT,
    "matched_by" UUID,
    "matched_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inv_purchase_matches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_purchase_match_items" (
    "id" UUID NOT NULL,
    "match_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "item_code" VARCHAR(50),
    "item_name" VARCHAR(200),
    "po_quantity" DECIMAL(15,3),
    "po_unit_price" DECIMAL(15,2),
    "po_total" DECIMAL(15,2),
    "grn_quantity" DECIMAL(15,3),
    "grn_condition" VARCHAR(20),
    "invoice_quantity" DECIMAL(15,3),
    "invoice_unit_price" DECIMAL(15,2),
    "invoice_total" DECIMAL(15,2),
    "quantity_variance" DECIMAL(15,3),
    "price_variance" DECIMAL(15,2),
    "total_variance" DECIMAL(15,2),
    "item_status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_purchase_match_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_matching_tolerances" (
    "id" UUID NOT NULL,
    "supplier_id" UUID,
    "item_category_id" UUID,
    "quantity_tolerance_percent" DECIMAL(5,2) NOT NULL DEFAULT 5.00,
    "price_tolerance_percent" DECIMAL(5,2) NOT NULL DEFAULT 2.00,
    "total_tolerance_amount" DECIMAL(15,2) NOT NULL DEFAULT 100.00,
    "action_on_exceed" VARCHAR(20) NOT NULL DEFAULT 'require_approval',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_matching_tolerances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_supplier_contacts" (
    "id" UUID NOT NULL,
    "supplier_id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "position" VARCHAR(100),
    "department" VARCHAR(100),
    "phone" VARCHAR(20),
    "mobile" VARCHAR(20),
    "email" VARCHAR(255),
    "whatsapp" VARCHAR(20),
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "preferred_contact_method" VARCHAR(20) DEFAULT 'phone',
    "notes" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inv_supplier_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_supplier_bank_accounts" (
    "id" UUID NOT NULL,
    "supplier_id" UUID NOT NULL,
    "bank_name" VARCHAR(255) NOT NULL,
    "bank_branch" VARCHAR(255),
    "account_name" VARCHAR(255) NOT NULL,
    "account_number" VARCHAR(50) NOT NULL,
    "iban" VARCHAR(50),
    "swift_code" VARCHAR(20),
    "currency" VARCHAR(3) NOT NULL DEFAULT 'YER',
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "verified_at" TIMESTAMP(3),
    "verified_by" UUID,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_supplier_bank_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_supplier_categories" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "parent_id" UUID,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_supplier_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_supplier_ratings" (
    "id" UUID NOT NULL,
    "supplier_id" UUID NOT NULL,
    "period_start" DATE NOT NULL,
    "period_end" DATE NOT NULL,
    "quality_score" DECIMAL(3,2) NOT NULL DEFAULT 0,
    "delivery_score" DECIMAL(3,2) NOT NULL DEFAULT 0,
    "price_score" DECIMAL(3,2) NOT NULL DEFAULT 0,
    "service_score" DECIMAL(3,2) NOT NULL DEFAULT 0,
    "communication_score" DECIMAL(3,2) NOT NULL DEFAULT 0,
    "overall_score" DECIMAL(3,2) NOT NULL,
    "total_orders" INTEGER NOT NULL DEFAULT 0,
    "on_time_deliveries" INTEGER NOT NULL DEFAULT 0,
    "quality_issues" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "evaluated_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_supplier_ratings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_supplier_incidents" (
    "id" UUID NOT NULL,
    "supplier_id" UUID NOT NULL,
    "incident_type" VARCHAR(50) NOT NULL,
    "severity" VARCHAR(20) NOT NULL DEFAULT 'medium',
    "related_po_id" UUID,
    "related_grn_id" UUID,
    "description" TEXT NOT NULL,
    "resolution" TEXT,
    "status" VARCHAR(20) NOT NULL DEFAULT 'open',
    "reported_by" UUID NOT NULL,
    "resolved_by" UUID,
    "reported_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMP(3),

    CONSTRAINT "inv_supplier_incidents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_payment_vouchers" (
    "id" UUID NOT NULL,
    "voucher_number" VARCHAR(20) NOT NULL,
    "voucher_date" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "supplier_id" UUID NOT NULL,
    "total_amount" DECIMAL(15,2) NOT NULL,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'YER',
    "exchange_rate" DECIMAL(10,4) NOT NULL DEFAULT 1,
    "payment_method" VARCHAR(20) NOT NULL,
    "bank_account_id" UUID,
    "check_number" VARCHAR(50),
    "check_date" DATE,
    "transaction_reference" VARCHAR(100),
    "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
    "due_date" DATE,
    "payment_date" DATE,
    "prepared_by" UUID NOT NULL,
    "approved_by" UUID,
    "approved_at" TIMESTAMP(3),
    "paid_by" UUID,
    "paid_at" TIMESTAMP(3),
    "notes" TEXT,
    "journal_entry_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inv_payment_vouchers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_payment_voucher_items" (
    "id" UUID NOT NULL,
    "voucher_id" UUID NOT NULL,
    "invoice_id" UUID NOT NULL,
    "invoice_amount" DECIMAL(15,2) NOT NULL,
    "paid_amount" DECIMAL(15,2) NOT NULL,
    "discount_amount" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "notes" TEXT,

    CONSTRAINT "inv_payment_voucher_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_grn_quality_checks" (
    "id" UUID NOT NULL,
    "grn_id" UUID NOT NULL,
    "grn_item_id" UUID NOT NULL,
    "check_type" VARCHAR(50) NOT NULL,
    "check_description" VARCHAR(255) NOT NULL,
    "result" VARCHAR(20) NOT NULL,
    "notes" TEXT,
    "attachments" JSONB,
    "checked_by" UUID NOT NULL,
    "checked_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_grn_quality_checks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_grn_attachments" (
    "id" UUID NOT NULL,
    "grn_id" UUID NOT NULL,
    "attachment_type" VARCHAR(50) NOT NULL,
    "file_name" VARCHAR(255) NOT NULL,
    "file_path" VARCHAR(500) NOT NULL,
    "file_size" INTEGER,
    "mime_type" VARCHAR(100),
    "description" TEXT,
    "uploaded_by" UUID NOT NULL,
    "uploaded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_grn_attachments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_purchase_request_workflow" (
    "id" UUID NOT NULL,
    "request_id" UUID NOT NULL,
    "step_number" INTEGER NOT NULL,
    "step_name" VARCHAR(100) NOT NULL,
    "approver_id" UUID,
    "approver_role" VARCHAR(100),
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "decision_date" TIMESTAMP(3),
    "comments" TEXT,
    "amount_limit" DECIMAL(15,2),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_purchase_request_workflow_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_purchase_order_terms" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "term_type" VARCHAR(50) NOT NULL,
    "description" TEXT NOT NULL,
    "value" DECIMAL(15,2),
    "percentage" DECIMAL(5,2),
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_purchase_order_terms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inv_purchase_order_sends" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "send_method" VARCHAR(20) NOT NULL,
    "recipient_email" VARCHAR(255),
    "recipient_name" VARCHAR(255),
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "sent_at" TIMESTAMP(3),
    "delivered_at" TIMESTAMP(3),
    "pdf_file_path" VARCHAR(500),
    "error_message" TEXT,
    "sent_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inv_purchase_order_sends_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collectors" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "user_id" UUID,
    "code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(20),
    "assigned_area" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "collectors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collector_submissions" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "station_id" UUID,
    "collector_id" UUID NOT NULL,
    "submission_date" DATE NOT NULL,
    "submission_number" VARCHAR(20) NOT NULL,
    "total_amount" DECIMAL(15,2) NOT NULL,
    "invoices_count" INTEGER NOT NULL DEFAULT 0,
    "revenue_type" VARCHAR(50),
    "received_by" UUID,
    "received_at" TIMESTAMP(3),
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "journal_entry_id" UUID,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "collector_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collector_submission_details" (
    "id" UUID NOT NULL,
    "submission_id" UUID NOT NULL,
    "invoice_id" UUID,
    "customer_id" UUID,
    "amount" DECIMAL(15,2) NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "collector_submission_details_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cash_deposits" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "station_id" UUID,
    "deposit_date" DATE NOT NULL,
    "bank_account_id" UUID NOT NULL,
    "amount" DECIMAL(15,2) NOT NULL,
    "deposit_slip_number" VARCHAR(50),
    "deposited_by" UUID,
    "confirmed" BOOLEAN NOT NULL DEFAULT false,
    "confirmed_by" UUID,
    "confirmed_at" TIMESTAMP(3),
    "journal_entry_id" UUID,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cash_deposits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "financial_custodies" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "custody_number" VARCHAR(20) NOT NULL,
    "custody_type" VARCHAR(30) NOT NULL,
    "employee_id" UUID,
    "employee_name" VARCHAR(200),
    "department_id" UUID,
    "reference_type" VARCHAR(30),
    "reference_id" UUID,
    "requested_amount" DECIMAL(15,2) NOT NULL,
    "approved_amount" DECIMAL(15,2),
    "currency" VARCHAR(3) NOT NULL DEFAULT 'YER',
    "spent_amount" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "returned_amount" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "deducted_amount" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "request_date" DATE NOT NULL,
    "issue_date" DATE,
    "expected_settlement_date" DATE,
    "actual_settlement_date" DATE,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "approved_by" UUID,
    "approved_at" TIMESTAMP(3),
    "rejection_reason" TEXT,
    "issued_by" UUID,
    "issued_at" TIMESTAMP(3),
    "payment_method" VARCHAR(20),
    "settled_by" UUID,
    "settled_at" TIMESTAMP(3),
    "issue_journal_entry_id" UUID,
    "settlement_journal_entry_id" UUID,
    "purpose" TEXT NOT NULL,
    "notes" TEXT,
    "created_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "financial_custodies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "custody_settlement_documents" (
    "id" UUID NOT NULL,
    "custody_id" UUID NOT NULL,
    "document_type" VARCHAR(30) NOT NULL,
    "document_number" VARCHAR(50),
    "document_date" DATE NOT NULL,
    "vendor_name" VARCHAR(200),
    "description" TEXT,
    "amount" DECIMAL(15,2) NOT NULL,
    "vat_amount" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "total_amount" DECIMAL(15,2) NOT NULL,
    "attachment_url" TEXT,
    "attachment_name" VARCHAR(200),
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "verified_by" UUID,
    "verified_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "custody_settlement_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_orders" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "station_id" UUID,
    "payment_order_number" VARCHAR(20) NOT NULL,
    "source_system" VARCHAR(30) NOT NULL,
    "source_type" VARCHAR(30) NOT NULL,
    "source_id" UUID,
    "source_reference" VARCHAR(50),
    "beneficiary_type" VARCHAR(20) NOT NULL,
    "beneficiary_id" UUID,
    "beneficiary_name" VARCHAR(200) NOT NULL,
    "beneficiary_account" VARCHAR(50),
    "amount" DECIMAL(15,2) NOT NULL,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'YER',
    "description" TEXT,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "created_by" UUID,
    "approved_by" UUID,
    "approved_at" TIMESTAMP(3),
    "paid_by" UUID,
    "paid_at" TIMESTAMP(3),
    "payment_method" VARCHAR(20),
    "payment_reference" VARCHAR(100),
    "journal_entry_id" UUID,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "opening_balance_entries" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "entry_number" VARCHAR(20) NOT NULL,
    "entry_date" DATE NOT NULL,
    "description" TEXT,
    "entry_type" VARCHAR(30) NOT NULL,
    "source_batch_id" UUID,
    "total_debit" DECIMAL(15,2) NOT NULL,
    "total_credit" DECIMAL(15,2) NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
    "prepared_by" UUID,
    "approved_by" UUID,
    "posted_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approved_at" TIMESTAMP(3),
    "posted_at" TIMESTAMP(3),
    "journal_entry_id" UUID,

    CONSTRAINT "opening_balance_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "opening_balance_details" (
    "id" UUID NOT NULL,
    "entry_id" UUID NOT NULL,
    "account_id" UUID NOT NULL,
    "debit_amount" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "credit_amount" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "description" TEXT,
    "reference_type" VARCHAR(30),
    "reference_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "opening_balance_details_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "service_catalog" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "service_code" VARCHAR(30) NOT NULL,
    "service_name" VARCHAR(200) NOT NULL,
    "service_name_en" VARCHAR(200),
    "description" TEXT,
    "category" VARCHAR(50) NOT NULL,
    "default_cost" DECIMAL(15,2) NOT NULL,
    "cost_type" VARCHAR(20) NOT NULL DEFAULT 'fixed',
    "unit_of_measure" VARCHAR(20),
    "technician_fee" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "fee_type" VARCHAR(20) NOT NULL DEFAULT 'fixed',
    "fee_percentage" DECIMAL(5,2),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_billable_to_customer" BOOLEAN NOT NULL DEFAULT true,
    "revenue_account_id" UUID,
    "expense_account_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "service_catalog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "station_service_pricing" (
    "id" UUID NOT NULL,
    "station_id" UUID NOT NULL,
    "service_id" UUID NOT NULL,
    "custom_cost" DECIMAL(15,2),
    "custom_technician_fee" DECIMAL(15,2),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "station_service_pricing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "companies" (
    "id" UUID NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "name_ar" VARCHAR(200) NOT NULL,
    "name_en" VARCHAR(200),
    "legal_name" VARCHAR(300),
    "registration_number" VARCHAR(50),
    "tax_number" VARCHAR(50),
    "address" TEXT,
    "city" VARCHAR(100),
    "country" VARCHAR(100) NOT NULL DEFAULT 'اليمن',
    "phone" VARCHAR(20),
    "email" VARCHAR(100),
    "website" VARCHAR(200),
    "fiscal_year_start" INTEGER NOT NULL DEFAULT 1,
    "default_currency" VARCHAR(3) NOT NULL DEFAULT 'YER',
    "timezone" VARCHAR(50) NOT NULL DEFAULT 'Asia/Aden',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "branches" (
    "id" UUID NOT NULL,
    "company_id" UUID NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "name_ar" VARCHAR(200) NOT NULL,
    "name_en" VARCHAR(200),
    "region" VARCHAR(100),
    "city" VARCHAR(100),
    "address" TEXT,
    "phone" VARCHAR(20),
    "email" VARCHAR(100),
    "manager_id" UUID,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "branches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_scopes" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "scope_type" VARCHAR(20) NOT NULL,
    "scope_id" UUID NOT NULL,
    "role_id" UUID NOT NULL,
    "can_view" BOOLEAN NOT NULL DEFAULT true,
    "can_create" BOOLEAN NOT NULL DEFAULT false,
    "can_edit" BOOLEAN NOT NULL DEFAULT false,
    "can_delete" BOOLEAN NOT NULL DEFAULT false,
    "can_approve" BOOLEAN NOT NULL DEFAULT false,
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_scopes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "migration_projects" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "project_code" VARCHAR(20) NOT NULL,
    "project_name" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "source_system" VARCHAR(100),
    "target_module" VARCHAR(100),
    "planned_start_date" DATE,
    "planned_end_date" DATE,
    "actual_start_date" DATE,
    "actual_end_date" DATE,
    "status" VARCHAR(20) NOT NULL DEFAULT 'planning',
    "total_records" INTEGER NOT NULL DEFAULT 0,
    "migrated_records" INTEGER NOT NULL DEFAULT 0,
    "failed_records" INTEGER NOT NULL DEFAULT 0,
    "project_manager_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "migration_projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "migration_phases" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "phase_number" INTEGER NOT NULL,
    "phase_name" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "planned_start_date" DATE,
    "planned_end_date" DATE,
    "actual_start_date" DATE,
    "actual_end_date" DATE,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "migration_phases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "import_templates" (
    "id" UUID NOT NULL,
    "project_id" UUID,
    "template_name" VARCHAR(200) NOT NULL,
    "template_type" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "file_url" TEXT,
    "file_name" VARCHAR(200),
    "file_size" INTEGER,
    "columns" JSONB,
    "validation_rules" JSONB,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "import_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "import_jobs" (
    "id" UUID NOT NULL,
    "project_id" UUID,
    "template_id" UUID,
    "business_id" UUID NOT NULL,
    "job_name" VARCHAR(200) NOT NULL,
    "job_type" VARCHAR(50) NOT NULL,
    "file_url" TEXT,
    "file_name" VARCHAR(200),
    "file_size" INTEGER,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "total_rows" INTEGER NOT NULL DEFAULT 0,
    "processed_rows" INTEGER NOT NULL DEFAULT 0,
    "successful_rows" INTEGER NOT NULL DEFAULT 0,
    "failed_rows" INTEGER NOT NULL DEFAULT 0,
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "result_summary" JSONB,
    "created_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "import_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "import_errors" (
    "id" UUID NOT NULL,
    "job_id" UUID NOT NULL,
    "row_number" INTEGER NOT NULL,
    "column_name" VARCHAR(100),
    "error_type" VARCHAR(50) NOT NULL,
    "error_message" TEXT NOT NULL,
    "row_data" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "import_errors_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "critical_path_cache_project_id_key" ON "critical_path_cache"("project_id");

-- CreateIndex
CREATE UNIQUE INDEX "project_baselines_project_id_baseline_number_key" ON "project_baselines"("project_id", "baseline_number");

-- CreateIndex
CREATE UNIQUE INDEX "inv_items_code_key" ON "inv_items"("code");

-- CreateIndex
CREATE UNIQUE INDEX "inv_categories_code_key" ON "inv_categories"("code");

-- CreateIndex
CREATE UNIQUE INDEX "inv_units_code_key" ON "inv_units"("code");

-- CreateIndex
CREATE UNIQUE INDEX "inv_warehouses_code_key" ON "inv_warehouses"("code");

-- CreateIndex
CREATE UNIQUE INDEX "inv_inventory_item_id_warehouse_id_location_id_batch_number_key" ON "inv_inventory"("item_id", "warehouse_id", "location_id", "batch_number", "serial_number");

-- CreateIndex
CREATE UNIQUE INDEX "inv_inventory_movements_movement_number_key" ON "inv_inventory_movements"("movement_number");

-- CreateIndex
CREATE UNIQUE INDEX "inv_suppliers_code_key" ON "inv_suppliers"("code");

-- CreateIndex
CREATE UNIQUE INDEX "inv_purchase_requests_request_number_key" ON "inv_purchase_requests"("request_number");

-- CreateIndex
CREATE UNIQUE INDEX "inv_purchase_orders_order_number_key" ON "inv_purchase_orders"("order_number");

-- CreateIndex
CREATE UNIQUE INDEX "inv_goods_received_notes_grn_number_key" ON "inv_goods_received_notes"("grn_number");

-- CreateIndex
CREATE UNIQUE INDEX "inv_meter_status_tracking_serial_number_key" ON "inv_meter_status_tracking"("serial_number");

-- CreateIndex
CREATE UNIQUE INDEX "inv_purchase_invoices_invoice_number_key" ON "inv_purchase_invoices"("invoice_number");

-- CreateIndex
CREATE UNIQUE INDEX "inv_supplier_payments_payment_number_key" ON "inv_supplier_payments"("payment_number");

-- CreateIndex
CREATE UNIQUE INDEX "inv_stock_counts_count_number_key" ON "inv_stock_counts"("count_number");

-- CreateIndex
CREATE UNIQUE INDEX "inv_inventory_adjustments_adjustment_number_key" ON "inv_inventory_adjustments"("adjustment_number");

-- CreateIndex
CREATE UNIQUE INDEX "inv_repair_orders_order_number_key" ON "inv_repair_orders"("order_number");

-- CreateIndex
CREATE INDEX "inv_supplier_contacts_supplier_id_idx" ON "inv_supplier_contacts"("supplier_id");

-- CreateIndex
CREATE INDEX "inv_supplier_bank_accounts_supplier_id_idx" ON "inv_supplier_bank_accounts"("supplier_id");

-- CreateIndex
CREATE INDEX "inv_supplier_ratings_supplier_id_idx" ON "inv_supplier_ratings"("supplier_id");

-- CreateIndex
CREATE UNIQUE INDEX "unique_supplier_period" ON "inv_supplier_ratings"("supplier_id", "period_start");

-- CreateIndex
CREATE INDEX "inv_supplier_incidents_supplier_id_idx" ON "inv_supplier_incidents"("supplier_id");

-- CreateIndex
CREATE INDEX "inv_supplier_incidents_status_idx" ON "inv_supplier_incidents"("status");

-- CreateIndex
CREATE UNIQUE INDEX "inv_payment_vouchers_voucher_number_key" ON "inv_payment_vouchers"("voucher_number");

-- CreateIndex
CREATE INDEX "inv_payment_vouchers_supplier_id_idx" ON "inv_payment_vouchers"("supplier_id");

-- CreateIndex
CREATE INDEX "inv_payment_vouchers_status_idx" ON "inv_payment_vouchers"("status");

-- CreateIndex
CREATE INDEX "inv_payment_vouchers_due_date_idx" ON "inv_payment_vouchers"("due_date");

-- CreateIndex
CREATE INDEX "inv_payment_voucher_items_voucher_id_idx" ON "inv_payment_voucher_items"("voucher_id");

-- CreateIndex
CREATE INDEX "inv_payment_voucher_items_invoice_id_idx" ON "inv_payment_voucher_items"("invoice_id");

-- CreateIndex
CREATE INDEX "inv_grn_quality_checks_grn_id_idx" ON "inv_grn_quality_checks"("grn_id");

-- CreateIndex
CREATE INDEX "inv_grn_quality_checks_grn_item_id_idx" ON "inv_grn_quality_checks"("grn_item_id");

-- CreateIndex
CREATE INDEX "inv_grn_attachments_grn_id_idx" ON "inv_grn_attachments"("grn_id");

-- CreateIndex
CREATE INDEX "inv_purchase_request_workflow_request_id_idx" ON "inv_purchase_request_workflow"("request_id");

-- CreateIndex
CREATE INDEX "inv_purchase_order_terms_order_id_idx" ON "inv_purchase_order_terms"("order_id");

-- CreateIndex
CREATE INDEX "inv_purchase_order_sends_order_id_idx" ON "inv_purchase_order_sends"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "collectors_code_key" ON "collectors"("code");

-- CreateIndex
CREATE INDEX "collectors_business_id_idx" ON "collectors"("business_id");

-- CreateIndex
CREATE INDEX "collectors_user_id_idx" ON "collectors"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "collector_submissions_submission_number_key" ON "collector_submissions"("submission_number");

-- CreateIndex
CREATE INDEX "collector_submissions_business_id_idx" ON "collector_submissions"("business_id");

-- CreateIndex
CREATE INDEX "collector_submissions_station_id_idx" ON "collector_submissions"("station_id");

-- CreateIndex
CREATE INDEX "collector_submissions_collector_id_idx" ON "collector_submissions"("collector_id");

-- CreateIndex
CREATE INDEX "collector_submissions_submission_date_idx" ON "collector_submissions"("submission_date");

-- CreateIndex
CREATE INDEX "collector_submissions_status_idx" ON "collector_submissions"("status");

-- CreateIndex
CREATE INDEX "collector_submission_details_submission_id_idx" ON "collector_submission_details"("submission_id");

-- CreateIndex
CREATE INDEX "collector_submission_details_invoice_id_idx" ON "collector_submission_details"("invoice_id");

-- CreateIndex
CREATE INDEX "collector_submission_details_customer_id_idx" ON "collector_submission_details"("customer_id");

-- CreateIndex
CREATE INDEX "cash_deposits_business_id_idx" ON "cash_deposits"("business_id");

-- CreateIndex
CREATE INDEX "cash_deposits_station_id_idx" ON "cash_deposits"("station_id");

-- CreateIndex
CREATE INDEX "cash_deposits_deposit_date_idx" ON "cash_deposits"("deposit_date");

-- CreateIndex
CREATE INDEX "cash_deposits_bank_account_id_idx" ON "cash_deposits"("bank_account_id");

-- CreateIndex
CREATE INDEX "cash_deposits_confirmed_idx" ON "cash_deposits"("confirmed");

-- CreateIndex
CREATE UNIQUE INDEX "financial_custodies_custody_number_key" ON "financial_custodies"("custody_number");

-- CreateIndex
CREATE INDEX "financial_custodies_business_id_idx" ON "financial_custodies"("business_id");

-- CreateIndex
CREATE INDEX "financial_custodies_employee_id_idx" ON "financial_custodies"("employee_id");

-- CreateIndex
CREATE INDEX "financial_custodies_status_idx" ON "financial_custodies"("status");

-- CreateIndex
CREATE INDEX "financial_custodies_custody_type_idx" ON "financial_custodies"("custody_type");

-- CreateIndex
CREATE INDEX "financial_custodies_request_date_idx" ON "financial_custodies"("request_date");

-- CreateIndex
CREATE INDEX "custody_settlement_documents_custody_id_idx" ON "custody_settlement_documents"("custody_id");

-- CreateIndex
CREATE INDEX "custody_settlement_documents_document_date_idx" ON "custody_settlement_documents"("document_date");

-- CreateIndex
CREATE UNIQUE INDEX "payment_orders_payment_order_number_key" ON "payment_orders"("payment_order_number");

-- CreateIndex
CREATE INDEX "payment_orders_business_id_idx" ON "payment_orders"("business_id");

-- CreateIndex
CREATE INDEX "payment_orders_station_id_idx" ON "payment_orders"("station_id");

-- CreateIndex
CREATE INDEX "payment_orders_status_idx" ON "payment_orders"("status");

-- CreateIndex
CREATE INDEX "payment_orders_source_system_idx" ON "payment_orders"("source_system");

-- CreateIndex
CREATE INDEX "payment_orders_source_type_idx" ON "payment_orders"("source_type");

-- CreateIndex
CREATE INDEX "payment_orders_beneficiary_type_idx" ON "payment_orders"("beneficiary_type");

-- CreateIndex
CREATE INDEX "payment_orders_created_at_idx" ON "payment_orders"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "opening_balance_entries_entry_number_key" ON "opening_balance_entries"("entry_number");

-- CreateIndex
CREATE INDEX "opening_balance_entries_business_id_idx" ON "opening_balance_entries"("business_id");

-- CreateIndex
CREATE INDEX "opening_balance_entries_entry_type_idx" ON "opening_balance_entries"("entry_type");

-- CreateIndex
CREATE INDEX "opening_balance_entries_status_idx" ON "opening_balance_entries"("status");

-- CreateIndex
CREATE INDEX "opening_balance_entries_entry_date_idx" ON "opening_balance_entries"("entry_date");

-- CreateIndex
CREATE INDEX "opening_balance_details_entry_id_idx" ON "opening_balance_details"("entry_id");

-- CreateIndex
CREATE INDEX "opening_balance_details_account_id_idx" ON "opening_balance_details"("account_id");

-- CreateIndex
CREATE UNIQUE INDEX "service_catalog_service_code_key" ON "service_catalog"("service_code");

-- CreateIndex
CREATE INDEX "service_catalog_business_id_idx" ON "service_catalog"("business_id");

-- CreateIndex
CREATE INDEX "service_catalog_category_idx" ON "service_catalog"("category");

-- CreateIndex
CREATE INDEX "service_catalog_is_active_idx" ON "service_catalog"("is_active");

-- CreateIndex
CREATE INDEX "station_service_pricing_station_id_idx" ON "station_service_pricing"("station_id");

-- CreateIndex
CREATE INDEX "station_service_pricing_service_id_idx" ON "station_service_pricing"("service_id");

-- CreateIndex
CREATE UNIQUE INDEX "station_service_pricing_station_id_service_id_key" ON "station_service_pricing"("station_id", "service_id");

-- CreateIndex
CREATE UNIQUE INDEX "companies_code_key" ON "companies"("code");

-- CreateIndex
CREATE INDEX "companies_code_idx" ON "companies"("code");

-- CreateIndex
CREATE INDEX "companies_is_active_idx" ON "companies"("is_active");

-- CreateIndex
CREATE INDEX "branches_company_id_idx" ON "branches"("company_id");

-- CreateIndex
CREATE INDEX "branches_is_active_idx" ON "branches"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "branches_company_id_code_key" ON "branches"("company_id", "code");

-- CreateIndex
CREATE INDEX "user_scopes_user_id_idx" ON "user_scopes"("user_id");

-- CreateIndex
CREATE INDEX "user_scopes_scope_type_scope_id_idx" ON "user_scopes"("scope_type", "scope_id");

-- CreateIndex
CREATE INDEX "user_scopes_is_active_idx" ON "user_scopes"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "user_scopes_user_id_scope_type_scope_id_key" ON "user_scopes"("user_id", "scope_type", "scope_id");

-- CreateIndex
CREATE UNIQUE INDEX "migration_projects_project_code_key" ON "migration_projects"("project_code");

-- CreateIndex
CREATE INDEX "migration_projects_business_id_idx" ON "migration_projects"("business_id");

-- CreateIndex
CREATE INDEX "migration_projects_status_idx" ON "migration_projects"("status");

-- CreateIndex
CREATE INDEX "migration_projects_project_code_idx" ON "migration_projects"("project_code");

-- CreateIndex
CREATE INDEX "migration_phases_project_id_idx" ON "migration_phases"("project_id");

-- CreateIndex
CREATE INDEX "migration_phases_status_idx" ON "migration_phases"("status");

-- CreateIndex
CREATE UNIQUE INDEX "migration_phases_project_id_phase_number_key" ON "migration_phases"("project_id", "phase_number");

-- CreateIndex
CREATE INDEX "import_templates_project_id_idx" ON "import_templates"("project_id");

-- CreateIndex
CREATE INDEX "import_templates_template_type_idx" ON "import_templates"("template_type");

-- CreateIndex
CREATE INDEX "import_templates_is_active_idx" ON "import_templates"("is_active");

-- CreateIndex
CREATE INDEX "import_jobs_project_id_idx" ON "import_jobs"("project_id");

-- CreateIndex
CREATE INDEX "import_jobs_template_id_idx" ON "import_jobs"("template_id");

-- CreateIndex
CREATE INDEX "import_jobs_business_id_idx" ON "import_jobs"("business_id");

-- CreateIndex
CREATE INDEX "import_jobs_status_idx" ON "import_jobs"("status");

-- CreateIndex
CREATE INDEX "import_errors_job_id_idx" ON "import_errors"("job_id");

-- CreateIndex
CREATE INDEX "import_errors_error_type_idx" ON "import_errors"("error_type");

-- CreateIndex
CREATE INDEX "stations_branch_id_idx" ON "stations"("branch_id");

-- AddForeignKey
ALTER TABLE "stations" ADD CONSTRAINT "stations_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_plans" ADD CONSTRAINT "project_plans_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_tasks" ADD CONSTRAINT "project_tasks_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "project_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_milestones" ADD CONSTRAINT "project_milestones_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "critical_path_cache" ADD CONSTRAINT "critical_path_cache_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_baselines" ADD CONSTRAINT "project_baselines_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_items" ADD CONSTRAINT "inv_items_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "inv_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_items" ADD CONSTRAINT "inv_items_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "inv_units"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_categories" ADD CONSTRAINT "inv_categories_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "inv_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_units" ADD CONSTRAINT "inv_units_base_unit_id_fkey" FOREIGN KEY ("base_unit_id") REFERENCES "inv_units"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_storage_locations" ADD CONSTRAINT "inv_storage_locations_warehouse_id_fkey" FOREIGN KEY ("warehouse_id") REFERENCES "inv_warehouses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_inventory" ADD CONSTRAINT "inv_inventory_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "inv_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_inventory" ADD CONSTRAINT "inv_inventory_warehouse_id_fkey" FOREIGN KEY ("warehouse_id") REFERENCES "inv_warehouses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_inventory" ADD CONSTRAINT "inv_inventory_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "inv_storage_locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_inventory_movements" ADD CONSTRAINT "inv_inventory_movements_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "inv_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_inventory_movements" ADD CONSTRAINT "inv_inventory_movements_from_warehouse_id_fkey" FOREIGN KEY ("from_warehouse_id") REFERENCES "inv_warehouses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_inventory_movements" ADD CONSTRAINT "inv_inventory_movements_to_warehouse_id_fkey" FOREIGN KEY ("to_warehouse_id") REFERENCES "inv_warehouses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_suppliers" ADD CONSTRAINT "inv_suppliers_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "inv_supplier_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_request_items" ADD CONSTRAINT "inv_purchase_request_items_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "inv_purchase_requests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_request_items" ADD CONSTRAINT "inv_purchase_request_items_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "inv_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_supplier_quotations" ADD CONSTRAINT "inv_supplier_quotations_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "inv_suppliers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_orders" ADD CONSTRAINT "inv_purchase_orders_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "inv_suppliers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_orders" ADD CONSTRAINT "inv_purchase_orders_purchase_request_id_fkey" FOREIGN KEY ("purchase_request_id") REFERENCES "inv_purchase_requests"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_orders" ADD CONSTRAINT "inv_purchase_orders_quotation_id_fkey" FOREIGN KEY ("quotation_id") REFERENCES "inv_supplier_quotations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_order_items" ADD CONSTRAINT "inv_purchase_order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "inv_purchase_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_order_items" ADD CONSTRAINT "inv_purchase_order_items_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "inv_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_goods_received_notes" ADD CONSTRAINT "inv_goods_received_notes_purchase_order_id_fkey" FOREIGN KEY ("purchase_order_id") REFERENCES "inv_purchase_orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_grn_items" ADD CONSTRAINT "inv_grn_items_grn_id_fkey" FOREIGN KEY ("grn_id") REFERENCES "inv_goods_received_notes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_grn_items" ADD CONSTRAINT "inv_grn_items_po_item_id_fkey" FOREIGN KEY ("po_item_id") REFERENCES "inv_purchase_order_items"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_grn_items" ADD CONSTRAINT "inv_grn_items_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "inv_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_invoices" ADD CONSTRAINT "inv_purchase_invoices_purchase_order_id_fkey" FOREIGN KEY ("purchase_order_id") REFERENCES "inv_purchase_orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_invoices" ADD CONSTRAINT "inv_purchase_invoices_grn_id_fkey" FOREIGN KEY ("grn_id") REFERENCES "inv_goods_received_notes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_supplier_payments" ADD CONSTRAINT "inv_supplier_payments_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "inv_purchase_invoices"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_stock_count_items" ADD CONSTRAINT "inv_stock_count_items_count_id_fkey" FOREIGN KEY ("count_id") REFERENCES "inv_stock_counts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_stock_count_items" ADD CONSTRAINT "inv_stock_count_items_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "inv_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_inventory_adjustments" ADD CONSTRAINT "inv_inventory_adjustments_stock_count_id_fkey" FOREIGN KEY ("stock_count_id") REFERENCES "inv_stock_counts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_matches" ADD CONSTRAINT "inv_purchase_matches_purchase_order_id_fkey" FOREIGN KEY ("purchase_order_id") REFERENCES "inv_purchase_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_matches" ADD CONSTRAINT "inv_purchase_matches_grn_id_fkey" FOREIGN KEY ("grn_id") REFERENCES "inv_goods_received_notes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_matches" ADD CONSTRAINT "inv_purchase_matches_supplier_invoice_id_fkey" FOREIGN KEY ("supplier_invoice_id") REFERENCES "inv_purchase_invoices"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_match_items" ADD CONSTRAINT "inv_purchase_match_items_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "inv_purchase_matches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_match_items" ADD CONSTRAINT "inv_purchase_match_items_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "inv_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_matching_tolerances" ADD CONSTRAINT "inv_matching_tolerances_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "inv_suppliers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_matching_tolerances" ADD CONSTRAINT "inv_matching_tolerances_item_category_id_fkey" FOREIGN KEY ("item_category_id") REFERENCES "inv_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_supplier_contacts" ADD CONSTRAINT "inv_supplier_contacts_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "inv_suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_supplier_bank_accounts" ADD CONSTRAINT "inv_supplier_bank_accounts_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "inv_suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_supplier_categories" ADD CONSTRAINT "inv_supplier_categories_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "inv_supplier_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_supplier_ratings" ADD CONSTRAINT "inv_supplier_ratings_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "inv_suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_supplier_incidents" ADD CONSTRAINT "inv_supplier_incidents_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "inv_suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_payment_vouchers" ADD CONSTRAINT "inv_payment_vouchers_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "inv_suppliers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_payment_vouchers" ADD CONSTRAINT "inv_payment_vouchers_bank_account_id_fkey" FOREIGN KEY ("bank_account_id") REFERENCES "inv_supplier_bank_accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_payment_voucher_items" ADD CONSTRAINT "inv_payment_voucher_items_voucher_id_fkey" FOREIGN KEY ("voucher_id") REFERENCES "inv_payment_vouchers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_payment_voucher_items" ADD CONSTRAINT "inv_payment_voucher_items_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "inv_purchase_invoices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_grn_quality_checks" ADD CONSTRAINT "inv_grn_quality_checks_grn_id_fkey" FOREIGN KEY ("grn_id") REFERENCES "inv_goods_received_notes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_grn_quality_checks" ADD CONSTRAINT "inv_grn_quality_checks_grn_item_id_fkey" FOREIGN KEY ("grn_item_id") REFERENCES "inv_grn_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_grn_attachments" ADD CONSTRAINT "inv_grn_attachments_grn_id_fkey" FOREIGN KEY ("grn_id") REFERENCES "inv_goods_received_notes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_request_workflow" ADD CONSTRAINT "inv_purchase_request_workflow_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "inv_purchase_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_order_terms" ADD CONSTRAINT "inv_purchase_order_terms_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "inv_purchase_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_order_sends" ADD CONSTRAINT "inv_purchase_order_sends_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "inv_purchase_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collectors" ADD CONSTRAINT "collectors_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collectors" ADD CONSTRAINT "collectors_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collector_submissions" ADD CONSTRAINT "collector_submissions_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collector_submissions" ADD CONSTRAINT "collector_submissions_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collector_submissions" ADD CONSTRAINT "collector_submissions_collector_id_fkey" FOREIGN KEY ("collector_id") REFERENCES "collectors"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collector_submissions" ADD CONSTRAINT "collector_submissions_received_by_fkey" FOREIGN KEY ("received_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collector_submissions" ADD CONSTRAINT "collector_submissions_journal_entry_id_fkey" FOREIGN KEY ("journal_entry_id") REFERENCES "journal_entries"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collector_submission_details" ADD CONSTRAINT "collector_submission_details_submission_id_fkey" FOREIGN KEY ("submission_id") REFERENCES "collector_submissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_deposits" ADD CONSTRAINT "cash_deposits_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_deposits" ADD CONSTRAINT "cash_deposits_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_deposits" ADD CONSTRAINT "cash_deposits_bank_account_id_fkey" FOREIGN KEY ("bank_account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_deposits" ADD CONSTRAINT "cash_deposits_deposited_by_fkey" FOREIGN KEY ("deposited_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_deposits" ADD CONSTRAINT "cash_deposits_confirmed_by_fkey" FOREIGN KEY ("confirmed_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_deposits" ADD CONSTRAINT "cash_deposits_journal_entry_id_fkey" FOREIGN KEY ("journal_entry_id") REFERENCES "journal_entries"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "financial_custodies" ADD CONSTRAINT "financial_custodies_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "financial_custodies" ADD CONSTRAINT "financial_custodies_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "financial_custodies" ADD CONSTRAINT "financial_custodies_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "financial_custodies" ADD CONSTRAINT "financial_custodies_issued_by_fkey" FOREIGN KEY ("issued_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "financial_custodies" ADD CONSTRAINT "financial_custodies_settled_by_fkey" FOREIGN KEY ("settled_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "financial_custodies" ADD CONSTRAINT "financial_custodies_issue_journal_entry_id_fkey" FOREIGN KEY ("issue_journal_entry_id") REFERENCES "journal_entries"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "financial_custodies" ADD CONSTRAINT "financial_custodies_settlement_journal_entry_id_fkey" FOREIGN KEY ("settlement_journal_entry_id") REFERENCES "journal_entries"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "custody_settlement_documents" ADD CONSTRAINT "custody_settlement_documents_custody_id_fkey" FOREIGN KEY ("custody_id") REFERENCES "financial_custodies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "custody_settlement_documents" ADD CONSTRAINT "custody_settlement_documents_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_orders" ADD CONSTRAINT "payment_orders_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_orders" ADD CONSTRAINT "payment_orders_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_orders" ADD CONSTRAINT "payment_orders_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_orders" ADD CONSTRAINT "payment_orders_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_orders" ADD CONSTRAINT "payment_orders_paid_by_fkey" FOREIGN KEY ("paid_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_orders" ADD CONSTRAINT "payment_orders_journal_entry_id_fkey" FOREIGN KEY ("journal_entry_id") REFERENCES "journal_entries"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "opening_balance_entries" ADD CONSTRAINT "opening_balance_entries_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "opening_balance_entries" ADD CONSTRAINT "opening_balance_entries_prepared_by_fkey" FOREIGN KEY ("prepared_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "opening_balance_entries" ADD CONSTRAINT "opening_balance_entries_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "opening_balance_entries" ADD CONSTRAINT "opening_balance_entries_posted_by_fkey" FOREIGN KEY ("posted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "opening_balance_entries" ADD CONSTRAINT "opening_balance_entries_journal_entry_id_fkey" FOREIGN KEY ("journal_entry_id") REFERENCES "journal_entries"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "opening_balance_details" ADD CONSTRAINT "opening_balance_details_entry_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "opening_balance_entries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "opening_balance_details" ADD CONSTRAINT "opening_balance_details_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_catalog" ADD CONSTRAINT "service_catalog_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_catalog" ADD CONSTRAINT "service_catalog_revenue_account_id_fkey" FOREIGN KEY ("revenue_account_id") REFERENCES "accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_catalog" ADD CONSTRAINT "service_catalog_expense_account_id_fkey" FOREIGN KEY ("expense_account_id") REFERENCES "accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "station_service_pricing" ADD CONSTRAINT "station_service_pricing_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "station_service_pricing" ADD CONSTRAINT "station_service_pricing_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "service_catalog"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "branches" ADD CONSTRAINT "branches_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "branches" ADD CONSTRAINT "branches_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_scopes" ADD CONSTRAINT "user_scopes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_scopes" ADD CONSTRAINT "user_scopes_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "migration_projects" ADD CONSTRAINT "migration_projects_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "migration_projects" ADD CONSTRAINT "migration_projects_project_manager_id_fkey" FOREIGN KEY ("project_manager_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "migration_phases" ADD CONSTRAINT "migration_phases_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "migration_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "import_templates" ADD CONSTRAINT "import_templates_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "migration_projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "import_jobs" ADD CONSTRAINT "import_jobs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "migration_projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "import_jobs" ADD CONSTRAINT "import_jobs_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "import_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "import_jobs" ADD CONSTRAINT "import_jobs_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "import_jobs" ADD CONSTRAINT "import_jobs_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "import_errors" ADD CONSTRAINT "import_errors_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "import_jobs"("id") ON DELETE CASCADE ON UPDATE CASCADE;
