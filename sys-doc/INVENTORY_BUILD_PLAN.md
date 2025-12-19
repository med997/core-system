# 📋 خطة بناء نظام المخزون والمشتريات (Inventory & Procurement Build Plan)

> **المصدر:** ملف 06_نظام_المخزون_والمشتريات.md
> **الهدف:** بناء نظام شامل لإدارة المخزون، المشتريات، الموردين، وتتبع الأصول (العدادات).

---

## 📊 ملخص النظام

يتكون النظام من **6 وحدات رئيسية** تغطي دورة حياة المواد من الطلب حتى الاستهلاك أو التخريد.

| الوحدة | المكونات الرئيسية | الأولوية |
|--------|-------------------|----------|
| 1. التأسيس (Foundation) | الأصناف، المستودعات، الوحدات | 🔴 حرجة |
| 2. المشتريات (Procurement) | الموردين، طلبات الشراء، أوامر الشراء | 🔴 حرجة |
| 3. العمليات اللوجستية | الاستلام (GRN)، التتبع التسلسلي، صرف المواد | 🔴 حرجة |
| 4. المالية (Financials) | الفواتير، المطابقة الثلاثية، المدفوعات | 🟠 عالية |
| 5. العمليات المتقدمة | الجرد، الإصلاح، المخزون التالف | 🟡 متوسطة |
| 6. التكامل والتقارير | ربط المشاريع، TCO، تقييم الموردين | 🟡 متوسطة |

---

# 🚀 المراحل التفصيلية

## المرحلة 1: التأسيس وإدارة البيانات الرئيسية (Foundation)
**المدة المقدرة:** 3 أسابيع

### 1.1 إدارة الأصناف (Items Management)
#### Backend (NestJS)
- [ ] إنشاء جداول `inv_items`, `inv_categories`, `inv_units`.
- [ ] API لإدارة شجرة الفئات (Categories Tree).
- [ ] API لإدارة الأصناف (CRUD) مع دعم الصور والباركود.
- [ ] API لإدارة الوحدات والتحويلات (Conversion Factors).

#### Frontend (Angular)
- [ ] شاشة شجرة الفئات (Tree View).
- [ ] شاشة قائمة الأصناف (Data Table with Filters).
- [ ] شاشة إضافة/تعديل صنف (Form with Validation).
- [ ] شاشة إدارة الوحدات.

### 1.2 إدارة المستودعات (Warehouse Management)
#### Backend (NestJS)
- [ ] إنشاء جداول `inv_warehouses`, `inv_storage_locations`.
- [ ] دعم أنواع المستودعات (رئيسي، فرعي، افتراضي).
- [ ] API لإدارة المستودعات والمواقع (Bins/Shelves).
- [ ] إعداد المستودعات الافتراضية (New, Used, Damaged).

#### Frontend (Angular)
- [ ] شاشة إعدادات المستودعات.
- [ ] شاشة تخطيط مواقع التخزين.

---

## المرحلة 2: إدارة الموردين والمشتريات (Suppliers & Procurement)
**المدة المقدرة:** 4 أسابيع

### 2.1 إدارة الموردين (Suppliers)
#### Backend (NestJS)
- [ ] إنشاء جداول `inv_suppliers`, `inv_supplier_contacts`, `inv_supplier_bank_accounts`.
- [ ] API لإدارة ملفات الموردين.
- [ ] API لاستيراد الموردين من Excel.

#### Frontend (Angular)
- [ ] شاشة قائمة الموردين (Card/List View).
- [ ] ملف المورد الشامل (Dashboard).

### 2.2 دورة الشراء (Purchase Cycle)
#### Backend (NestJS)
- [ ] إنشاء جداول `inv_purchase_requests`, `inv_purchase_orders`, `inv_purchase_order_items`.
- [ ] Workflow لاعتماد طلبات الشراء.
- [ ] تحويل طلب الشراء إلى أمر شراء.
- [ ] توليد ملف PDF لأمر الشراء.

#### Frontend (Angular)
- [ ] شاشة طلبات الشراء (My Requests / Approvals).
- [ ] شاشة إنشاء أمر الشراء.
- [ ] شاشة متابعة أوامر الشراء.

---

## المرحلة 3: العمليات اللوجستية والتتبع (Logistics & Tracking)
**المدة المقدرة:** 4 أسابيع

### 3.1 استلام البضائع (Goods Receipt - GRN)
#### Backend (NestJS)
- [ ] إنشاء جداول `inv_goods_received_notes`, `inv_grn_items`.
- [ ] منطق التحقق من الكميات مقابل أمر الشراء.
- [ ] تحديث أرصدة المخزون عند الاستلام.
- [ ] دعم فحص الجودة عند الاستلام.

#### Frontend (Angular)
- [ ] شاشة إنشاء إشعار استلام (من أمر شراء).
- [ ] واجهة فحص الجودة.

### 3.2 التتبع التسلسلي (Serialized Tracking)
#### Backend (NestJS)
- [ ] إنشاء جداول `inv_item_serial_numbers`, `inv_meter_status_tracking`.
- [ ] منطق تتبع العدادات (Lifecycle: Warehouse -> Station -> Customer).
- [ ] تتبع الأختام والقواطع.

#### Frontend (Angular)
- [ ] شاشة مسح الباركود/الأرقام التسلسلية.
- [ ] شاشة تتبع حياة العداد (Timeline).

### 3.3 حركات المخزون (Inventory Movements)
#### Backend (NestJS)
- [ ] إنشاء جدول `inv_inventory_movements`.
- [ ] APIs للصرف، التحويل، والإرجاع.
- [ ] التحقق من توفر الرصيد.

#### Frontend (Angular)
- [ ] شاشة طلب صرف مواد.
- [ ] شاشة تحويل بين المستودعات.

---

## المرحلة 4: المالية والمطابقة (Financials)
**المدة المقدرة:** 3 أسابيع

### 4.1 الفواتير والمطابقة (Invoicing & Matching)
#### Backend (NestJS)
- [ ] إنشاء جداول `inv_purchase_invoices`, `inv_invoice_matching`.
- [ ] خوارزمية المطابقة الثلاثية (PO vs GRN vs Invoice).
- [ ] معالجة الفروقات والتسامح (Tolerance).

#### Frontend (Angular)
- [ ] شاشة تسجيل فاتورة مورد.
- [ ] واجهة المطابقة الثلاثية (Visual Matching).

### 4.2 المدفوعات (Payments)
#### Backend (NestJS)
- [ ] إنشاء جدول `inv_payment_vouchers`.
- [ ] التكامل مع النظام المالي (القيود المحاسبية).
- [ ] تحديث رصيد المورد.

#### Frontend (Angular)
- [ ] شاشة سندات الصرف.
- [ ] كشف حساب مورد.

---

## المرحلة 5: العمليات المتقدمة (Advanced Operations)
**المدة المقدرة:** 3 أسابيع

### 5.1 الجرد والتسويات (Stock Count)
#### Backend (NestJS)
- [ ] إنشاء جداول `inv_stock_counts`, `inv_inventory_adjustments`.
- [ ] منطق الجرد (كامل/جزئي/دوري).
- [ ] تسوية الفروقات وإنشاء القيود.

#### Frontend (Angular)
- [ ] شاشة جلسات الجرد.
- [ ] شاشة إدخال العد (Mobile Friendly).
- [ ] تقرير فروقات الجرد.

### 5.2 الإصلاح والمخزون التالف (Repair & Damaged)
#### Backend (NestJS)
- [ ] إنشاء جداول `inv_damaged_inventory`, `inv_repair_orders`.
- [ ] Workflow فحص التالف (إصلاح/تخريد).
- [ ] تتبع تكاليف الإصلاح.

#### Frontend (Angular)
- [ ] شاشة إدارة المخزون التالف.
- [ ] شاشة أوامر الإصلاح.

---

## المرحلة 6: التكامل والتقارير (Integration & Reporting)
**المدة المقدرة:** 2 أسبوع

### 6.1 التكامل مع المشاريع (Project Integration)
#### Backend (NestJS)
- [ ] ربط طلبات الصرف بالمشاريع وحزم العمل.
- [ ] تقارير استهلاك المواد للمشاريع.

### 6.2 التقارير والذكاء (Reports & BI)
#### Backend (NestJS)
- [ ] تقارير TCO (التكلفة الإجمالية للملكية).
- [ ] تقييم الموردين الآلي.
- [ ] تنبيهات إعادة الطلب (Reorder Alerts).

#### Frontend (Angular)
- [ ] لوحة تحكم المخزون (Dashboard).
- [ ] تقارير تحليلية (Charts).

---

## 🛠️ الجداول المطلوبة (Database Schema)

### 1. إدارة الأصناف والمخزون (Foundation)

```prisma
model inv_items {
  id            String   @id @default(uuid()) @db.Uuid
  code          String   @unique @db.VarChar(50)
  name          String   @db.VarChar(200)
  nameEn        String?  @map("name_en") @db.VarChar(200)
  description   String?  @db.Text
  categoryId    String   @map("category_id") @db.Uuid
  unitId        String   @map("unit_id") @db.Uuid
  barcode       String?  @db.VarChar(100)
  
  // Pricing
  purchasePrice Decimal? @map("purchase_price") @db.Decimal(15, 2)
  sellingPrice  Decimal? @map("selling_price") @db.Decimal(15, 2)
  lastPurchasePrice Decimal? @map("last_purchase_price") @db.Decimal(15, 2)
  averageCost   Decimal? @map("average_cost") @db.Decimal(15, 2)
  
  // Stock Control
  minimumStock  Decimal  @default(0) @map("minimum_stock") @db.Decimal(15, 3)
  maximumStock  Decimal? @map("maximum_stock") @db.Decimal(15, 3)
  reorderPoint  Decimal? @map("reorder_point") @db.Decimal(15, 3)
  reorderQuantity Decimal? @map("reorder_quantity") @db.Decimal(15, 3)
  
  // Accounting
  inventoryAccountId String? @map("inventory_account_id") @db.Uuid
  cogsAccountId      String? @map("cogs_account_id") @db.Uuid
  
  // Status & Flags
  isActive      Boolean  @default(true) @map("is_active")
  isStockable   Boolean  @default(true) @map("is_stockable")
  isPurchasable Boolean  @default(true) @map("is_purchasable")
  
  // Tracking
  trackSerial   Boolean  @default(false) @map("track_serial")
  trackBatch    Boolean  @default(false) @map("track_batch")
  trackExpiry   Boolean  @default(false) @map("track_expiry")
  
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")

  category      inv_categories @relation(fields: [categoryId], references: [id])
  unit          inv_units      @relation(fields: [unitId], references: [id])
  inventory     inv_inventory[]
  movements     inv_inventory_movements[]
  
  @@map("inv_items")
}

model inv_categories {
  id          String   @id @default(uuid()) @db.Uuid
  code        String   @unique @db.VarChar(20)
  name        String   @db.VarChar(100)
  parentId    String?  @map("parent_id") @db.Uuid
  level       Int      @default(1)
  path        String?  @db.VarChar(500)
  description String?  @db.Text
  isActive    Boolean  @default(true) @map("is_active")
  createdAt   DateTime @default(now()) @map("created_at")

  parent      inv_categories?  @relation("CategoryHierarchy", fields: [parentId], references: [id])
  children    inv_categories[] @relation("CategoryHierarchy")
  items       inv_items[]
  
  @@map("inv_categories")
}

model inv_units {
  id               String   @id @default(uuid()) @db.Uuid
  code             String   @unique @db.VarChar(20)
  name             String   @db.VarChar(50)
  nameEn           String?  @map("name_en") @db.VarChar(50)
  baseUnitId       String?  @map("base_unit_id") @db.Uuid
  conversionFactor Decimal  @default(1) @map("conversion_factor") @db.Decimal(15, 6)
  isBase           Boolean  @default(true) @map("is_base")
  createdAt        DateTime @default(now()) @map("created_at")

  baseUnit         inv_units?  @relation("UnitHierarchy", fields: [baseUnitId], references: [id])
  derivedUnits     inv_units[] @relation("UnitHierarchy")
  items            inv_items[]
  
  @@map("inv_units")
}

model inv_warehouses {
  id                 String   @id @default(uuid()) @db.Uuid
  code               String   @unique @db.VarChar(20)
  name               String   @db.VarChar(100)
  type               String?  @db.VarChar(50) // main, sub, transit, quarantine
  location           String?  @db.VarChar(200)
  address            String?  @db.Text
  managerId          String?  @map("manager_id") @db.Uuid
  stockCondition     String?  @default("new") @map("stock_condition") @db.VarChar(50) // new, used, damaged
  
  allowNegative      Boolean  @default(false) @map("allow_negative")
  isActive           Boolean  @default(true) @map("is_active")
  inventoryAccountId String?  @map("inventory_account_id") @db.Uuid
  
  createdAt          DateTime @default(now()) @map("created_at")
  updatedAt          DateTime @updatedAt @map("updated_at")

  storageLocations   inv_storage_locations[]
  inventory          inv_inventory[]
  movementsFrom      inv_inventory_movements[] @relation("MovementFrom")
  movementsTo        inv_inventory_movements[] @relation("MovementTo")
  
  @@map("inv_warehouses")
}

model inv_storage_locations {
  id          String   @id @default(uuid()) @db.Uuid
  warehouseId String   @map("warehouse_id") @db.Uuid
  code        String   @db.VarChar(50)
  name        String?  @db.VarChar(100)
  zone        String?  @db.VarChar(50)
  rack        String?  @db.VarChar(50)
  shelf       String?  @db.VarChar(50)
  bin         String?  @db.VarChar(50)
  capacity    Decimal? @db.Decimal(15, 3)
  isActive    Boolean  @default(true) @map("is_active")
  createdAt   DateTime @default(now()) @map("created_at")

  warehouse   inv_warehouses @relation(fields: [warehouseId], references: [id])
  inventory   inv_inventory[]
  
  @@map("inv_storage_locations")
}

model inv_inventory {
  id               String   @id @default(uuid()) @db.Uuid
  itemId           String   @map("item_id") @db.Uuid
  warehouseId      String   @map("warehouse_id") @db.Uuid
  locationId       String?  @map("location_id") @db.Uuid
  
  quantity         Decimal  @default(0) @db.Decimal(15, 3)
  reservedQuantity Decimal  @default(0) @map("reserved_quantity") @db.Decimal(15, 3)
  // availableQuantity is calculated: quantity - reservedQuantity
  
  batchNumber      String?  @map("batch_number") @db.VarChar(100)
  serialNumber     String?  @map("serial_number") @db.VarChar(100)
  expiryDate       DateTime? @map("expiry_date") @db.Date
  
  unitCost         Decimal? @map("unit_cost") @db.Decimal(15, 4)
  totalCost        Decimal? @map("total_cost") @db.Decimal(15, 2)
  
  lastMovementDate DateTime? @map("last_movement_date")
  createdAt        DateTime @default(now()) @map("created_at")
  updatedAt        DateTime @updatedAt @map("updated_at")

  item             inv_items @relation(fields: [itemId], references: [id])
  warehouse        inv_warehouses @relation(fields: [warehouseId], references: [id])
  location         inv_storage_locations? @relation(fields: [locationId], references: [id])
  
  @@unique([itemId, warehouseId, locationId, batchNumber, serialNumber])
  @@map("inv_inventory")
}

model inv_inventory_movements {
  id              String   @id @default(uuid()) @db.Uuid
  movementNumber  String   @unique @map("movement_number") @db.VarChar(50)
  movementDate    DateTime @map("movement_date")
  movementType    String   @map("movement_type") @db.VarChar(50) // in, out, transfer, adjustment
  
  itemId          String   @map("item_id") @db.Uuid
  fromWarehouseId String?  @map("from_warehouse_id") @db.Uuid
  toWarehouseId   String?  @map("to_warehouse_id") @db.Uuid
  fromLocationId  String?  @map("from_location_id") @db.Uuid
  toLocationId    String?  @map("to_location_id") @db.Uuid
  
  quantity        Decimal  @db.Decimal(15, 3)
  unitCost        Decimal? @map("unit_cost") @db.Decimal(15, 4)
  totalCost       Decimal? @map("total_cost") @db.Decimal(15, 2)
  
  referenceType   String?  @map("reference_type") @db.VarChar(50)
  referenceId     String?  @map("reference_id") @db.Uuid
  
  batchNumber     String?  @map("batch_number") @db.VarChar(100)
  serialNumber    String?  @map("serial_number") @db.VarChar(100)
  
  notes           String?  @db.Text
  createdBy       String?  @map("created_by") @db.Uuid
  createdAt       DateTime @default(now()) @map("created_at")

  item            inv_items @relation(fields: [itemId], references: [id])
  fromWarehouse   inv_warehouses? @relation("MovementFrom", fields: [fromWarehouseId], references: [id])
  toWarehouse     inv_warehouses? @relation("MovementTo", fields: [toWarehouseId], references: [id])
  
  @@map("inv_inventory_movements")
}

### 2. الموردين والمشتريات (Procurement)

model inv_suppliers {
  id                String   @id @default(uuid()) @db.Uuid
  code              String   @unique @db.VarChar(20)
  name              String   @db.VarChar(200)
  nameEn            String?  @map("name_en") @db.VarChar(200)
  type              String?  @db.VarChar(50) // materials, services, equipment
  
  phone             String?  @db.VarChar(20)
  mobile            String?  @db.VarChar(20)
  email             String?  @db.VarChar(100)
  website           String?  @db.VarChar(200)
  address           String?  @db.Text
  city              String?  @db.VarChar(100)
  country           String?  @db.VarChar(100)
  
  taxNumber         String?  @map("tax_number") @db.VarChar(50)
  commercialRegister String? @map("commercial_register") @db.VarChar(50)
  
  paymentTerms      String?  @map("payment_terms") @db.VarChar(50)
  creditLimit       Decimal? @map("credit_limit") @db.Decimal(15, 2)
  currency          String   @default("YER") @db.VarChar(10)
  
  rating            Decimal? @db.Decimal(3, 2)
  isApproved        Boolean  @default(false) @map("is_approved")
  isBlacklisted     Boolean  @default(false) @map("is_blacklisted")
  accountId         String?  @map("account_id") @db.Uuid
  status            String   @default("active") @db.VarChar(20)
  
  createdAt         DateTime @default(now()) @map("created_at")
  updatedAt         DateTime @updatedAt @map("updated_at")

  purchaseOrders    inv_purchase_orders[]
  quotations        inv_supplier_quotations[]
  
  @@map("inv_suppliers")
}

model inv_purchase_requests {
  id              String   @id @default(uuid()) @db.Uuid
  requestNumber   String   @unique @map("request_number") @db.VarChar(50)
  requestDate     DateTime @map("request_date") @db.Date
  
  departmentId    String?  @map("department_id") @db.Uuid
  requestedBy     String?  @map("requested_by") @db.Uuid
  priority        String   @default("normal") @db.VarChar(20)
  purpose         String?  @db.Text
  notes           String?  @db.Text
  status          String   @default("draft") @db.VarChar(20)
  
  approvedBy      String?  @map("approved_by") @db.Uuid
  approvedAt      DateTime? @map("approved_at")
  rejectionReason String?  @map("rejection_reason") @db.Text
  
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")

  items           inv_purchase_request_items[]
  purchaseOrders  inv_purchase_orders[]
  
  @@map("inv_purchase_requests")
}

model inv_purchase_request_items {
  id              String   @id @default(uuid()) @db.Uuid
  requestId       String   @map("request_id") @db.Uuid
  itemId          String   @map("item_id") @db.Uuid
  quantity        Decimal  @db.Decimal(15, 3)
  unitId          String?  @map("unit_id") @db.Uuid
  estimatedPrice  Decimal? @map("estimated_price") @db.Decimal(15, 2)
  specifications  String?  @db.Text
  preferredSupplierId String? @map("preferred_supplier_id") @db.Uuid
  requiredDate    DateTime? @map("required_date") @db.Date
  notes           String?  @db.Text
  createdAt       DateTime @default(now()) @map("created_at")

  request         inv_purchase_requests @relation(fields: [requestId], references: [id])
  item            inv_items @relation(fields: [itemId], references: [id])
  
  @@map("inv_purchase_request_items")
}

model inv_supplier_quotations {
  id                String   @id @default(uuid()) @db.Uuid
  quotationNumber   String?  @map("quotation_number") @db.VarChar(50)
  supplierId        String   @map("supplier_id") @db.Uuid
  quotationDate     DateTime? @map("quotation_date") @db.Date
  validityDate      DateTime? @map("validity_date") @db.Date
  totalAmount       Decimal? @map("total_amount") @db.Decimal(15, 2)
  currency          String   @default("YER") @db.VarChar(10)
  status            String   @default("received") @db.VarChar(20)
  createdAt         DateTime @default(now()) @map("created_at")

  supplier          inv_suppliers @relation(fields: [supplierId], references: [id])
  purchaseOrders    inv_purchase_orders[]
  
  @@map("inv_supplier_quotations")
}

model inv_purchase_orders {
  id                String   @id @default(uuid()) @db.Uuid
  orderNumber       String   @unique @map("order_number") @db.VarChar(50)
  orderDate         DateTime @map("order_date") @db.Date
  
  supplierId        String   @map("supplier_id") @db.Uuid
  purchaseRequestId String?  @map("purchase_request_id") @db.Uuid
  quotationId       String?  @map("quotation_id") @db.Uuid
  
  subtotal          Decimal? @db.Decimal(15, 2)
  taxAmount         Decimal? @map("tax_amount") @db.Decimal(15, 2)
  discountAmount    Decimal? @map("discount_amount") @db.Decimal(15, 2)
  totalAmount       Decimal? @map("total_amount") @db.Decimal(15, 2)
  currency          String   @default("YER") @db.VarChar(10)
  
  paymentTerms      String?  @map("payment_terms") @db.VarChar(50)
  deliveryTerms     String?  @map("delivery_terms") @db.Text
  expectedDelivery  DateTime? @map("expected_delivery") @db.Date
  warehouseId       String?  @map("warehouse_id") @db.Uuid
  
  status            String   @default("draft") @db.VarChar(20)
  notes             String?  @db.Text
  
  createdBy         String?  @map("created_by") @db.Uuid
  approvedBy        String?  @map("approved_by") @db.Uuid
  approvedAt        DateTime? @map("approved_at")
  
  createdAt         DateTime @default(now()) @map("created_at")
  updatedAt         DateTime @updatedAt @map("updated_at")

  supplier          inv_suppliers @relation(fields: [supplierId], references: [id])
  purchaseRequest   inv_purchase_requests? @relation(fields: [purchaseRequestId], references: [id])
  quotation         inv_supplier_quotations? @relation(fields: [quotationId], references: [id])
  items             inv_purchase_order_items[]
  goodsReceivedNotes inv_goods_received_notes[]
  invoices          inv_purchase_invoices[]
  
  @@map("inv_purchase_orders")
}

model inv_purchase_order_items {
  id              String   @id @default(uuid()) @db.Uuid
  orderId         String   @map("order_id") @db.Uuid
  itemId          String   @map("item_id") @db.Uuid
  
  quantity        Decimal  @db.Decimal(15, 3)
  unitId          String?  @map("unit_id") @db.Uuid
  unitPrice       Decimal  @map("unit_price") @db.Decimal(15, 4)
  
  discountPercent Decimal? @default(0) @map("discount_percent") @db.Decimal(5, 2)
  discountAmount  Decimal? @default(0) @map("discount_amount") @db.Decimal(15, 2)
  taxPercent      Decimal? @default(0) @map("tax_percent") @db.Decimal(5, 2)
  taxAmount       Decimal? @default(0) @map("tax_amount") @db.Decimal(15, 2)
  totalAmount     Decimal? @map("total_amount") @db.Decimal(15, 2)
  
  receivedQuantity Decimal @default(0) @map("received_quantity") @db.Decimal(15, 3)
  // remainingQuantity is calculated
  
  notes           String?  @db.Text
  createdAt       DateTime @default(now()) @map("created_at")

  order           inv_purchase_orders @relation(fields: [orderId], references: [id])
  item            inv_items @relation(fields: [itemId], references: [id])
  grnItems        inv_grn_items[]
  
  @@map("inv_purchase_order_items")
}

### 3. العمليات اللوجستية (Logistics)

model inv_goods_received_notes {
  id              String   @id @default(uuid()) @db.Uuid
  grnNumber       String   @unique @map("grn_number") @db.VarChar(50)
  grnDate         DateTime @map("grn_date") @db.Date
  
  purchaseOrderId String?  @map("purchase_order_id") @db.Uuid
  supplierId      String?  @map("supplier_id") @db.Uuid
  warehouseId     String?  @map("warehouse_id") @db.Uuid
  
  deliveryNoteNumber String? @map("delivery_note_number") @db.VarChar(100)
  invoiceNumber   String?  @map("invoice_number") @db.VarChar(100)
  
  status          String   @default("draft") @db.VarChar(20)
  notes           String?  @db.Text
  
  receivedBy      String?  @map("received_by") @db.Uuid
  inspectedBy     String?  @map("inspected_by") @db.Uuid
  inspectedAt     DateTime? @map("inspected_at")
  
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")

  purchaseOrder   inv_purchase_orders? @relation(fields: [purchaseOrderId], references: [id])
  items           inv_grn_items[]
  invoices        inv_purchase_invoices[]
  
  @@map("inv_goods_received_notes")
}

model inv_grn_items {
  id              String   @id @default(uuid()) @db.Uuid
  grnId           String   @map("grn_id") @db.Uuid
  poItemId        String?  @map("po_item_id") @db.Uuid
  itemId          String   @map("item_id") @db.Uuid
  
  orderedQuantity Decimal? @map("ordered_quantity") @db.Decimal(15, 3)
  receivedQuantity Decimal @map("received_quantity") @db.Decimal(15, 3)
  acceptedQuantity Decimal? @map("accepted_quantity") @db.Decimal(15, 3)
  rejectedQuantity Decimal? @default(0) @map("rejected_quantity") @db.Decimal(15, 3)
  
  unitId          String?  @map("unit_id") @db.Uuid
  unitCost        Decimal? @map("unit_cost") @db.Decimal(15, 4)
  
  batchNumber     String?  @map("batch_number") @db.VarChar(100)
  serialNumbers   String[] @map("serial_numbers") // Array of strings
  expiryDate      DateTime? @map("expiry_date") @db.Date
  
  inspectionStatus String? @map("inspection_status") @db.VarChar(20)
  rejectionReason String?  @map("rejection_reason") @db.Text
  locationId      String?  @map("location_id") @db.Uuid
  
  notes           String?  @db.Text
  createdAt       DateTime @default(now()) @map("created_at")

  grn             inv_goods_received_notes @relation(fields: [grnId], references: [id])
  poItem          inv_purchase_order_items? @relation(fields: [poItemId], references: [id])
  item            inv_items @relation(fields: [itemId], references: [id])
  
  @@map("inv_grn_items")
}

model inv_meter_status_tracking {
  id              String   @id @default(uuid()) @db.Uuid
  serialNumber    String   @unique @map("serial_number") @db.VarChar(100)
  itemId          String?  @map("item_id") @db.Uuid
  
  currentStatus   String   @default("in_main_warehouse") @map("current_status") @db.VarChar(50)
  
  currentWarehouseId String? @map("current_warehouse_id") @db.Uuid
  currentStationId   String? @map("current_station_id") @db.Uuid
  currentHolderId    String? @map("current_holder_id") @db.Uuid
  customerId         String? @map("customer_id") @db.Uuid
  
  receivedDate       DateTime? @map("received_date") @db.Date
  issuedToStationDate DateTime? @map("issued_to_station_date") @db.Date
  issuedToTechnicianDate DateTime? @map("issued_to_technician_date") @db.Date
  installationDate   DateTime? @map("installation_date") @db.Date
  
  purchaseOrderId    String? @map("purchase_order_id") @db.Uuid
  grnId              String? @map("grn_id") @db.Uuid
  
  notes              String? @db.Text
  createdAt          DateTime @default(now()) @map("created_at")
  updatedAt          DateTime @updatedAt @map("updated_at")
  
  @@map("inv_meter_status_tracking")
}

### 4. المالية (Financials)

model inv_purchase_invoices {
  id              String   @id @default(uuid()) @db.Uuid
  invoiceNumber   String   @unique @map("invoice_number") @db.VarChar(50)
  supplierInvoiceNumber String? @map("supplier_invoice_number") @db.VarChar(100)
  invoiceDate     DateTime @map("invoice_date") @db.Date
  dueDate         DateTime? @map("due_date") @db.Date
  
  supplierId      String?  @map("supplier_id") @db.Uuid
  purchaseOrderId String?  @map("purchase_order_id") @db.Uuid
  grnId           String?  @map("grn_id") @db.Uuid
  
  subtotal        Decimal? @db.Decimal(15, 2)
  taxAmount       Decimal? @map("tax_amount") @db.Decimal(15, 2)
  discountAmount  Decimal? @map("discount_amount") @db.Decimal(15, 2)
  totalAmount     Decimal? @map("total_amount") @db.Decimal(15, 2)
  paidAmount      Decimal? @default(0) @map("paid_amount") @db.Decimal(15, 2)
  
  currency        String   @default("YER") @db.VarChar(10)
  status          String   @default("draft") @db.VarChar(20)
  
  postedBy        String?  @map("posted_by") @db.Uuid
  postedAt        DateTime? @map("posted_at")
  
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")

  purchaseOrder   inv_purchase_orders? @relation(fields: [purchaseOrderId], references: [id])
  grn             inv_goods_received_notes? @relation(fields: [grnId], references: [id])
  payments        inv_supplier_payments[]
  
  @@map("inv_purchase_invoices")
}

model inv_supplier_payments {
  id              String   @id @default(uuid()) @db.Uuid
  paymentNumber   String   @unique @map("payment_number") @db.VarChar(50)
  paymentDate     DateTime @map("payment_date") @db.Date
  
  supplierId      String?  @map("supplier_id") @db.Uuid
  invoiceId       String?  @map("invoice_id") @db.Uuid
  
  amount          Decimal  @db.Decimal(15, 2)
  currency        String   @default("YER") @db.VarChar(10)
  
  paymentMethod   String?  @map("payment_method") @db.VarChar(50)
  referenceNumber String?  @map("reference_number") @db.VarChar(100)
  
  status          String   @default("pending") @db.VarChar(20)
  notes           String?  @db.Text
  
  createdBy       String?  @map("created_by") @db.Uuid
  createdAt       DateTime @default(now()) @map("created_at")

  invoice         inv_purchase_invoices? @relation(fields: [invoiceId], references: [id])
  
  @@map("inv_supplier_payments")
}

### 5. العمليات المتقدمة (Advanced)

model inv_stock_counts {
  id              String   @id @default(uuid()) @db.Uuid
  countNumber     String   @unique @map("count_number") @db.VarChar(50)
  countDate       DateTime @map("count_date") @db.Date
  
  warehouseId     String?  @map("warehouse_id") @db.Uuid
  countType       String?  @map("count_type") @db.VarChar(50)
  status          String   @default("draft") @db.VarChar(20)
  notes           String?  @db.Text
  
  createdBy       String?  @map("created_by") @db.Uuid
  approvedBy      String?  @map("approved_by") @db.Uuid
  approvedAt      DateTime? @map("approved_at")
  
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")

  items           inv_stock_count_items[]
  adjustments     inv_inventory_adjustments[]
  
  @@map("inv_stock_counts")
}

model inv_stock_count_items {
  id              String   @id @default(uuid()) @db.Uuid
  countId         String   @map("count_id") @db.Uuid
  itemId          String   @map("item_id") @db.Uuid
  locationId      String?  @map("location_id") @db.Uuid
  
  systemQuantity  Decimal? @map("system_quantity") @db.Decimal(15, 3)
  countedQuantity Decimal? @map("counted_quantity") @db.Decimal(15, 3)
  // variance is calculated
  
  batchNumber     String?  @map("batch_number") @db.VarChar(100)
  serialNumber    String?  @map("serial_number") @db.VarChar(100)
  
  notes           String?  @db.Text
  countedBy       String?  @map("counted_by") @db.Uuid
  countedAt       DateTime? @map("counted_at")
  createdAt       DateTime @default(now()) @map("created_at")

  count           inv_stock_counts @relation(fields: [countId], references: [id])
  item            inv_items @relation(fields: [itemId], references: [id])
  
  @@map("inv_stock_count_items")
}

model inv_inventory_adjustments {
  id              String   @id @default(uuid()) @db.Uuid
  adjustmentNumber String  @unique @map("adjustment_number") @db.VarChar(50)
  adjustmentDate  DateTime @map("adjustment_date") @db.Date
  
  warehouseId     String?  @map("warehouse_id") @db.Uuid
  stockCountId    String?  @map("stock_count_id") @db.Uuid
  
  adjustmentType  String?  @map("adjustment_type") @db.VarChar(50)
  reason          String?  @db.VarChar(200)
  totalValue      Decimal? @map("total_value") @db.Decimal(15, 2)
  status          String   @default("draft") @db.VarChar(20)
  
  createdBy       String?  @map("created_by") @db.Uuid
  approvedBy      String?  @map("approved_by") @db.Uuid
  approvedAt      DateTime? @map("approved_at")
  
  journalEntryId  String?  @map("journal_entry_id") @db.Uuid
  createdAt       DateTime @default(now()) @map("created_at")

  stockCount      inv_stock_counts? @relation(fields: [stockCountId], references: [id])
  
  @@map("inv_inventory_adjustments")
}

model inv_damaged_inventory {
  id              String   @id @default(uuid()) @db.Uuid
  componentType   String   @map("component_type") @db.VarChar(50)
  serialNumber    String?  @map("serial_number") @db.VarChar(100)
  
  sourceType      String?  @map("source_type") @db.VarChar(50)
  damageReason    String?  @map("damage_reason") @db.VarChar(200)
  damageDescription String? @map("damage_description") @db.Text
  damageDate      DateTime? @map("damage_date") @db.Date
  
  warehouseId     String?  @map("warehouse_id") @db.Uuid
  status          String   @default("pending_inspection") @db.VarChar(50)
  decision        String?  @db.VarChar(50)
  
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")
  
  @@map("inv_damaged_inventory")
}

model inv_repair_orders {
  id              String   @id @default(uuid()) @db.Uuid
  orderNumber     String   @unique @map("order_number") @db.VarChar(50)
  damagedItemId   String?  @map("damaged_item_id") @db.Uuid
  
  repairType      String?  @map("repair_type") @db.VarChar(50)
  estimatedCost   Decimal? @map("estimated_cost") @db.Decimal(15, 2)
  actualCost      Decimal? @map("actual_cost") @db.Decimal(15, 2)
  
  startDate       DateTime? @map("start_date") @db.Date
  status          String   @default("pending") @db.VarChar(50)
  
  createdAt       DateTime @default(now()) @map("created_at")
  
  @@map("inv_repair_orders")
}
```
