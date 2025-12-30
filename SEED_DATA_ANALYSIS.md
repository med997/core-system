# تحليل بيانات Seed - البيانات المفقودة

## ✅ البيانات الموجودة حالياً:
1. ✅ Business & Branches
2. ✅ Users & Roles
3. ✅ Stations & Generators
4. ✅ Chart of Accounts
5. ✅ Customers & Meters
6. ✅ Inventory: Units, Categories, Warehouses, Items, Suppliers
7. ✅ Collection & Cash Management
8. ✅ Financial Custody
9. ✅ Payment Orders
10. ✅ Service Catalog
11. ✅ Journal Entries (بسيطة)
12. ✅ Purchase Orders (موجودة)
13. ✅ Projects
14. ✅ Assets & Maintenance
15. ✅ Field Operations
16. ✅ Field Teams & Workers
17. ✅ Field Equipment
18. ✅ Field Material Requests
19. ✅ Field Inspections
20. ✅ HR: Departments, Positions, Leave Types, Salary Grades, Work Schedules

## ❌ البيانات المفقودة (يجب إضافتها):

### 1. Inventory Movements (حركات المخزون)
- ❌ `inv_inventory_movements` - حركات المخزون (in, out, transfer, adjustment)

### 2. Inventory Transfers (نقل المخزون)
- ❌ `inv_transfers` - عمليات النقل بين المستودعات

### 3. Inventory Adjustments (تسويات المخزون)
- ❌ `inv_inventory_adjustments` - تسويات المخزون

### 4. Stock Counts (جرد المخزون)
- ❌ `inv_stock_counts` - جرد المخزون
- ❌ `inv_stock_count_items` - عناصر الجرد

### 5. Purchase Requests (طلبات الشراء)
- ❌ `inv_purchase_requests` - طلبات الشراء
- ❌ `inv_purchase_request_items` - عناصر طلبات الشراء

### 6. Purchase Invoices (فواتير الشراء)
- ❌ `inv_purchase_invoices` - فواتير الشراء
- ❌ `inv_purchase_invoice_items` - عناصر فواتير الشراء

### 7. GRN (إشعارات استلام البضائع)
- ❌ `inv_goods_received_notes` - إشعارات الاستلام
- ❌ `inv_grn_items` - عناصر الاستلام
- ❌ `inv_grn_quality_checks` - فحوصات الجودة
- ❌ `inv_grn_attachments` - مرفقات الاستلام

### 8. Quotations (عروض الأسعار)
- ❌ `inv_supplier_quotations` - عروض الأسعار
- ❌ `inv_quotation_items` - عناصر العروض

### 9. HR Employees (الموظفين)
- ❌ `hr_employees` - بيانات الموظفين
- ❌ `hr_employment_details` - تفاصيل التوظيف

### 10. HR Attendance (الحضور والانصراف)
- ❌ `hr_daily_attendance` - سجل الحضور اليومي

### 11. HR Payroll (الرواتب)
- ❌ `hr_payroll_runs` - دورات الرواتب
- ❌ `hr_payroll_details` - تفاصيل الرواتب

### 12. HR Leave Requests (طلبات الإجازة)
- ❌ `hr_leave_requests` - طلبات الإجازة

### 13. Field Equipment Movements (حركات المعدات)
- ❌ `field_equipment_movements` - حركات المعدات الميدانية

### 14. Accounting (المحاسبة - تحسين)
- ⚠️ Journal Entries موجودة لكن بسيطة - تحتاج تحسين

## 📋 خطة الإضافة:
1. إضافة Inventory Movements (حركات المخزون)
2. إضافة Purchase Requests & Invoices
3. إضافة GRN & Quotations
4. إضافة Transfers & Adjustments & Stock Counts
5. إضافة HR Employees & Attendance & Payroll
6. إضافة Field Equipment Movements
7. تحسين Journal Entries

