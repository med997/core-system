CREATE TABLE "hr_departments" (
CREATE TABLE "hr_positions" (
CREATE TABLE "hr_employees" (
CREATE TABLE "hr_employment_details" (
CREATE TABLE "hr_salary_grades" (
CREATE TABLE "hr_salary_details" (
CREATE TABLE "hr_payroll_runs" (
CREATE TABLE "hr_payroll_details" (
CREATE TABLE "hr_employee_loans" (
CREATE TABLE "hr_leave_types" (
CREATE TABLE "hr_leave_balances" (
CREATE TABLE "hr_leave_requests" (
CREATE TABLE "hr_work_schedules" (
CREATE TABLE "hr_employee_schedules" (
CREATE TABLE "hr_daily_attendance" (
CREATE INDEX "hr_departments_business_id_idx" ON "hr_departments"("business_id");
CREATE INDEX "hr_departments_branch_id_idx" ON "hr_departments"("branch_id");
CREATE INDEX "hr_departments_parent_id_idx" ON "hr_departments"("parent_id");
CREATE UNIQUE INDEX "hr_departments_business_id_code_key" ON "hr_departments"("business_id", "code");
CREATE INDEX "hr_positions_business_id_idx" ON "hr_positions"("business_id");
CREATE INDEX "hr_positions_branch_id_idx" ON "hr_positions"("branch_id");
CREATE INDEX "hr_positions_department_id_idx" ON "hr_positions"("department_id");
CREATE UNIQUE INDEX "hr_positions_business_id_code_key" ON "hr_positions"("business_id", "code");
CREATE UNIQUE INDEX "hr_employees_employee_number_key" ON "hr_employees"("employee_number");
CREATE INDEX "hr_employees_business_id_idx" ON "hr_employees"("business_id");
CREATE INDEX "hr_employees_branch_id_idx" ON "hr_employees"("branch_id");
CREATE INDEX "hr_employees_station_id_idx" ON "hr_employees"("station_id");
CREATE INDEX "hr_employees_employee_number_idx" ON "hr_employees"("employee_number");
CREATE INDEX "hr_employees_status_idx" ON "hr_employees"("status");
CREATE UNIQUE INDEX "hr_employment_details_employee_id_key" ON "hr_employment_details"("employee_id");
CREATE INDEX "hr_employment_details_employee_id_idx" ON "hr_employment_details"("employee_id");
CREATE INDEX "hr_employment_details_department_id_idx" ON "hr_employment_details"("department_id");
CREATE INDEX "hr_employment_details_position_id_idx" ON "hr_employment_details"("position_id");
CREATE INDEX "hr_employment_details_manager_id_idx" ON "hr_employment_details"("manager_id");
CREATE INDEX "hr_salary_grades_business_id_idx" ON "hr_salary_grades"("business_id");
CREATE INDEX "hr_salary_grades_branch_id_idx" ON "hr_salary_grades"("branch_id");
CREATE UNIQUE INDEX "hr_salary_grades_business_id_code_key" ON "hr_salary_grades"("business_id", "code");
CREATE INDEX "hr_salary_details_employee_id_idx" ON "hr_salary_details"("employee_id");
CREATE INDEX "hr_salary_details_effective_from_idx" ON "hr_salary_details"("effective_from");
CREATE UNIQUE INDEX "hr_payroll_runs_payroll_number_key" ON "hr_payroll_runs"("payroll_number");
CREATE INDEX "hr_payroll_runs_business_id_idx" ON "hr_payroll_runs"("business_id");
CREATE INDEX "hr_payroll_runs_branch_id_idx" ON "hr_payroll_runs"("branch_id");
CREATE INDEX "hr_payroll_runs_status_idx" ON "hr_payroll_runs"("status");
CREATE UNIQUE INDEX "hr_payroll_runs_business_id_period_year_period_month_key" ON "hr_payroll_runs"("business_id", "period_year", "period_month");
CREATE INDEX "hr_payroll_details_payroll_id_idx" ON "hr_payroll_details"("payroll_id");
CREATE INDEX "hr_payroll_details_employee_id_idx" ON "hr_payroll_details"("employee_id");
CREATE UNIQUE INDEX "hr_employee_loans_loan_number_key" ON "hr_employee_loans"("loan_number");
CREATE INDEX "hr_employee_loans_business_id_idx" ON "hr_employee_loans"("business_id");
CREATE INDEX "hr_employee_loans_branch_id_idx" ON "hr_employee_loans"("branch_id");
CREATE INDEX "hr_employee_loans_employee_id_idx" ON "hr_employee_loans"("employee_id");
CREATE INDEX "hr_employee_loans_status_idx" ON "hr_employee_loans"("status");
CREATE INDEX "hr_leave_types_business_id_idx" ON "hr_leave_types"("business_id");
CREATE INDEX "hr_leave_types_branch_id_idx" ON "hr_leave_types"("branch_id");
CREATE UNIQUE INDEX "hr_leave_types_business_id_code_key" ON "hr_leave_types"("business_id", "code");
CREATE INDEX "hr_leave_balances_employee_id_idx" ON "hr_leave_balances"("employee_id");
CREATE INDEX "hr_leave_balances_leave_type_id_idx" ON "hr_leave_balances"("leave_type_id");
CREATE UNIQUE INDEX "hr_leave_balances_employee_id_leave_type_id_year_key" ON "hr_leave_balances"("employee_id", "leave_type_id", "year");
CREATE UNIQUE INDEX "hr_leave_requests_request_number_key" ON "hr_leave_requests"("request_number");
CREATE INDEX "hr_leave_requests_business_id_idx" ON "hr_leave_requests"("business_id");
CREATE INDEX "hr_leave_requests_branch_id_idx" ON "hr_leave_requests"("branch_id");
CREATE INDEX "hr_leave_requests_employee_id_idx" ON "hr_leave_requests"("employee_id");
CREATE INDEX "hr_leave_requests_leave_type_id_idx" ON "hr_leave_requests"("leave_type_id");
CREATE INDEX "hr_leave_requests_status_idx" ON "hr_leave_requests"("status");
CREATE UNIQUE INDEX "hr_work_schedules_schedule_code_key" ON "hr_work_schedules"("schedule_code");
CREATE INDEX "hr_work_schedules_business_id_idx" ON "hr_work_schedules"("business_id");
CREATE INDEX "hr_work_schedules_branch_id_idx" ON "hr_work_schedules"("branch_id");
CREATE UNIQUE INDEX "hr_work_schedules_business_id_schedule_code_key" ON "hr_work_schedules"("business_id", "schedule_code");
CREATE INDEX "hr_employee_schedules_employee_id_idx" ON "hr_employee_schedules"("employee_id");
CREATE INDEX "hr_employee_schedules_schedule_id_idx" ON "hr_employee_schedules"("schedule_id");
CREATE INDEX "hr_employee_schedules_is_current_idx" ON "hr_employee_schedules"("is_current");
CREATE UNIQUE INDEX "hr_employee_schedules_employee_id_effective_from_key" ON "hr_employee_schedules"("employee_id", "effective_from");
CREATE INDEX "hr_daily_attendance_employee_id_idx" ON "hr_daily_attendance"("employee_id");
CREATE INDEX "hr_daily_attendance_attendance_date_idx" ON "hr_daily_attendance"("attendance_date");
CREATE INDEX "hr_daily_attendance_status_idx" ON "hr_daily_attendance"("status");
CREATE UNIQUE INDEX "hr_daily_attendance_employee_id_attendance_date_key" ON "hr_daily_attendance"("employee_id", "attendance_date");
ALTER TABLE "hr_departments" ADD CONSTRAINT "hr_departments_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_departments" ADD CONSTRAINT "hr_departments_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_departments" ADD CONSTRAINT "hr_departments_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "hr_departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_departments" ADD CONSTRAINT "hr_departments_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "hr_employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_departments" ADD CONSTRAINT "hr_departments_cost_center_id_fkey" FOREIGN KEY ("cost_center_id") REFERENCES "cost_centers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_positions" ADD CONSTRAINT "hr_positions_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_positions" ADD CONSTRAINT "hr_positions_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_positions" ADD CONSTRAINT "hr_positions_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "hr_departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_positions" ADD CONSTRAINT "hr_positions_grade_id_fkey" FOREIGN KEY ("grade_id") REFERENCES "hr_salary_grades"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_employees" ADD CONSTRAINT "hr_employees_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_employees" ADD CONSTRAINT "hr_employees_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_employees" ADD CONSTRAINT "hr_employees_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_employees" ADD CONSTRAINT "hr_employees_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_employment_details" ADD CONSTRAINT "hr_employment_details_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "hr_employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_employment_details" ADD CONSTRAINT "hr_employment_details_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "hr_departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_employment_details" ADD CONSTRAINT "hr_employment_details_position_id_fkey" FOREIGN KEY ("position_id") REFERENCES "hr_positions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_employment_details" ADD CONSTRAINT "hr_employment_details_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "hr_employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_employment_details" ADD CONSTRAINT "hr_employment_details_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_salary_grades" ADD CONSTRAINT "hr_salary_grades_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_salary_grades" ADD CONSTRAINT "hr_salary_grades_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_salary_details" ADD CONSTRAINT "hr_salary_details_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "hr_employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_salary_details" ADD CONSTRAINT "hr_salary_details_grade_id_fkey" FOREIGN KEY ("grade_id") REFERENCES "hr_salary_grades"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_payroll_runs" ADD CONSTRAINT "hr_payroll_runs_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_payroll_runs" ADD CONSTRAINT "hr_payroll_runs_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_payroll_runs" ADD CONSTRAINT "hr_payroll_runs_calculated_by_fkey" FOREIGN KEY ("calculated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_payroll_runs" ADD CONSTRAINT "hr_payroll_runs_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_payroll_details" ADD CONSTRAINT "hr_payroll_details_payroll_id_fkey" FOREIGN KEY ("payroll_id") REFERENCES "hr_payroll_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_payroll_details" ADD CONSTRAINT "hr_payroll_details_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "hr_employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_employee_loans" ADD CONSTRAINT "hr_employee_loans_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_employee_loans" ADD CONSTRAINT "hr_employee_loans_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_employee_loans" ADD CONSTRAINT "hr_employee_loans_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "hr_employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_employee_loans" ADD CONSTRAINT "hr_employee_loans_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_leave_types" ADD CONSTRAINT "hr_leave_types_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_leave_types" ADD CONSTRAINT "hr_leave_types_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_leave_balances" ADD CONSTRAINT "hr_leave_balances_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "hr_employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_leave_balances" ADD CONSTRAINT "hr_leave_balances_leave_type_id_fkey" FOREIGN KEY ("leave_type_id") REFERENCES "hr_leave_types"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_leave_requests" ADD CONSTRAINT "hr_leave_requests_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_leave_requests" ADD CONSTRAINT "hr_leave_requests_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_leave_requests" ADD CONSTRAINT "hr_leave_requests_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "hr_employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_leave_requests" ADD CONSTRAINT "hr_leave_requests_leave_type_id_fkey" FOREIGN KEY ("leave_type_id") REFERENCES "hr_leave_types"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_leave_requests" ADD CONSTRAINT "hr_leave_requests_substitute_id_fkey" FOREIGN KEY ("substitute_id") REFERENCES "hr_employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_leave_requests" ADD CONSTRAINT "hr_leave_requests_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_work_schedules" ADD CONSTRAINT "hr_work_schedules_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_work_schedules" ADD CONSTRAINT "hr_work_schedules_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_employee_schedules" ADD CONSTRAINT "hr_employee_schedules_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "hr_employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_employee_schedules" ADD CONSTRAINT "hr_employee_schedules_schedule_id_fkey" FOREIGN KEY ("schedule_id") REFERENCES "hr_work_schedules"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_employee_schedules" ADD CONSTRAINT "hr_employee_schedules_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_daily_attendance" ADD CONSTRAINT "hr_daily_attendance_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "hr_employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hr_daily_attendance" ADD CONSTRAINT "hr_daily_attendance_schedule_id_fkey" FOREIGN KEY ("schedule_id") REFERENCES "hr_work_schedules"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hr_daily_attendance" ADD CONSTRAINT "hr_daily_attendance_adjusted_by_fkey" FOREIGN KEY ("adjusted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
