-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('RECEPTIONIST', 'CASHIER', 'MANAGER');

-- CreateTable
CREATE TABLE "hall_types" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "min_price_per_table" BIGINT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "hall_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "halls" (
    "id" SERIAL NOT NULL,
    "hall_type_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "max_tables" INTEGER NOT NULL,
    "note" TEXT NOT NULL DEFAULT '',
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "halls_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shifts" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "shifts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dishes" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "unit_price" BIGINT NOT NULL,
    "note" TEXT NOT NULL DEFAULT '',
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "dishes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "services" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "unit_price" BIGINT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bookings" (
    "id" SERIAL NOT NULL,
    "hall_id" INTEGER NOT NULL,
    "shift_id" INTEGER NOT NULL,
    "created_by" INTEGER NOT NULL,
    "booked_at" DATE NOT NULL,
    "event_date" DATE NOT NULL,
    "groom_name" TEXT NOT NULL,
    "bride_name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "table_count" INTEGER NOT NULL,
    "spare_tables" INTEGER NOT NULL DEFAULT 0,
    "table_price" BIGINT NOT NULL,
    "deposit_amount" BIGINT NOT NULL DEFAULT 0,
    "note" TEXT NOT NULL DEFAULT '',

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking_dishes" (
    "booking_id" INTEGER NOT NULL,
    "dish_id" INTEGER NOT NULL,
    "unit_price" BIGINT NOT NULL,
    "note" TEXT NOT NULL DEFAULT '',

    CONSTRAINT "booking_dishes_pkey" PRIMARY KEY ("booking_id","dish_id")
);

-- CreateTable
CREATE TABLE "booking_services" (
    "booking_id" INTEGER NOT NULL,
    "service_id" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unit_price" BIGINT NOT NULL,

    CONSTRAINT "booking_services_pkey" PRIMARY KEY ("booking_id","service_id")
);

-- CreateTable
CREATE TABLE "invoices" (
    "id" SERIAL NOT NULL,
    "booking_id" INTEGER NOT NULL,
    "paid_at" DATE NOT NULL,
    "table_count" INTEGER NOT NULL,
    "table_price" BIGINT NOT NULL,
    "table_total" BIGINT NOT NULL,
    "service_total" BIGINT NOT NULL,
    "total" BIGINT NOT NULL,
    "deposit_amount" BIGINT NOT NULL,
    "penalty" BIGINT NOT NULL,
    "remaining_amount" BIGINT NOT NULL,

    CONSTRAINT "invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_details" (
    "invoice_id" INTEGER NOT NULL,
    "service_id" INTEGER NOT NULL,
    "service_name" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unit_price" BIGINT NOT NULL,
    "amount" BIGINT NOT NULL,

    CONSTRAINT "invoice_details_pkey" PRIMARY KEY ("invoice_id","service_id")
);

-- CreateTable
CREATE TABLE "regulations" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "penalty_enabled" BOOLEAN NOT NULL DEFAULT true,
    "penalty_rate" DECIMAL(5,2) NOT NULL DEFAULT 1,

    CONSTRAINT "regulations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "monthly_reports" (
    "id" SERIAL NOT NULL,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "total_revenue" BIGINT NOT NULL,

    CONSTRAINT "monthly_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "monthly_report_details" (
    "report_id" INTEGER NOT NULL,
    "day" INTEGER NOT NULL,
    "booking_count" INTEGER NOT NULL,
    "revenue" BIGINT NOT NULL,
    "revenue_ratio" DECIMAL(5,2) NOT NULL,

    CONSTRAINT "monthly_report_details_pkey" PRIMARY KEY ("report_id","day")
);

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "hall_types_name_key" ON "hall_types"("name");

-- CreateIndex
CREATE UNIQUE INDEX "halls_name_key" ON "halls"("name");

-- CreateIndex
CREATE UNIQUE INDEX "shifts_name_key" ON "shifts"("name");

-- CreateIndex
CREATE UNIQUE INDEX "dishes_name_key" ON "dishes"("name");

-- CreateIndex
CREATE UNIQUE INDEX "services_name_key" ON "services"("name");

-- CreateIndex
CREATE INDEX "bookings_event_date_idx" ON "bookings"("event_date");

-- CreateIndex
CREATE UNIQUE INDEX "bookings_hall_id_shift_id_event_date_key" ON "bookings"("hall_id", "shift_id", "event_date");

-- CreateIndex
CREATE UNIQUE INDEX "invoices_booking_id_key" ON "invoices"("booking_id");

-- CreateIndex
CREATE INDEX "invoices_paid_at_idx" ON "invoices"("paid_at");

-- CreateIndex
CREATE UNIQUE INDEX "monthly_reports_month_year_key" ON "monthly_reports"("month", "year");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- AddForeignKey
ALTER TABLE "halls" ADD CONSTRAINT "halls_hall_type_id_fkey" FOREIGN KEY ("hall_type_id") REFERENCES "hall_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_hall_id_fkey" FOREIGN KEY ("hall_id") REFERENCES "halls"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_shift_id_fkey" FOREIGN KEY ("shift_id") REFERENCES "shifts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_dishes" ADD CONSTRAINT "booking_dishes_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_dishes" ADD CONSTRAINT "booking_dishes_dish_id_fkey" FOREIGN KEY ("dish_id") REFERENCES "dishes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_services" ADD CONSTRAINT "booking_services_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_services" ADD CONSTRAINT "booking_services_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_details" ADD CONSTRAINT "invoice_details_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_details" ADD CONSTRAINT "invoice_details_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "monthly_report_details" ADD CONSTRAINT "monthly_report_details_report_id_fkey" FOREIGN KEY ("report_id") REFERENCES "monthly_reports"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Ràng buộc miền giá trị, giữ đúng các CHECK trong script CSDL của báo cáo hiện thực.
-- Lớp chặn cuối cùng nếu có chương trình khác ghi thẳng vào CSDL.
ALTER TABLE "hall_types" ADD CONSTRAINT "hall_types_price_check" CHECK ("min_price_per_table" >= 0);
ALTER TABLE "halls" ADD CONSTRAINT "halls_max_tables_check" CHECK ("max_tables" > 0);
ALTER TABLE "dishes" ADD CONSTRAINT "dishes_price_check" CHECK ("unit_price" >= 0);
ALTER TABLE "services" ADD CONSTRAINT "services_price_check" CHECK ("unit_price" >= 0);
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_amounts_check"
  CHECK ("table_count" > 0 AND "spare_tables" >= 0 AND "table_price" >= 0 AND "deposit_amount" >= 0);
ALTER TABLE "booking_dishes" ADD CONSTRAINT "booking_dishes_price_check" CHECK ("unit_price" >= 0);
ALTER TABLE "booking_services" ADD CONSTRAINT "booking_services_amounts_check"
  CHECK ("quantity" > 0 AND "unit_price" >= 0);
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_amounts_check"
  CHECK ("table_count" > 0 AND "table_price" >= 0 AND "deposit_amount" >= 0 AND "penalty" >= 0
    AND "table_total" = "table_count" * "table_price"
    AND "total" = "table_total" + "service_total"
    AND "remaining_amount" = "total" - "deposit_amount" + "penalty");
ALTER TABLE "invoice_details" ADD CONSTRAINT "invoice_details_amounts_check"
  CHECK ("quantity" > 0 AND "unit_price" >= 0 AND "amount" = "quantity" * "unit_price");
ALTER TABLE "regulations" ADD CONSTRAINT "regulations_single_row_check"
  CHECK ("id" = 1 AND "penalty_rate" BETWEEN 0 AND 100);
ALTER TABLE "monthly_reports" ADD CONSTRAINT "monthly_reports_period_check"
  CHECK ("month" BETWEEN 1 AND 12 AND "total_revenue" >= 0);
