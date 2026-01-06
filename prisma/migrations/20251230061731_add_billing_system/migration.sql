-- DropIndex
-- DROP INDEX IF EXISTS "businesses_company_id_key"; -- May not exist

-- DropIndex
DROP INDEX IF EXISTS "inv_categories_code_key";

-- DropIndex
DROP INDEX IF EXISTS "inv_items_code_key";

-- DropIndex
DROP INDEX IF EXISTS "inv_suppliers_code_key";

-- DropIndex
DROP INDEX IF EXISTS "inv_units_code_key";

-- DropIndex
DROP INDEX IF EXISTS "inv_warehouses_code_key";

-- DropIndex
DROP INDEX IF EXISTS "work_orders_contractor_id_idx";

-- AlterTable
ALTER TABLE "assets" ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "status" SET NOT NULL,
ALTER COLUMN "created_at" SET NOT NULL,
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updated_at" SET NOT NULL,
ALTER COLUMN "updated_at" DROP DEFAULT,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "branches" ALTER COLUMN "business_id" SET NOT NULL;

-- AlterTable
ALTER TABLE "businesses" DROP COLUMN "company_id",
ALTER COLUMN "country" SET NOT NULL,
ALTER COLUMN "fiscal_year_start" SET NOT NULL,
ALTER COLUMN "default_currency" SET NOT NULL,
ALTER COLUMN "timezone" SET NOT NULL,
ALTER COLUMN "is_active" SET NOT NULL;

-- AlterTable
ALTER TABLE "contractors" ALTER COLUMN "specializations" SET DEFAULT '[]',
ALTER COLUMN "created_at" SET NOT NULL,
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updated_at" SET NOT NULL,
ALTER COLUMN "updated_at" DROP DEFAULT,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "cost_centers" ADD COLUMN     "branch_id" UUID;

-- AlterTable
ALTER TABLE "customers" ADD COLUMN     "account_id" UUID,
ADD COLUMN     "billing_cycle" VARCHAR(20) NOT NULL DEFAULT 'monthly',
ADD COLUMN     "building" VARCHAR(100),
ADD COLUMN     "connection_date" DATE,
ADD COLUMN     "contact_person" VARCHAR(100),
ADD COLUMN     "contact_phone" VARCHAR(20),
ADD COLUMN     "disconnection_date" DATE,
ADD COLUMN     "floor" VARCHAR(20),
ADD COLUMN     "id_card_image" VARCHAR(500),
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "payment_terms" VARCHAR(50) NOT NULL DEFAULT 'prepaid',
ADD COLUMN     "phone" VARCHAR(20),
ADD COLUMN     "subsidy_end_date" DATE,
ADD COLUMN     "subsidy_start_date" DATE,
ADD COLUMN     "suspension_reason" TEXT,
ADD COLUMN     "tax_number" VARCHAR(50);

-- AlterTable
ALTER TABLE "distribution_boxes" ALTER COLUMN "max_connections" SET NOT NULL,
ALTER COLUMN "current_connections" SET NOT NULL,
ALTER COLUMN "status" SET NOT NULL,
ALTER COLUMN "created_at" SET NOT NULL,
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updated_at" SET NOT NULL,
ALTER COLUMN "updated_at" DROP DEFAULT,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "field_material_requests" ALTER COLUMN "request_date" SET DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "field_team_members" ALTER COLUMN "joined_at" SET DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "maintenance_requests" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "migration_plan_items" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "status" SET NOT NULL,
ALTER COLUMN "old_meter_returned" SET NOT NULL,
ALTER COLUMN "returned_to_fund" SET NOT NULL,
ALTER COLUMN "created_at" SET NOT NULL,
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updated_at" SET NOT NULL,
ALTER COLUMN "updated_at" DROP DEFAULT,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "migration_plans" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "total_customers" SET NOT NULL,
ALTER COLUMN "status" SET NOT NULL,
ALTER COLUMN "approved_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "created_at" SET NOT NULL,
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updated_at" SET NOT NULL,
ALTER COLUMN "updated_at" DROP DEFAULT,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "spare_parts" ALTER COLUMN "is_critical" SET NOT NULL,
ALTER COLUMN "created_at" SET NOT NULL,
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updated_at" SET NOT NULL,
ALTER COLUMN "updated_at" DROP DEFAULT,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "subscription_requests" ADD COLUMN     "address" TEXT,
ADD COLUMN     "approval_date" TIMESTAMP(3),
ADD COLUMN     "approved_by" UUID,
ADD COLUMN     "assigned_technician_id" UUID,
ADD COLUMN     "business_id" UUID NOT NULL,
ADD COLUMN     "city" VARCHAR(100),
ADD COLUMN     "completion_date" TIMESTAMP(3),
ADD COLUMN     "created_by" UUID,
ADD COLUMN     "district" VARCHAR(100),
ADD COLUMN     "email" VARCHAR(100),
ADD COLUMN     "id_card_image" VARCHAR(500),
ADD COLUMN     "id_number" VARCHAR(50),
ADD COLUMN     "id_type" VARCHAR(50),
ADD COLUMN     "installation_date" TIMESTAMP(3),
ADD COLUMN     "invoice_id" UUID,
ADD COLUMN     "latitude" DECIMAL(10,8),
ADD COLUMN     "longitude" DECIMAL(11,8),
ADD COLUMN     "meter_serial_number" VARCHAR(100),
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "operation_id" UUID,
ADD COLUMN     "paid_amount" DECIMAL(15,2),
ADD COLUMN     "payment_confirmed_date" TIMESTAMP(3),
ADD COLUMN     "payment_date" TIMESTAMP(3),
ADD COLUMN     "payment_reference" VARCHAR(100),
ADD COLUMN     "phone" VARCHAR(20),
ADD COLUMN     "rejection_reason" TEXT,
ADD COLUMN     "request_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "work_orders" ALTER COLUMN "status" SET NOT NULL,
ALTER COLUMN "updated_at" DROP DEFAULT;

-- DropTable
DROP TABLE "companies";

-- CreateTable
CREATE TABLE "subscription_pricing" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "customer_type" VARCHAR(50) NOT NULL,
    "subscription_fee" DECIMAL(15,2) NOT NULL,
    "connection_fee" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "meter_cost" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "deposit_amount" DECIMAL(15,2) NOT NULL,
    "deposit_refundable" BOOLEAN NOT NULL DEFAULT true,
    "effective_from" DATE NOT NULL,
    "effective_to" DATE,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subscription_pricing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subscription_upgrades" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "upgrade_number" VARCHAR(20) NOT NULL,
    "customer_id" UUID NOT NULL,
    "subscription_id" UUID,
    "from_type" VARCHAR(50) NOT NULL,
    "to_type" VARCHAR(50) NOT NULL,
    "customer_status" VARCHAR(50),
    "disconnection_months" INTEGER,
    "is_eligible_for_upgrade" BOOLEAN,
    "applied_price" DECIMAL(15,2) NOT NULL,
    "price_type" VARCHAR(50),
    "old_deposit_amount" DECIMAL(15,2),
    "deposit_usage" VARCHAR(50),
    "deposit_cancellation_voucher_id" UUID,
    "net_amount_due" DECIMAL(15,2),
    "upgrade_invoice_id" UUID,
    "work_order_id" UUID,
    "old_meter_serial" VARCHAR(100),
    "old_meter_status" VARCHAR(50),
    "new_meter_serial" VARCHAR(100),
    "new_display_serial" VARCHAR(100),
    "new_seal_number" VARCHAR(100),
    "status" VARCHAR(50) NOT NULL DEFAULT 'draft',
    "created_by" UUID,
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "subscription_upgrades_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tariff_tiers" (
    "id" UUID NOT NULL,
    "tariff_id" UUID NOT NULL,
    "tier_number" INTEGER NOT NULL,
    "from_units" DECIMAL(15,3) NOT NULL,
    "to_units" DECIMAL(15,3),
    "rate" DECIMAL(10,4) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tariff_tiers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meter_readings" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "customer_id" UUID,
    "meter_id" UUID NOT NULL,
    "subscription_id" UUID,
    "reading_date" DATE NOT NULL,
    "reading_type" VARCHAR(50),
    "previous_reading" DECIMAL(15,3),
    "current_reading" DECIMAL(15,3) NOT NULL,
    "consumption" DECIMAL(15,3),
    "peak_consumption" DECIMAL(15,3),
    "off_peak_consumption" DECIMAL(15,3),
    "reactive_power" DECIMAL(15,3),
    "power_factor" DECIMAL(5,3),
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "verification_notes" TEXT,
    "read_by" UUID,
    "reading_method" VARCHAR(50),
    "image_path" VARCHAR(500),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "meter_readings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "billing_cycles" (
    "id" UUID NOT NULL,
    "cycle_code" VARCHAR(20) NOT NULL,
    "cycle_name" VARCHAR(100),
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "reading_start_date" DATE,
    "reading_end_date" DATE,
    "billing_date" DATE,
    "due_date" DATE,
    "status" VARCHAR(20) NOT NULL DEFAULT 'open',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "billing_cycles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoices" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "branch_id" UUID,
    "invoice_number" VARCHAR(50) NOT NULL,
    "customer_id" UUID NOT NULL,
    "subscription_id" UUID,
    "billing_cycle_id" UUID,
    "invoice_date" DATE NOT NULL,
    "due_date" DATE NOT NULL,
    "period_from" DATE,
    "period_to" DATE,
    "previous_reading" DECIMAL(15,3),
    "current_reading" DECIMAL(15,3),
    "consumption" DECIMAL(15,3),
    "energy_charges" DECIMAL(15,2),
    "fixed_charges" DECIMAL(15,2),
    "meter_rent" DECIMAL(15,2),
    "other_charges" DECIMAL(15,2),
    "subtotal" DECIMAL(15,2),
    "tax_amount" DECIMAL(15,2),
    "discount_amount" DECIMAL(15,2),
    "previous_balance" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "total_amount" DECIMAL(15,2) NOT NULL,
    "paid_amount" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "remaining_amount" DECIMAL(15,2) NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
    "sent_date" TIMESTAMP(3),
    "sent_method" VARCHAR(50),
    "notes" TEXT,
    "created_by" UUID,
    "issued_by" UUID,
    "issued_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_items" (
    "id" UUID NOT NULL,
    "invoice_id" UUID NOT NULL,
    "item_type" VARCHAR(50),
    "description" VARCHAR(200),
    "quantity" DECIMAL(15,3),
    "unit_price" DECIMAL(15,4),
    "amount" DECIMAL(15,2),
    "tax_rate" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "tax_amount" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "discount_rate" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "discount_amount" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "net_amount" DECIMAL(15,2),
    "tier_number" INTEGER,
    "from_units" DECIMAL(15,3),
    "to_units" DECIMAL(15,3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invoice_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recurring_invoices" (
    "id" UUID NOT NULL,
    "template_name" VARCHAR(100),
    "customer_id" UUID NOT NULL,
    "subscription_id" UUID,
    "frequency" VARCHAR(20),
    "day_of_month" INTEGER,
    "fixed_amount" DECIMAL(15,2),
    "start_date" DATE NOT NULL,
    "end_date" DATE,
    "next_invoice_date" DATE,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "recurring_invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_templates" (
    "id" UUID NOT NULL,
    "template_code" VARCHAR(20) NOT NULL,
    "template_name" VARCHAR(100),
    "customer_type" VARCHAR(50),
    "header_text" TEXT,
    "footer_text" TEXT,
    "terms_text" TEXT,
    "logo_path" VARCHAR(500),
    "show_consumption_chart" BOOLEAN NOT NULL DEFAULT true,
    "show_payment_history" BOOLEAN NOT NULL DEFAULT true,
    "show_comparison" BOOLEAN NOT NULL DEFAULT false,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invoice_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "branch_id" UUID,
    "payment_number" VARCHAR(50) NOT NULL,
    "customer_id" UUID NOT NULL,
    "payment_date" DATE NOT NULL,
    "amount" DECIMAL(15,2) NOT NULL,
    "payment_method" VARCHAR(50),
    "reference_number" VARCHAR(100),
    "bank_name" VARCHAR(100),
    "check_number" VARCHAR(50),
    "check_date" DATE,
    "card_last_four" VARCHAR(4),
    "sts_token" VARCHAR(50),
    "sts_units" DECIMAL(15,3),
    "allocated_amount" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "unallocated_amount" DECIMAL(15,2),
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "collection_point" VARCHAR(100),
    "collected_by" UUID,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_allocations" (
    "id" UUID NOT NULL,
    "payment_id" UUID NOT NULL,
    "invoice_id" UUID NOT NULL,
    "amount" DECIMAL(15,2) NOT NULL,
    "allocation_date" DATE NOT NULL,
    "created_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_allocations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_methods" (
    "id" UUID NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "method_type" VARCHAR(50),
    "requires_reference" BOOLEAN NOT NULL DEFAULT false,
    "requires_approval" BOOLEAN NOT NULL DEFAULT false,
    "fee_type" VARCHAR(20),
    "fee_amount" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "fee_percentage" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "account_id" UUID,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_methods_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sts_transactions" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "transaction_number" VARCHAR(50) NOT NULL,
    "customer_id" UUID NOT NULL,
    "meter_id" UUID NOT NULL,
    "transaction_date" TIMESTAMP(3) NOT NULL,
    "amount" DECIMAL(15,2) NOT NULL,
    "units" DECIMAL(15,3) NOT NULL,
    "rate" DECIMAL(10,4),
    "token" VARCHAR(50) NOT NULL,
    "token_type" VARCHAR(20),
    "status" VARCHAR(20) NOT NULL DEFAULT 'generated',
    "applied_at" TIMESTAMP(3),
    "payment_id" UUID,
    "is_printed" BOOLEAN NOT NULL DEFAULT false,
    "printed_at" TIMESTAMP(3),
    "printed_by" UUID,
    "print_count" INTEGER NOT NULL DEFAULT 0,
    "created_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sts_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "prepaid_balances" (
    "id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "meter_id" UUID NOT NULL,
    "current_balance" DECIMAL(15,3) NOT NULL DEFAULT 0,
    "monetary_balance" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "last_recharge_date" TIMESTAMP(3),
    "last_consumption_date" TIMESTAMP(3),
    "low_balance_threshold" DECIMAL(15,3),
    "emergency_credit" DECIMAL(15,3) NOT NULL DEFAULT 0,
    "emergency_credit_used" BOOLEAN NOT NULL DEFAULT false,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "prepaid_balances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "debts" (
    "id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "debt_type" VARCHAR(50),
    "reference_id" UUID,
    "original_amount" DECIMAL(15,2) NOT NULL,
    "paid_amount" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "remaining_amount" DECIMAL(15,2),
    "due_date" DATE,
    "overdue_days" INTEGER,
    "penalty_amount" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "interest_amount" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "status" VARCHAR(20) NOT NULL DEFAULT 'outstanding',
    "payment_plan_id" UUID,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "debts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_plans" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "plan_number" VARCHAR(50) NOT NULL,
    "customer_id" UUID NOT NULL,
    "total_amount" DECIMAL(15,2) NOT NULL,
    "down_payment" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "remaining_amount" DECIMAL(15,2),
    "number_of_installments" INTEGER NOT NULL,
    "installment_amount" DECIMAL(15,2),
    "start_date" DATE NOT NULL,
    "end_date" DATE,
    "interest_rate" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "penalty_on_late" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "status" VARCHAR(20) NOT NULL DEFAULT 'active',
    "approved_by" UUID,
    "approved_at" TIMESTAMP(3),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_plan_installments" (
    "id" UUID NOT NULL,
    "plan_id" UUID NOT NULL,
    "installment_number" INTEGER NOT NULL,
    "due_date" DATE NOT NULL,
    "amount" DECIMAL(15,2) NOT NULL,
    "paid_amount" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "paid_date" DATE,
    "payment_id" UUID,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_plan_installments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_templates" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "template_code" VARCHAR(50) NOT NULL,
    "template_name" VARCHAR(100) NOT NULL,
    "channel" VARCHAR(50) NOT NULL,
    "subject" VARCHAR(200),
    "body_template" TEXT NOT NULL,
    "available_variables" JSONB,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_system" BOOLEAN NOT NULL DEFAULT false,
    "language" VARCHAR(10) NOT NULL DEFAULT 'ar',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notification_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reminders" (
    "id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "invoice_id" UUID,
    "debt_id" UUID,
    "reminder_type" VARCHAR(50),
    "reminder_level" INTEGER NOT NULL DEFAULT 1,
    "scheduled_date" TIMESTAMP(3) NOT NULL,
    "sent_date" TIMESTAMP(3),
    "channel" VARCHAR(50),
    "message_template" VARCHAR(100),
    "message_content" TEXT,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "failure_reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reminders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "communication_log" (
    "id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "communication_type" VARCHAR(50) NOT NULL,
    "channel" VARCHAR(50),
    "subject" VARCHAR(200),
    "content" TEXT,
    "sent_at" TIMESTAMP(3),
    "delivered_at" TIMESTAMP(3),
    "read_at" TIMESTAMP(3),
    "status" VARCHAR(20),
    "error_message" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "communication_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "disconnection_orders" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "order_number" VARCHAR(50) NOT NULL,
    "customer_id" UUID NOT NULL,
    "order_type" VARCHAR(50) NOT NULL,
    "reason" TEXT,
    "scheduled_date" DATE,
    "executed_date" DATE,
    "executed_by" UUID,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "disconnection_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "deposit_increase_requests" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "current_deposit" DECIMAL(15,2) NOT NULL,
    "requested_amount" DECIMAL(15,2) NOT NULL,
    "reason" TEXT,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "approved_by" UUID,
    "approved_at" TIMESTAMP(3),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "deposit_increase_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_links" (
    "id" UUID NOT NULL,
    "invoice_id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "token" VARCHAR(64) NOT NULL,
    "short_url" VARCHAR(100),
    "expires_at" TIMESTAMP(3) NOT NULL,
    "is_used" BOOLEAN NOT NULL DEFAULT false,
    "used_at" TIMESTAMP(3),
    "views_count" INTEGER NOT NULL DEFAULT 0,
    "last_viewed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pos_terminals" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "branch_id" UUID,
    "terminal_code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "location" VARCHAR(200),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "settings" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pos_terminals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pos_sessions" (
    "id" UUID NOT NULL,
    "terminal_id" UUID NOT NULL,
    "operator_id" UUID NOT NULL,
    "session_number" VARCHAR(50) NOT NULL,
    "opened_at" TIMESTAMP(3) NOT NULL,
    "closed_at" TIMESTAMP(3),
    "opening_cash" DECIMAL(15,2) NOT NULL,
    "closing_cash" DECIMAL(15,2),
    "total_sales" DECIMAL(15,2),
    "total_transactions" INTEGER,
    "status" VARCHAR(20) NOT NULL DEFAULT 'open',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pos_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pos_transactions" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "session_id" UUID NOT NULL,
    "transaction_number" VARCHAR(50) NOT NULL,
    "customer_id" UUID,
    "transaction_type" VARCHAR(50) NOT NULL,
    "amount" DECIMAL(15,2) NOT NULL,
    "payment_method" VARCHAR(50) NOT NULL,
    "reference_number" VARCHAR(100),
    "invoice_id" UUID,
    "sts_token" VARCHAR(50),
    "status" VARCHAR(20) NOT NULL DEFAULT 'completed',
    "transaction_time" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pos_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_gateways" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "gateway_type" VARCHAR(50) NOT NULL,
    "api_key" VARCHAR(255),
    "api_secret" VARCHAR(255),
    "webhook_url" VARCHAR(500),
    "settings" JSONB,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_gateways_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "online_payments" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "gateway_id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "invoice_id" UUID,
    "payment_reference" VARCHAR(100) NOT NULL,
    "amount" DECIMAL(15,2) NOT NULL,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'YER',
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "gateway_response" JSONB,
    "initiated_at" TIMESTAMP(3) NOT NULL,
    "completed_at" TIMESTAMP(3),
    "failed_at" TIMESTAMP(3),
    "failure_reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "online_payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_webhooks" (
    "id" UUID NOT NULL,
    "gateway_id" UUID NOT NULL,
    "event_type" VARCHAR(50) NOT NULL,
    "payload" JSONB NOT NULL,
    "signature" VARCHAR(500),
    "processed" BOOLEAN NOT NULL DEFAULT false,
    "processed_at" TIMESTAMP(3),
    "error_message" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_webhooks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bank_accounts" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "account_number" VARCHAR(100) NOT NULL,
    "bank_name" VARCHAR(200) NOT NULL,
    "account_name" VARCHAR(200) NOT NULL,
    "iban" VARCHAR(100),
    "swift_code" VARCHAR(50),
    "currency" VARCHAR(3) NOT NULL DEFAULT 'YER',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bank_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bank_deposits" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "account_id" UUID NOT NULL,
    "deposit_number" VARCHAR(50) NOT NULL,
    "deposit_date" DATE NOT NULL,
    "amount" DECIMAL(15,2) NOT NULL,
    "reference_number" VARCHAR(100),
    "description" TEXT,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "matched_at" TIMESTAMP(3),
    "matched_by" UUID,
    "journal_entry_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bank_deposits_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "subscription_pricing_code_key" ON "subscription_pricing"("code");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "subscription_pricing_business_id_idx" ON "subscription_pricing"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "subscription_pricing_customer_type_idx" ON "subscription_pricing"("customer_type");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "subscription_upgrades_upgrade_number_key" ON "subscription_upgrades"("upgrade_number");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "subscription_upgrades_business_id_idx" ON "subscription_upgrades"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "subscription_upgrades_customer_id_idx" ON "subscription_upgrades"("customer_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "subscription_upgrades_status_idx" ON "subscription_upgrades"("status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "tariff_tiers_tariff_id_idx" ON "tariff_tiers"("tariff_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "meter_readings_business_id_idx" ON "meter_readings"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "meter_readings_meter_id_idx" ON "meter_readings"("meter_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "meter_readings_reading_date_idx" ON "meter_readings"("reading_date");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "billing_cycles_cycle_code_key" ON "billing_cycles"("cycle_code");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "invoices_invoice_number_key" ON "invoices"("invoice_number");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "invoices_business_id_idx" ON "invoices"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "invoices_branch_id_idx" ON "invoices"("branch_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "invoices_customer_id_idx" ON "invoices"("customer_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "invoices_status_idx" ON "invoices"("status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "invoices_invoice_date_idx" ON "invoices"("invoice_date");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "invoice_items_invoice_id_idx" ON "invoice_items"("invoice_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "recurring_invoices_customer_id_idx" ON "recurring_invoices"("customer_id");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "invoice_templates_template_code_key" ON "invoice_templates"("template_code");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "payments_payment_number_key" ON "payments"("payment_number");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payments_business_id_idx" ON "payments"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payments_branch_id_idx" ON "payments"("branch_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payments_customer_id_idx" ON "payments"("customer_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payments_payment_date_idx" ON "payments"("payment_date");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payments_status_idx" ON "payments"("status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payment_allocations_payment_id_idx" ON "payment_allocations"("payment_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payment_allocations_invoice_id_idx" ON "payment_allocations"("invoice_id");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "payment_methods_code_key" ON "payment_methods"("code");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "sts_transactions_transaction_number_key" ON "sts_transactions"("transaction_number");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "sts_transactions_payment_id_key" ON "sts_transactions"("payment_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "sts_transactions_business_id_idx" ON "sts_transactions"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "sts_transactions_customer_id_idx" ON "sts_transactions"("customer_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "sts_transactions_meter_id_idx" ON "sts_transactions"("meter_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "sts_transactions_transaction_date_idx" ON "sts_transactions"("transaction_date");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "prepaid_balances_customer_id_key" ON "prepaid_balances"("customer_id");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "prepaid_balances_meter_id_key" ON "prepaid_balances"("meter_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "debts_customer_id_idx" ON "debts"("customer_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "debts_status_idx" ON "debts"("status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "debts_due_date_idx" ON "debts"("due_date");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "payment_plans_plan_number_key" ON "payment_plans"("plan_number");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payment_plans_business_id_idx" ON "payment_plans"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payment_plans_customer_id_idx" ON "payment_plans"("customer_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payment_plans_status_idx" ON "payment_plans"("status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payment_plan_installments_plan_id_idx" ON "payment_plan_installments"("plan_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payment_plan_installments_due_date_idx" ON "payment_plan_installments"("due_date");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payment_plan_installments_status_idx" ON "payment_plan_installments"("status");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "notification_templates_template_code_key" ON "notification_templates"("template_code");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notification_templates_business_id_idx" ON "notification_templates"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notification_templates_template_code_idx" ON "notification_templates"("template_code");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "reminders_customer_id_idx" ON "reminders"("customer_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "reminders_scheduled_date_idx" ON "reminders"("scheduled_date");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "reminders_status_idx" ON "reminders"("status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "communication_log_customer_id_idx" ON "communication_log"("customer_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "communication_log_sent_at_idx" ON "communication_log"("sent_at");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "disconnection_orders_order_number_key" ON "disconnection_orders"("order_number");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "disconnection_orders_business_id_idx" ON "disconnection_orders"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "disconnection_orders_customer_id_idx" ON "disconnection_orders"("customer_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "disconnection_orders_status_idx" ON "disconnection_orders"("status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "deposit_increase_requests_business_id_idx" ON "deposit_increase_requests"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "deposit_increase_requests_customer_id_idx" ON "deposit_increase_requests"("customer_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "deposit_increase_requests_status_idx" ON "deposit_increase_requests"("status");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "payment_links_token_key" ON "payment_links"("token");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payment_links_invoice_id_idx" ON "payment_links"("invoice_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payment_links_customer_id_idx" ON "payment_links"("customer_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payment_links_token_idx" ON "payment_links"("token");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "pos_terminals_terminal_code_key" ON "pos_terminals"("terminal_code");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "pos_terminals_business_id_idx" ON "pos_terminals"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "pos_terminals_branch_id_idx" ON "pos_terminals"("branch_id");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "pos_sessions_session_number_key" ON "pos_sessions"("session_number");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "pos_sessions_terminal_id_idx" ON "pos_sessions"("terminal_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "pos_sessions_operator_id_idx" ON "pos_sessions"("operator_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "pos_sessions_status_idx" ON "pos_sessions"("status");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "pos_transactions_transaction_number_key" ON "pos_transactions"("transaction_number");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "pos_transactions_business_id_idx" ON "pos_transactions"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "pos_transactions_session_id_idx" ON "pos_transactions"("session_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "pos_transactions_customer_id_idx" ON "pos_transactions"("customer_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "pos_transactions_transaction_time_idx" ON "pos_transactions"("transaction_time");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "payment_gateways_code_key" ON "payment_gateways"("code");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payment_gateways_business_id_idx" ON "payment_gateways"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payment_gateways_code_idx" ON "payment_gateways"("code");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "online_payments_payment_reference_key" ON "online_payments"("payment_reference");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "online_payments_business_id_idx" ON "online_payments"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "online_payments_gateway_id_idx" ON "online_payments"("gateway_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "online_payments_customer_id_idx" ON "online_payments"("customer_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "online_payments_status_idx" ON "online_payments"("status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payment_webhooks_gateway_id_idx" ON "payment_webhooks"("gateway_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payment_webhooks_processed_idx" ON "payment_webhooks"("processed");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "bank_accounts_account_number_key" ON "bank_accounts"("account_number");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "bank_accounts_business_id_idx" ON "bank_accounts"("business_id");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "bank_deposits_deposit_number_key" ON "bank_deposits"("deposit_number");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "bank_deposits_business_id_idx" ON "bank_deposits"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "bank_deposits_account_id_idx" ON "bank_deposits"("account_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "bank_deposits_deposit_date_idx" ON "bank_deposits"("deposit_date");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "bank_deposits_status_idx" ON "bank_deposits"("status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "assets_business_id_idx" ON "assets"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "assets_station_id_idx" ON "assets"("station_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "contractors_business_id_idx" ON "contractors"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "cost_centers_branch_id_idx" ON "cost_centers"("branch_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "customers_business_id_idx" ON "customers"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "distribution_boxes_station_id_idx" ON "distribution_boxes"("station_id");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "distribution_boxes_business_id_box_code_key" ON "distribution_boxes"("business_id", "box_code");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "maintenance_requests_request_number_key" ON "maintenance_requests"("request_number");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "subscription_requests_business_id_idx" ON "subscription_requests"("business_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "subscription_requests_status_idx" ON "subscription_requests"("status");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "work_orders_work_order_number_key" ON "work_orders"("work_order_number");

-- AddForeignKey
ALTER TABLE "cost_centers" ADD CONSTRAINT "cost_centers_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "distribution_boxes" ADD CONSTRAINT "distribution_boxes_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "distribution_boxes" ADD CONSTRAINT "distribution_boxes_replaces_box_id_fkey" FOREIGN KEY ("replaces_box_id") REFERENCES "distribution_boxes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_requests" ADD CONSTRAINT "maintenance_requests_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_orders" ADD CONSTRAINT "work_orders_contractor_id_fkey" FOREIGN KEY ("contractor_id") REFERENCES "contractors"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscription_requests" ADD CONSTRAINT "subscription_requests_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscription_pricing" ADD CONSTRAINT "subscription_pricing_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscription_upgrades" ADD CONSTRAINT "subscription_upgrades_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscription_upgrades" ADD CONSTRAINT "subscription_upgrades_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tariff_tiers" ADD CONSTRAINT "tariff_tiers_tariff_id_fkey" FOREIGN KEY ("tariff_id") REFERENCES "tariffs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meter_readings" ADD CONSTRAINT "meter_readings_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meter_readings" ADD CONSTRAINT "meter_readings_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meter_readings" ADD CONSTRAINT "meter_readings_meter_id_fkey" FOREIGN KEY ("meter_id") REFERENCES "meters"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_billing_cycle_id_fkey" FOREIGN KEY ("billing_cycle_id") REFERENCES "billing_cycles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_items" ADD CONSTRAINT "invoice_items_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recurring_invoices" ADD CONSTRAINT "recurring_invoices_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_allocations" ADD CONSTRAINT "payment_allocations_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "payments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_allocations" ADD CONSTRAINT "payment_allocations_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sts_transactions" ADD CONSTRAINT "sts_transactions_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sts_transactions" ADD CONSTRAINT "sts_transactions_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sts_transactions" ADD CONSTRAINT "sts_transactions_meter_id_fkey" FOREIGN KEY ("meter_id") REFERENCES "meters"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sts_transactions" ADD CONSTRAINT "sts_transactions_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "payments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prepaid_balances" ADD CONSTRAINT "prepaid_balances_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prepaid_balances" ADD CONSTRAINT "prepaid_balances_meter_id_fkey" FOREIGN KEY ("meter_id") REFERENCES "meters"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "debts" ADD CONSTRAINT "debts_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "debts" ADD CONSTRAINT "debts_payment_plan_id_fkey" FOREIGN KEY ("payment_plan_id") REFERENCES "payment_plans"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_plans" ADD CONSTRAINT "payment_plans_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_plans" ADD CONSTRAINT "payment_plans_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_plan_installments" ADD CONSTRAINT "payment_plan_installments_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "payment_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_templates" ADD CONSTRAINT "notification_templates_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reminders" ADD CONSTRAINT "reminders_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "communication_log" ADD CONSTRAINT "communication_log_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disconnection_orders" ADD CONSTRAINT "disconnection_orders_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disconnection_orders" ADD CONSTRAINT "disconnection_orders_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "deposit_increase_requests" ADD CONSTRAINT "deposit_increase_requests_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "deposit_increase_requests" ADD CONSTRAINT "deposit_increase_requests_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_links" ADD CONSTRAINT "payment_links_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_links" ADD CONSTRAINT "payment_links_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pos_terminals" ADD CONSTRAINT "pos_terminals_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pos_terminals" ADD CONSTRAINT "pos_terminals_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pos_sessions" ADD CONSTRAINT "pos_sessions_terminal_id_fkey" FOREIGN KEY ("terminal_id") REFERENCES "pos_terminals"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pos_transactions" ADD CONSTRAINT "pos_transactions_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pos_transactions" ADD CONSTRAINT "pos_transactions_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "pos_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pos_transactions" ADD CONSTRAINT "pos_transactions_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_gateways" ADD CONSTRAINT "payment_gateways_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "online_payments" ADD CONSTRAINT "online_payments_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "online_payments" ADD CONSTRAINT "online_payments_gateway_id_fkey" FOREIGN KEY ("gateway_id") REFERENCES "payment_gateways"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "online_payments" ADD CONSTRAINT "online_payments_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_webhooks" ADD CONSTRAINT "payment_webhooks_gateway_id_fkey" FOREIGN KEY ("gateway_id") REFERENCES "payment_gateways"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bank_accounts" ADD CONSTRAINT "bank_accounts_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bank_deposits" ADD CONSTRAINT "bank_deposits_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bank_deposits" ADD CONSTRAINT "bank_deposits_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "bank_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_requests" ADD CONSTRAINT "inv_purchase_requests_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_requests" ADD CONSTRAINT "inv_purchase_requests_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_orders" ADD CONSTRAINT "inv_purchase_orders_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_orders" ADD CONSTRAINT "inv_purchase_orders_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_goods_received_notes" ADD CONSTRAINT "inv_goods_received_notes_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_goods_received_notes" ADD CONSTRAINT "inv_goods_received_notes_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_invoices" ADD CONSTRAINT "inv_purchase_invoices_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inv_purchase_invoices" ADD CONSTRAINT "inv_purchase_invoices_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "branches" ADD CONSTRAINT "branches_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "migration_plans" ADD CONSTRAINT "migration_plans_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "migration_plans" ADD CONSTRAINT "migration_plans_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "migration_plans" ADD CONSTRAINT "migration_plans_new_box_id_fkey" FOREIGN KEY ("new_box_id") REFERENCES "distribution_boxes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "migration_plans" ADD CONSTRAINT "migration_plans_old_box_id_fkey" FOREIGN KEY ("old_box_id") REFERENCES "distribution_boxes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "migration_plans" ADD CONSTRAINT "migration_plans_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "migration_plans" ADD CONSTRAINT "migration_plans_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "migration_plan_items" ADD CONSTRAINT "migration_plan_items_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "migration_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "migration_plan_items" ADD CONSTRAINT "migration_plan_items_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "migration_plan_items" ADD CONSTRAINT "migration_plan_items_box_id_fkey" FOREIGN KEY ("box_id") REFERENCES "distribution_boxes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_departments" ADD CONSTRAINT "hr_departments_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "hr_employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_employees" ADD CONSTRAINT "hr_employees_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_employees" ADD CONSTRAINT "hr_employees_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_employees" ADD CONSTRAINT "hr_employees_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_employees" ADD CONSTRAINT "hr_employees_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_employment_details" ADD CONSTRAINT "hr_employment_details_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "hr_employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_employment_details" ADD CONSTRAINT "hr_employment_details_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "hr_departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_employment_details" ADD CONSTRAINT "hr_employment_details_position_id_fkey" FOREIGN KEY ("position_id") REFERENCES "hr_positions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_employment_details" ADD CONSTRAINT "hr_employment_details_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "hr_employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_employment_details" ADD CONSTRAINT "hr_employment_details_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_salary_grades" ADD CONSTRAINT "hr_salary_grades_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_salary_grades" ADD CONSTRAINT "hr_salary_grades_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_salary_details" ADD CONSTRAINT "hr_salary_details_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "hr_employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_salary_details" ADD CONSTRAINT "hr_salary_details_grade_id_fkey" FOREIGN KEY ("grade_id") REFERENCES "hr_salary_grades"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_payroll_runs" ADD CONSTRAINT "hr_payroll_runs_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_payroll_runs" ADD CONSTRAINT "hr_payroll_runs_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_payroll_runs" ADD CONSTRAINT "hr_payroll_runs_calculated_by_fkey" FOREIGN KEY ("calculated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_payroll_runs" ADD CONSTRAINT "hr_payroll_runs_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_payroll_details" ADD CONSTRAINT "hr_payroll_details_payroll_id_fkey" FOREIGN KEY ("payroll_id") REFERENCES "hr_payroll_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_payroll_details" ADD CONSTRAINT "hr_payroll_details_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "hr_employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_employee_loans" ADD CONSTRAINT "hr_employee_loans_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_employee_loans" ADD CONSTRAINT "hr_employee_loans_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_employee_loans" ADD CONSTRAINT "hr_employee_loans_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "hr_employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_employee_loans" ADD CONSTRAINT "hr_employee_loans_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_leave_types" ADD CONSTRAINT "hr_leave_types_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_leave_types" ADD CONSTRAINT "hr_leave_types_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_leave_balances" ADD CONSTRAINT "hr_leave_balances_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "hr_employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_leave_balances" ADD CONSTRAINT "hr_leave_balances_leave_type_id_fkey" FOREIGN KEY ("leave_type_id") REFERENCES "hr_leave_types"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_leave_requests" ADD CONSTRAINT "hr_leave_requests_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_leave_requests" ADD CONSTRAINT "hr_leave_requests_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_leave_requests" ADD CONSTRAINT "hr_leave_requests_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "hr_employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_leave_requests" ADD CONSTRAINT "hr_leave_requests_leave_type_id_fkey" FOREIGN KEY ("leave_type_id") REFERENCES "hr_leave_types"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_leave_requests" ADD CONSTRAINT "hr_leave_requests_substitute_id_fkey" FOREIGN KEY ("substitute_id") REFERENCES "hr_employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_leave_requests" ADD CONSTRAINT "hr_leave_requests_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_work_schedules" ADD CONSTRAINT "hr_work_schedules_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_work_schedules" ADD CONSTRAINT "hr_work_schedules_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_employee_schedules" ADD CONSTRAINT "hr_employee_schedules_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "hr_employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_employee_schedules" ADD CONSTRAINT "hr_employee_schedules_schedule_id_fkey" FOREIGN KEY ("schedule_id") REFERENCES "hr_work_schedules"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_employee_schedules" ADD CONSTRAINT "hr_employee_schedules_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_daily_attendance" ADD CONSTRAINT "hr_daily_attendance_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "hr_employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_daily_attendance" ADD CONSTRAINT "hr_daily_attendance_schedule_id_fkey" FOREIGN KEY ("schedule_id") REFERENCES "hr_work_schedules"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_daily_attendance" ADD CONSTRAINT "hr_daily_attendance_adjusted_by_fkey" FOREIGN KEY ("adjusted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "field_workers" ADD CONSTRAINT "field_workers_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "hr_employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "assets_reference_idx" RENAME TO "assets_reference_type_reference_id_idx";

-- RenameIndex
ALTER INDEX "idx_distribution_boxes_business" RENAME TO "distribution_boxes_business_id_idx";

-- RenameIndex
ALTER INDEX "idx_distribution_boxes_status" RENAME TO "distribution_boxes_status_idx";

-- RenameIndex
ALTER INDEX "idx_distribution_boxes_type" RENAME TO "distribution_boxes_box_type_idx";

-- RenameIndex
ALTER INDEX "field_schedules_reference_idx" RENAME TO "field_schedules_reference_type_reference_id_idx";

-- RenameIndex
ALTER INDEX "idx_inv_categories_business_id" RENAME TO "inv_categories_business_id_idx";

-- RenameIndex
ALTER INDEX "idx_inv_items_business_id" RENAME TO "inv_items_business_id_idx";

-- RenameIndex
ALTER INDEX "idx_inv_suppliers_business_id" RENAME TO "inv_suppliers_business_id_idx";

-- RenameIndex
ALTER INDEX "idx_inv_units_business_id" RENAME TO "inv_units_business_id_idx";

-- RenameIndex
ALTER INDEX "idx_inv_warehouses_branch_id" RENAME TO "inv_warehouses_branch_id_idx";

-- RenameIndex
ALTER INDEX "idx_inv_warehouses_business_id" RENAME TO "inv_warehouses_business_id_idx";

-- RenameIndex
ALTER INDEX "idx_inv_warehouses_station_id" RENAME TO "inv_warehouses_station_id_idx";

-- RenameIndex
ALTER INDEX "idx_migration_plan_items_customer" RENAME TO "migration_plan_items_customer_id_idx";

-- RenameIndex
ALTER INDEX "idx_migration_plan_items_plan" RENAME TO "migration_plan_items_plan_id_idx";

-- RenameIndex
ALTER INDEX "idx_migration_plan_items_status" RENAME TO "migration_plan_items_status_idx";

-- RenameIndex
ALTER INDEX "idx_migration_plans_business" RENAME TO "migration_plans_business_id_idx";

-- RenameIndex
ALTER INDEX "idx_migration_plans_station" RENAME TO "migration_plans_station_id_idx";

-- RenameIndex
ALTER INDEX "idx_migration_plans_status" RENAME TO "migration_plans_status_idx";

-- RenameIndex
ALTER INDEX "migration_plans_business_plan_code_unique" RENAME TO "migration_plans_business_id_plan_code_key";

