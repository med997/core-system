# إصلاحات مطلوبة لملف Seed

## ✅ البيانات المضافة بنجاح:
1. ✅ Purchase Requests (طلبات الشراء)
2. ✅ Quotations (عروض الأسعار) - لكن يحتاج إصلاح
3. ✅ GRN (إشعارات الاستلام)
4. ✅ Purchase Invoices (فواتير الشراء) - لكن يحتاج إصلاح
5. ✅ Inventory Movements (حركات المخزون)
6. ✅ Stock Counts (جرد المخزون)
7. ✅ Inventory Adjustments (تسويات المخزون)
8. ✅ HR Employees (الموظفين)
9. ✅ HR Attendance (الحضور والانصراف)
10. ✅ HR Payroll (الرواتب)
11. ✅ Field Equipment Movements (حركات المعدات)

## ❌ المشاكل التي تحتاج إصلاح:

### 1. Quotations
- ❌ لا يوجد جدول `inv_quotation_items` منفصل
- ✅ الحل: البيانات مخزنة في JSON أو في جدول آخر - يجب التحقق من Schema

### 2. Purchase Invoices
- ❌ لا يوجد جدول `inv_purchase_invoice_items` منفصل
- ✅ الحل: البيانات مخزنة في JSON أو في جدول آخر - يجب التحقق من Schema

### 3. Transfers
- ❌ لا يوجد جدول `inv_transfers` في Schema
- ✅ الحل: قد يكون اسمه مختلف أو غير موجود - يجب التحقق

### 4. Adjustment Items
- ❌ لا يوجد جدول `inv_adjustment_items` منفصل
- ✅ الحل: البيانات مخزنة في JSON أو في جدول آخر - يجب التحقق من Schema

### 5. HR Schema Issues
- ❌ `employeeCode` غير موجود - يجب استخدام `code` أو `employeeNumber`
- ❌ `basicSalary`, `housingAllowance`, etc. في `HrEmploymentDetail` - يجب التحقق من الحقول الصحيحة
- ❌ `payrollMonth`, `payrollYear` - يجب التحقق من الحقول الصحيحة
- ❌ `checkInTime`, `checkOutTime` في `HrDailyAttendance` - يجب التحقق من الحقول الصحيحة

### 6. Field Equipment Movements
- ✅ موجود لكن يحتاج التحقق من الحقول

## 📋 الخطوات التالية:
1. التحقق من Schema لكل جدول
2. إصلاح أسماء الحقول
3. إزالة الجداول غير الموجودة
4. إصلاح أخطاء TypeScript

