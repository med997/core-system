-- CreateTable
CREATE TABLE "generators" (
    "id" UUID NOT NULL,
    "station_id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "manufacturer" VARCHAR(255),
    "model" VARCHAR(255),
    "year" INTEGER,
    "capacity_kva" DECIMAL(10,2),
    "capacity_kw" DECIMAL(10,2),
    "fuel_type" VARCHAR(50),
    "serial_number" VARCHAR(100),
    "status" VARCHAR(50) NOT NULL DEFAULT 'active',
    "purchase_date" DATE,
    "warranty_end" DATE,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "generators_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "generator_components" (
    "id" UUID NOT NULL,
    "generator_id" UUID NOT NULL,
    "component_type" VARCHAR(50) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "serial_number" VARCHAR(100),
    "install_date" DATE,
    "status" VARCHAR(50) NOT NULL DEFAULT 'active',
    "lifespan_hours" INTEGER,
    "current_hours" INTEGER,

    CONSTRAINT "generator_components_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "generator_readings" (
    "id" UUID NOT NULL,
    "generator_id" UUID NOT NULL,
    "reading_time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "running_hours" DECIMAL(10,2),
    "fuel_consumption" DECIMAL(10,2),

    CONSTRAINT "generator_readings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "control_panels" (
    "id" UUID NOT NULL,
    "station_id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "status" VARCHAR(50) NOT NULL DEFAULT 'active',

    CONSTRAINT "control_panels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transformers" (
    "id" UUID NOT NULL,
    "station_id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "status" VARCHAR(50) NOT NULL DEFAULT 'active',

    CONSTRAINT "transformers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "solar_stations" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "station_id" UUID,
    "name" VARCHAR(255) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "total_capacity_kw" DECIMAL(10,2),

    CONSTRAINT "solar_stations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "solar_panels" (
    "id" UUID NOT NULL,
    "solar_station_id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "capacity_watt" DECIMAL(10,2),

    CONSTRAINT "solar_panels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inverters" (
    "id" UUID NOT NULL,
    "solar_station_id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,

    CONSTRAINT "inverters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cables" (
    "id" UUID NOT NULL,
    "business_id" UUID,
    "code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "length_meters" DECIMAL(10,2),
    "start_point_type" TEXT,
    "start_point_id" UUID,
    "end_point_type" TEXT,
    "end_point_id" UUID,

    CONSTRAINT "cables_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "distribution_boxes" (
    "id" UUID NOT NULL,
    "station_id" UUID NOT NULL,
    "box_code" VARCHAR(50) NOT NULL,
    "box_type" VARCHAR(30) NOT NULL,

    CONSTRAINT "distribution_boxes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assets" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "station_id" UUID,
    "asset_code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "purchase_cost" DECIMAL(15,2),

    CONSTRAINT "assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "technicians" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "code" VARCHAR(50) NOT NULL,

    CONSTRAINT "technicians_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contractors" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,

    CONSTRAINT "contractors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "spare_parts" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "part_code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(255) NOT NULL,

    CONSTRAINT "spare_parts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenance_plans" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,

    CONSTRAINT "maintenance_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenance_requests" (
    "id" UUID NOT NULL,
    "station_id" UUID,
    "asset_id" UUID,
    "request_number" VARCHAR(50) NOT NULL,
    "title" VARCHAR(255) NOT NULL,

    CONSTRAINT "maintenance_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "work_orders" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "station_id" UUID,
    "request_id" UUID,
    "asset_id" UUID,
    "technician_id" UUID,

    CONSTRAINT "work_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meters" (
    "id" UUID NOT NULL,
    "station_id" UUID,
    "serial_number" VARCHAR(100) NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "model" VARCHAR(100),
    "status" VARCHAR(50) NOT NULL DEFAULT 'active',
    "install_date" DATE,

    CONSTRAINT "meters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tariffs" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "rate" DECIMAL(10,4) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "tariffs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "customers" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "customer_number" VARCHAR(20) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "name_en" VARCHAR(200),
    "customer_type" VARCHAR(50) NOT NULL,
    "id_type" VARCHAR(50),
    "id_number" VARCHAR(50),
    "mobile" VARCHAR(20) NOT NULL,
    "email" VARCHAR(100),
    "address" TEXT,
    "city" VARCHAR(100),
    "district" VARCHAR(100),
    "latitude" DECIMAL(10,8),
    "longitude" DECIMAL(11,8),
    "meter_id" UUID,
    "tariff_id" UUID,
    "status" VARCHAR(20) NOT NULL DEFAULT 'active',
    "credit_limit" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "is_subsidized" BOOLEAN NOT NULL DEFAULT false,
    "subsidy_program_id" UUID,
    "subsidy_reference_number" VARCHAR(50),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "customer_contacts" (
    "id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "position" VARCHAR(100),
    "mobile" VARCHAR(20),
    "email" VARCHAR(100),
    "is_primary" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "customer_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "customer_addresses" (
    "id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "address_type" VARCHAR(50),
    "address" TEXT NOT NULL,
    "city" VARCHAR(100),
    "district" VARCHAR(100),
    "is_default" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "customer_addresses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "customer_components" (
    "id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "meter_serial_number" VARCHAR(100),
    "meter_type" VARCHAR(50),
    "breaker_serial" VARCHAR(100),
    "seal_number" VARCHAR(50),
    "last_updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "customer_components_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "component_history" (
    "id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "component_type" VARCHAR(50) NOT NULL,
    "action_type" VARCHAR(50) NOT NULL,
    "action_date" DATE NOT NULL,
    "reason" VARCHAR(200),

    CONSTRAINT "component_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subscription_requests" (
    "id" UUID NOT NULL,
    "request_number" VARCHAR(20) NOT NULL,
    "customer_id" UUID,
    "customer_name" VARCHAR(200) NOT NULL,
    "customer_type" VARCHAR(50) NOT NULL,
    "mobile" VARCHAR(20) NOT NULL,
    "status" VARCHAR(30) NOT NULL DEFAULT 'pending_review',
    "payment_status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "subscription_fee" DECIMAL(15,2),
    "connection_fee" DECIMAL(15,2),
    "deposit_amount" DECIMAL(15,2),
    "total_amount" DECIMAL(15,2),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subscription_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subsidy_programs" (
    "id" UUID NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "funding_entity" VARCHAR(200) NOT NULL,
    "monthly_quota_kwh" DECIMAL(10,2) NOT NULL,
    "rate_per_kwh" DECIMAL(10,4),
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "subsidy_programs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subsidy_quotas" (
    "id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "program_id" UUID NOT NULL,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "allocated_kwh" DECIMAL(10,2) NOT NULL,
    "consumed_kwh" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "remaining_kwh" DECIMAL(10,2),

    CONSTRAINT "subsidy_quotas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "financial_entities" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "currency" VARCHAR(10) NOT NULL DEFAULT 'SAR',
    "balance" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "description" TEXT,
    "bank_name" VARCHAR(255),
    "account_number" VARCHAR(100),
    "iban" VARCHAR(100),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "financial_entities_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "meters_serial_number_key" ON "meters"("serial_number");

-- CreateIndex
CREATE UNIQUE INDEX "tariffs_code_key" ON "tariffs"("code");

-- CreateIndex
CREATE UNIQUE INDEX "customers_customer_number_key" ON "customers"("customer_number");

-- CreateIndex
CREATE UNIQUE INDEX "subscription_requests_request_number_key" ON "subscription_requests"("request_number");

-- CreateIndex
CREATE UNIQUE INDEX "subscription_requests_customer_id_key" ON "subscription_requests"("customer_id");

-- CreateIndex
CREATE UNIQUE INDEX "subsidy_programs_code_key" ON "subsidy_programs"("code");

-- CreateIndex
CREATE UNIQUE INDEX "subsidy_quotas_customer_id_year_month_key" ON "subsidy_quotas"("customer_id", "year", "month");

-- AddForeignKey
ALTER TABLE "generators" ADD CONSTRAINT "generators_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "generator_components" ADD CONSTRAINT "generator_components_generator_id_fkey" FOREIGN KEY ("generator_id") REFERENCES "generators"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "generator_readings" ADD CONSTRAINT "generator_readings_generator_id_fkey" FOREIGN KEY ("generator_id") REFERENCES "generators"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "control_panels" ADD CONSTRAINT "control_panels_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transformers" ADD CONSTRAINT "transformers_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "solar_stations" ADD CONSTRAINT "solar_stations_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "solar_stations" ADD CONSTRAINT "solar_stations_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "solar_panels" ADD CONSTRAINT "solar_panels_solar_station_id_fkey" FOREIGN KEY ("solar_station_id") REFERENCES "solar_stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inverters" ADD CONSTRAINT "inverters_solar_station_id_fkey" FOREIGN KEY ("solar_station_id") REFERENCES "solar_stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "distribution_boxes" ADD CONSTRAINT "distribution_boxes_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assets" ADD CONSTRAINT "assets_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assets" ADD CONSTRAINT "assets_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "technicians" ADD CONSTRAINT "technicians_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contractors" ADD CONSTRAINT "contractors_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spare_parts" ADD CONSTRAINT "spare_parts_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_plans" ADD CONSTRAINT "maintenance_plans_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_requests" ADD CONSTRAINT "maintenance_requests_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_requests" ADD CONSTRAINT "maintenance_requests_asset_id_fkey" FOREIGN KEY ("asset_id") REFERENCES "assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_orders" ADD CONSTRAINT "work_orders_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_orders" ADD CONSTRAINT "work_orders_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_orders" ADD CONSTRAINT "work_orders_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "maintenance_requests"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_orders" ADD CONSTRAINT "work_orders_asset_id_fkey" FOREIGN KEY ("asset_id") REFERENCES "assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_orders" ADD CONSTRAINT "work_orders_technician_id_fkey" FOREIGN KEY ("technician_id") REFERENCES "technicians"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meters" ADD CONSTRAINT "meters_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_meter_id_fkey" FOREIGN KEY ("meter_id") REFERENCES "meters"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_tariff_id_fkey" FOREIGN KEY ("tariff_id") REFERENCES "tariffs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_subsidy_program_id_fkey" FOREIGN KEY ("subsidy_program_id") REFERENCES "subsidy_programs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customer_contacts" ADD CONSTRAINT "customer_contacts_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customer_addresses" ADD CONSTRAINT "customer_addresses_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customer_components" ADD CONSTRAINT "customer_components_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "component_history" ADD CONSTRAINT "component_history_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscription_requests" ADD CONSTRAINT "subscription_requests_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subsidy_quotas" ADD CONSTRAINT "subsidy_quotas_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subsidy_quotas" ADD CONSTRAINT "subsidy_quotas_program_id_fkey" FOREIGN KEY ("program_id") REFERENCES "subsidy_programs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "financial_entities" ADD CONSTRAINT "financial_entities_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
