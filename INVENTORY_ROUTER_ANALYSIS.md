# Inventory Router Implementation Analysis

## Executive Summary

The current `inventory.router.ts` implements only **basic CRUD operations** for:
- Categories
- Items  
- Units
- Warehouses

However, the documentation (`06_نظام_المخزون_والمشتريات.md`) requires a **comprehensive inventory and procurement system** with many missing features.

## ✅ Currently Implemented

### 1. Categories (`inv_categories`)
- ✅ `create` - Create category
- ✅ `findAll` - List categories with pagination, search, filtering
- ✅ `findTree` - Get category tree
- ✅ `findOne` - Get single category
- ✅ `update` - Update category
- ✅ `remove` - Delete category (with validation)

### 2. Items (`inv_items`)
- ✅ `create` - Create item
- ✅ `findAll` - List items with pagination, search, filtering
- ✅ `findOne` - Get single item with inventory details
- ✅ `update` - Update item
- ✅ `remove` - Delete item
- ✅ `getLowStockItems` - Get items below minimum stock (⚠️ **BUG**: Query logic is incorrect)
- ✅ `getItemStock` - Get stock for specific item

### 3. Units (`inv_units`)
- ✅ `create` - Create unit
- ✅ `findAll` - List units with pagination, search, filtering
- ✅ `findBaseUnits` - Get base units only
- ✅ `findOne` - Get single unit
- ✅ `update` - Update unit
- ✅ `remove` - Delete unit (with validation)

### 4. Warehouses (`inv_warehouses`)
- ✅ `create` - Create warehouse
- ✅ `findAll` - List all warehouses
- ✅ `findOne` - Get single warehouse
- ✅ `update` - Update warehouse
- ✅ `remove` - Delete warehouse

---

## ❌ Missing Critical Features

### 1. Inventory Management Operations

#### Inventory Movements (`inv_inventory_movements`)
**Required APIs:**
- ❌ `GET /api/v1/inventory/movements` - List all movements
- ❌ `POST /api/v1/inventory/movements` - Create movement (in/out/transfer/adjustment)
- ❌ `GET /api/v1/inventory/movements/:id` - Get movement details
- ❌ `GET /api/v1/inventory/movements/item/:itemId` - Movements for specific item
- ❌ `GET /api/v1/inventory/movements/warehouse/:warehouseId` - Movements for warehouse

**Movement Types Required:**
- `in` - Stock receipt
- `out` - Stock issue
- `transfer` - Transfer between warehouses
- `adjustment` - Stock adjustment

#### Inventory Adjustments (`inv_inventory_adjustments`)
**Required APIs:**
- ❌ `POST /api/v1/inventory/adjust` - Create adjustment
- ❌ `GET /api/v1/inventory/adjustments` - List adjustments
- ❌ `GET /api/v1/inventory/adjustments/:id` - Get adjustment details
- ❌ `POST /api/v1/inventory/adjustments/:id/approve` - Approve adjustment

#### Inventory Transfers
**Required APIs:**
- ❌ `POST /api/v1/inventory/transfer` - Transfer between warehouses
- ❌ `GET /api/v1/inventory/transfers` - List transfers
- ❌ `GET /api/v1/inventory/transfers/:id` - Get transfer details

#### Storage Locations (`inv_storage_locations`)
**Required APIs:**
- ❌ `GET /api/v1/storage-locations` - List locations
- ❌ `POST /api/v1/storage-locations` - Create location
- ❌ `GET /api/v1/storage-locations/warehouse/:warehouseId` - Locations by warehouse
- ❌ `PUT /api/v1/storage-locations/:id` - Update location
- ❌ `DELETE /api/v1/storage-locations/:id` - Delete location

#### Inventory Status Queries
**Required APIs:**
- ❌ `GET /api/v1/inventory` - Overall inventory status
- ❌ `GET /api/v1/inventory/warehouse/:id` - Inventory by warehouse
- ❌ `GET /api/v1/inventory/used` - Used inventory
- ❌ `GET /api/v1/inventory/damaged` - Damaged inventory
- ❌ `POST /api/v1/inventory/return` - Return item
- ❌ `PUT /api/v1/inventory/:id/condition` - Change item condition
- ❌ `POST /api/v1/inventory/transfer-condition` - Transfer between condition warehouses

---

### 2. Suppliers Management (`inv_suppliers`)

**Required APIs:**
- ❌ `GET /api/v1/suppliers` - List suppliers
- ❌ `POST /api/v1/suppliers` - Create supplier
- ❌ `GET /api/v1/suppliers/:id` - Get supplier details
- ❌ `PUT /api/v1/suppliers/:id` - Update supplier
- ❌ `DELETE /api/v1/suppliers/:id` - Delete supplier
- ❌ `GET /api/v1/suppliers/:id/orders` - Supplier orders
- ❌ `GET /api/v1/suppliers/:id/invoices` - Supplier invoices
- ❌ `POST /api/v1/suppliers/:id/rate` - Rate supplier

---

### 3. Purchase Requests (`inv_purchase_requests`)

**Required APIs:**
- ❌ `GET /api/v1/purchase-requests` - List purchase requests
- ❌ `POST /api/v1/purchase-requests` - Create purchase request
- ❌ `GET /api/v1/purchase-requests/:id` - Get request details
- ❌ `PUT /api/v1/purchase-requests/:id` - Update request
- ❌ `PUT /api/v1/purchase-requests/:id/approve` - Approve request
- ❌ `PUT /api/v1/purchase-requests/:id/reject` - Reject request

---

### 4. Purchase Orders (`inv_purchase_orders`)

**Required APIs:**
- ❌ `GET /api/v1/purchase-orders` - List purchase orders
- ❌ `POST /api/v1/purchase-orders` - Create purchase order
- ❌ `GET /api/v1/purchase-orders/:id` - Get order details
- ❌ `PUT /api/v1/purchase-orders/:id` - Update order
- ❌ `POST /api/v1/purchase-orders/:id/approve` - Approve order
- ❌ `POST /api/v1/purchase-orders/:id/cancel` - Cancel order

---

### 5. Goods Receipt Notes (GRN) (`inv_goods_received_notes`)

**Required APIs:**
- ❌ `POST /api/v1/grn` - Create GRN
- ❌ `GET /api/v1/grn` - List GRNs
- ❌ `GET /api/v1/grn/:id` - Get GRN details
- ❌ `PUT /api/v1/grn/:id` - Update GRN
- ❌ `POST /api/v1/grn/:id/complete` - Complete GRN
- ❌ `POST /api/v1/grn/:id/inspect` - Inspect received items

---

### 6. Purchase Invoices (`inv_purchase_invoices`)

**Required APIs:**
- ❌ `GET /api/v1/purchase-invoices` - List invoices
- ❌ `POST /api/v1/purchase-invoices` - Create invoice
- ❌ `GET /api/v1/purchase-invoices/:id` - Get invoice details
- ❌ `PUT /api/v1/purchase-invoices/:id` - Update invoice
- ❌ `POST /api/v1/purchase-invoices/:id/post` - Post invoice to accounting

---

### 7. Supplier Payments (`inv_supplier_payments`)

**Required APIs:**
- ❌ `POST /api/v1/supplier-payments` - Record payment
- ❌ `GET /api/v1/supplier-payments` - List payments
- ❌ `GET /api/v1/supplier-payments/:id` - Get payment details
- ❌ `GET /api/v1/supplier-payments/invoice/:invoiceId` - Payments for invoice

---

### 8. Stock Counts (`inv_stock_counts`)

**Required APIs:**
- ❌ `GET /api/v1/stock-counts` - List stock counts
- ❌ `POST /api/v1/stock-counts` - Start new count
- ❌ `GET /api/v1/stock-counts/:id` - Get count details
- ❌ `PUT /api/v1/stock-counts/:id/items` - Record counted items
- ❌ `POST /api/v1/stock-counts/:id/approve` - Approve count
- ❌ `GET /api/v1/stock-counts/:id/variance` - Get variances

---

### 9. Damaged Inventory (`inv_damaged_inventory`)

**Required APIs:**
- ❌ `GET /api/v1/damaged-inventory` - List damaged items
- ❌ `POST /api/v1/damaged-inventory` - Record damaged item
- ❌ `GET /api/v1/damaged-inventory/:id` - Get damaged item details
- ❌ `PUT /api/v1/damaged-inventory/:id/evaluate` - Evaluate item
- ❌ `PUT /api/v1/damaged-inventory/:id/decision` - Make decision (repair/dispose)
- ❌ `GET /api/v1/damaged-inventory/report` - Damaged inventory report

---

### 10. Meter Status Tracking (`inv_meter_status_tracking`)

**Required APIs:**
- ❌ `GET /api/v1/meters/track/:serial` - Track meter by serial
- ❌ `GET /api/v1/meters/status/:status` - Meters by status
- ❌ `GET /api/v1/meters/location/:type/:id` - Meters in location
- ❌ `GET /api/v1/meters/:id/history` - Meter movement history
- ❌ `POST /api/v1/meters/scan` - Scan meter barcode
- ❌ `POST /api/v1/meters/:id/update-status` - Update meter status

---

### 11. Supplier Quotations (`inv_supplier_quotations`)

**Required APIs:**
- ❌ `GET /api/v1/quotations` - List quotations
- ❌ `POST /api/v1/quotations` - Create quotation
- ❌ `GET /api/v1/quotations/:id` - Get quotation details
- ❌ `PUT /api/v1/quotations/:id` - Update quotation
- ❌ `POST /api/v1/quotations/:id/compare` - Compare quotations

---

## 🐛 Known Issues in Current Implementation

### 1. `getLowStockItems` Query Bug
**Location:** Line 244-261

**Problem:**
```typescript
inventory: {
  some: {
    quantity: { lte: (ctx.prisma as any).inv_items.fields.minimumStock },
  },
}
```

This query is incorrect. It's trying to compare `quantity` with a field reference, which won't work. It should compare with the item's `minimumStock` field.

**Correct Implementation:**
```typescript
getLowStockItems: publicProcedure.query(async ({ ctx }) => {
  const items = await (ctx.prisma as any).inv_items.findMany({
    where: {
      isActive: true,
      isStockable: true,
    },
    include: {
      category: true,
      unit: true,
      inventory: { include: { warehouse: true } },
    },
  });

  // Filter items where total inventory <= minimumStock
  return items.filter(item => {
    const totalStock = item.inventory.reduce((sum, inv) => 
      sum + Number(inv.quantity), 0
    );
    return totalStock <= Number(item.minimumStock);
  });
}),
```

---

## 📊 Implementation Coverage

| Category | Implemented | Required | Coverage |
|----------|------------|----------|----------|
| Categories | 6 | 6 | ✅ 100% |
| Items | 7 | 8+ | ⚠️ ~80% |
| Units | 6 | 6 | ✅ 100% |
| Warehouses | 5 | 5+ | ⚠️ ~80% |
| Inventory Movements | 0 | 10+ | ❌ 0% |
| Inventory Adjustments | 0 | 5+ | ❌ 0% |
| Storage Locations | 0 | 6+ | ❌ 0% |
| Suppliers | 0 | 8+ | ❌ 0% |
| Purchase Requests | 0 | 6+ | ❌ 0% |
| Purchase Orders | 0 | 6+ | ❌ 0% |
| GRN | 0 | 6+ | ❌ 0% |
| Purchase Invoices | 0 | 5+ | ❌ 0% |
| Supplier Payments | 0 | 4+ | ❌ 0% |
| Stock Counts | 0 | 6+ | ❌ 0% |
| Damaged Inventory | 0 | 6+ | ❌ 0% |
| Meter Tracking | 0 | 6+ | ❌ 0% |
| **TOTAL** | **24** | **100+** | **~20%** |

---

## 🎯 Priority Recommendations

### High Priority (Core Functionality)
1. **Inventory Movements** - Essential for tracking stock changes
2. **Inventory Transfers** - Required for warehouse operations
3. **Inventory Adjustments** - Needed for stock corrections
4. **Storage Locations** - Required for detailed inventory tracking
5. **Suppliers Management** - Foundation for procurement

### Medium Priority (Procurement Cycle)
6. **Purchase Requests** - Start of procurement process
7. **Purchase Orders** - Core procurement document
8. **GRN (Goods Receipt)** - Required for receiving stock
9. **Purchase Invoices** - Financial integration
10. **Supplier Payments** - Complete procurement cycle

### Lower Priority (Advanced Features)
11. **Stock Counts** - Periodic inventory verification
12. **Damaged Inventory** - Specialized tracking
13. **Meter Status Tracking** - Specialized for meters
14. **Supplier Quotations** - Comparison and selection

---

## 📝 Next Steps

1. **Fix the `getLowStockItems` bug** immediately
2. **Implement Inventory Movements** - Critical for any inventory operations
3. **Add Storage Locations** - Required for proper inventory management
4. **Implement Suppliers** - Foundation for procurement
5. **Build Procurement Cycle** - Purchase Requests → Orders → GRN → Invoices → Payments
6. **Add Stock Counts** - For periodic verification
7. **Implement Advanced Features** - Damaged inventory, meter tracking, etc.

---

## 🔗 Related Documentation

- Full system documentation: `sys-doc/06_نظام_المخزون_والمشتريات.md`
- Prisma schema: `prisma/schema.prisma`
- Current router: `apps/api/src/app/trpc/routers/inventory.router.ts`

