# Branch Scope Requirements - Features, Entities & Screens

## Overview
This document lists all features, entities, and screens that **MUST** be filtered by branch scope when a branch is selected in the context.

## Branch Scope Principle
- **Business Level**: When no branch is selected, show all data for the business
- **Branch Level**: When a branch is selected, filter data to show only that branch's data
- **Stations**: Stations belong to branches, so station-scoped data is implicitly branch-scoped

---

## ✅ Entities Currently Branch-Scoped (Already Implemented)

### 1. **Stations** (`CoreStation`)
- **Status**: ✅ Has `branchId` field
- **Scope**: Branch-level (optional - can be business-level)
- **Screens**:
  - Station List (`/organization/stations`)
  - Station Dashboard (`/organization/station-dashboard`)
  - Station Detail (`/assets/station-detail`)
  - Stations Map (`/organization/stations-map`)

### 2. **Warehouses** (`inv_warehouses`)
- **Status**: ✅ Has `branchId` field (just fixed)
- **Scope**: Branch-level (optional - can be business-level)
- **Screens**:
  - Warehouses List (`/inventory/warehouses`)
  - Storage Locations (filtered by warehouse → branch)

---

## 🔴 Entities That MUST Be Branch-Scoped (Need Implementation)

### 1. **Inventory Operations** (Branch-Specific Inventory)

#### 1.1 Inventory Items (`inv_items`)
- **Current**: Business-scoped only
- **Required**: Should filter by branch when branch selected
- **Reason**: Different branches may have different item catalogs
- **Screens**:
  - Items List (`/inventory/items`)
  - Categories Tree (`/inventory/categories`)
  - Inventory Dashboard (`/inventory`)

#### 1.2 Inventory Stock (`inv_inventory`)
- **Current**: Warehouse-scoped (which can be branch-scoped)
- **Required**: ✅ Already branch-scoped through warehouses
- **Screens**:
  - Inventory Movements (`/inventory/movements`)
  - Stock Counts (`/inventory/stock-counts`)
  - Adjustments (`/inventory/adjustments`)
  - Transfers (`/inventory/transfers`)

#### 1.3 Inventory Movements (`inv_inventory_movements`)
- **Current**: Warehouse-scoped
- **Required**: ✅ Already branch-scoped through warehouses
- **Screens**:
  - Inventory Movements (`/inventory/movements`)
  - Transfers (`/inventory/transfers`)

#### 1.4 Purchase Operations
- **Purchase Requests** (`inv_purchase_requests`)
  - **Required**: Should be branch-scoped
  - **Screen**: Purchase Requests (`/inventory/purchase-requests`)
  
- **Purchase Orders** (`inv_purchase_orders`)
  - **Required**: Should be branch-scoped
  - **Screen**: Purchase Orders (`/inventory/purchase-orders`)
  
- **GRN (Goods Receipt Notes)** (`inv_grn`)
  - **Required**: Should be branch-scoped
  - **Screen**: GRN (`/inventory/grn`)
  
- **Purchase Invoices** (`inv_purchase_invoices`)
  - **Required**: Should be branch-scoped
  - **Screen**: Purchase Invoices (`/inventory/purchase-invoices`)

#### 1.5 Suppliers (`inv_suppliers`)
- **Current**: Business-scoped
- **Required**: Should filter by branch when branch selected
- **Reason**: Different branches may work with different suppliers
- **Screens**:
  - Suppliers List (`/inventory/suppliers`)
  - Supplier Payments (`/inventory/supplier-payments`)
  - Supplier Enhancements (`/inventory/supplier-enhancements/:id`)

#### 1.6 Meter Tracking (`inv_meter_tracking`)
- **Current**: Business-scoped
- **Required**: Should be branch-scoped
- **Reason**: Meters are installed at stations (which belong to branches)
- **Screen**: Meter Tracking (`/inventory/meter-tracking`)

### 2. **Operations & Field Work** (Branch-Specific Operations)

#### 2.1 Collectors (`CoreCollector`)
- **Current**: Business-scoped
- **Required**: Should be branch-scoped
- **Reason**: Collectors work in specific branches
- **Screens**:
  - Collection Cash Management (`/collection/collection-cash-management`)

#### 2.2 Collector Submissions (`CoreCollectorSubmission`)
- **Current**: Business-scoped
- **Required**: Should be branch-scoped
- **Reason**: Collections happen at branch level
- **Screens**:
  - Collection Cash Management (`/collection/collection-cash-management`)

#### 2.3 Cash Deposits (`CoreCashDeposit`)
- **Current**: Business-scoped (has stationId)
- **Required**: Should be branch-scoped (through station → branch)
- **Screens**:
  - Collection Cash Management (`/collection/collection-cash-management`)

#### 2.4 Payment Orders (`CorePaymentOrder`)
- **Current**: Business-scoped (has stationId)
- **Required**: Should be branch-scoped (through station → branch)
- **Screens**:
  - Payment Orders Management (`/payment-orders/payment-orders-management`)

### 3. **Assets & Maintenance** (Branch-Specific Assets)

#### 3.1 Assets (`CoreAsset`)
- **Current**: Business-scoped
- **Required**: Should be branch-scoped
- **Reason**: Assets are located at stations (which belong to branches)
- **Screens**:
  - Asset Registry (`/assets/asset-registry`)
  - Spare Parts Inventory (`/assets/spare-part-inventory`)

#### 3.2 Maintenance Requests (`CoreMaintenanceRequest`)
- **Current**: Business-scoped (has stationId)
- **Required**: Should be branch-scoped (through station → branch)
- **Screens**:
  - Maintenance Request List (`/assets/maintenance-request-list`)

#### 3.3 Work Orders (`CoreWorkOrder`)
- **Current**: Business-scoped (has stationId)
- **Required**: Should be branch-scoped (through station → branch)
- **Screens**:
  - (May need new screen or integrate with maintenance)

#### 3.4 Generators (`CoreGenerator`)
- **Current**: Business-scoped (has stationId)
- **Required**: Should be branch-scoped (through station → branch)
- **Screens**:
  - Station Detail (shows generators)

#### 3.5 Solar Stations (`CoreSolarStation`)
- **Current**: Business-scoped
- **Required**: Should be branch-scoped
- **Screens**:
  - Solar Station List (`/assets/solar-station-list`)

#### 3.6 Technicians (`CoreTechnician`)
- **Current**: Business-scoped
- **Required**: Should be branch-scoped
- **Reason**: Technicians are assigned to branches
- **Screens**:
  - (May need new screen)

#### 3.7 Contractors (`CoreContractor`)
- **Current**: Business-scoped
- **Required**: Should be branch-scoped
- **Reason**: Contractors work in specific branches
- **Screens**:
  - (May need new screen)

### 4. **Billing & Customers** (Branch-Specific Billing)

#### 4.1 Customers (`CoreCustomer`)
- **Current**: Business-scoped
- **Required**: Should filter by branch when branch selected
- **Reason**: Different branches serve different customers
- **Screens**:
  - Customer List (`/billing/customer-list`)
  - Subscription Wizard (`/billing/subscription-wizard`)

#### 4.2 Invoices (`CoreInvoice` - if exists)
- **Current**: Business-scoped
- **Required**: Should be branch-scoped
- **Screens**:
  - Invoices (`/billing/invoices`)

#### 4.3 Service Pricing (`CoreStationServicePricing`)
- **Current**: Station-scoped
- **Required**: ✅ Already branch-scoped (through station → branch)

### 5. **Financial Operations** (Branch-Specific Financial)

#### 5.1 Journal Entries (`CoreJournalEntry`)
- **Current**: Business-scoped (has stationId)
- **Required**: Should be branch-scoped (through station → branch)
- **Screens**:
  - Journal Entries List (`/accounting/journal-entries-list`)
  - Journal Entry Form (`/accounting/journal-entry-form`)

#### 5.2 Financial Custody (`CoreFinancialCustody`)
- **Current**: Business-scoped
- **Required**: Should be branch-scoped
- **Reason**: Custody is managed at branch level
- **Screens**:
  - Financial Custody Management (`/financial-custody/financial-custody-management`)

#### 5.3 Cost Centers (`CoreCostCenter`)
- **Current**: Business-scoped
- **Required**: Should be branch-scoped
- **Reason**: Cost centers are typically branch-level
- **Screens**:
  - Cost Centers Management (`/accounting/cost-centers-management`)

### 6. **Projects** (Branch-Specific Projects)

#### 6.1 Projects (`CoreProject`)
- **Current**: Business-scoped (has stationId)
- **Required**: Should be branch-scoped (through station → branch)
- **Screens**:
  - Project Dashboard (`/projects/project-dashboard`)
  - Gantt Chart (`/projects/gantt-chart`)
  - WBS Editor (`/projects/wbs-editor`)

---

## 📋 Implementation Priority

### High Priority (Core Operations)
1. ✅ **Warehouses** - Already implemented
2. ✅ **Stations** - Already has branchId
3. 🔴 **Inventory Stock & Movements** - Through warehouses (needs verification)
4. 🔴 **Purchase Operations** - Critical for branch operations
5. 🔴 **Collectors & Collections** - Core revenue operations
6. 🔴 **Customers & Billing** - Branch-specific customer base

### Medium Priority (Supporting Operations)
7. 🔴 **Assets & Maintenance** - Through stations
8. 🔴 **Journal Entries** - Through stations
9. 🔴 **Financial Custody** - Branch-level management
10. 🔴 **Cost Centers** - Branch-level cost tracking

### Low Priority (Administrative)
11. 🔴 **Projects** - Through stations
12. 🔴 **Suppliers** - May be shared across branches
13. 🔴 **Technicians/Contractors** - May be shared

---

## 🔧 Implementation Pattern

### Backend Pattern
```typescript
// In router files
findAll: publicProcedure
  .input(z.object({ 
    businessId: z.string().optional(), 
    branchId: z.string().optional() 
  }).optional())
  .query(async ({ input, ctx }) => {
    const prisma = ctx.prisma as any;
    const businessId = input?.businessId || await getBusinessId(prisma, ctx.user?.id);
    
    const where: any = { businessId };
    if (input?.branchId) {
      where.branchId = input.branchId;
      // OR for station-based entities:
      // where.station = { branchId: input.branchId };
    }
    
    return prisma.modelName.findMany({ where });
  })
```

### Frontend Pattern
```typescript
// In component files
async loadData() {
  const businessId = this.contextService.getCurrentBusinessId();
  const branchId = this.contextService.getCurrentBranchId();
  
  const result = await this.trpc.client.module.entity.findAll.query({
    businessId: businessId || undefined,
    branchId: branchId || undefined, // Filter by branch if selected
  });
}
```

---

## 📊 Summary Table

| Entity/Feature | Current Scope | Required Scope | Priority | Status |
|---------------|---------------|----------------|----------|--------|
| Stations | Business | Branch | High | ✅ Has branchId |
| Warehouses | Business | Branch | High | ✅ Has branchId |
| Inventory Items | Business | Branch | High | 🔴 Needs branchId |
| Inventory Stock | Warehouse | Branch (via warehouse) | High | ✅ Indirect |
| Purchase Orders | Business | Branch | High | 🔴 Needs branchId |
| Purchase Requests | Business | Branch | High | 🔴 Needs branchId |
| GRN | Business | Branch | High | 🔴 Needs branchId |
| Suppliers | Business | Branch | Medium | 🔴 Needs branchId |
| Collectors | Business | Branch | High | 🔴 Needs branchId |
| Collector Submissions | Business | Branch | High | 🔴 Needs branchId |
| Cash Deposits | Business (via station) | Branch (via station) | High | ✅ Indirect |
| Payment Orders | Business (via station) | Branch (via station) | High | ✅ Indirect |
| Customers | Business | Branch | High | 🔴 Needs branchId |
| Assets | Business | Branch (via station) | Medium | ✅ Indirect |
| Maintenance Requests | Business (via station) | Branch (via station) | Medium | ✅ Indirect |
| Journal Entries | Business (via station) | Branch (via station) | Medium | ✅ Indirect |
| Financial Custody | Business | Branch | Medium | 🔴 Needs branchId |
| Cost Centers | Business | Branch | Medium | 🔴 Needs branchId |
| Projects | Business (via station) | Branch (via station) | Low | ✅ Indirect |
| Technicians | Business | Branch | Low | 🔴 Needs branchId |
| Contractors | Business | Branch | Low | 🔴 Needs branchId |

---

## 🎯 Next Steps

1. **Add `branchId` to entities that need direct branch relationship**
2. **Update backend routers to filter by branchId**
3. **Update frontend components to use ContextService and pass branchId**
4. **Update database schema and run migrations**
5. **Test branch filtering in all affected screens**

---

## Notes

- **Indirect Branch Scope**: Entities linked through stations automatically get branch scope (e.g., assets, maintenance requests)
- **Optional Branch**: Some entities may be business-level or branch-level (e.g., warehouses, suppliers)
- **Shared Resources**: Some entities may be shared across branches (e.g., suppliers, technicians) - business decision needed

