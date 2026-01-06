import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { InventoryDashboardComponent } from './components/inventory-dashboard/inventory-dashboard.component';
import { ItemsListComponent } from './components/items-list/items-list.component';
import { CategoriesTreeComponent } from './components/categories-tree/categories-tree.component';
import { WarehousesListComponent } from './components/warehouses-list/warehouses-list.component';
import { InventoryMovementsComponent } from './components/inventory-movements/inventory-movements.component';
import { PurchaseOrdersComponent } from './components/purchase-orders/purchase-orders.component';
import { SuppliersListComponent } from './components/suppliers-list/suppliers-list.component';
import { StockCountsComponent } from './components/stock-counts/stock-counts.component';
import { PurchaseRequestsComponent } from './components/purchase-requests/purchase-requests.component';
import { GrnComponent } from './components/grn/grn.component';
import { UnitsListComponent } from './components/units-list/units-list.component';
import { StorageLocationsComponent } from './components/storage-locations/storage-locations.component';
import { TransfersComponent } from './components/transfers/transfers.component';
import { AdjustmentsComponent } from './components/adjustments/adjustments.component';
import { PurchaseInvoicesComponent } from './components/purchase-invoices/purchase-invoices.component';
import { SupplierPaymentsComponent } from './components/supplier-payments/supplier-payments.component';
import { DamagedInventoryComponent } from './components/damaged-inventory/damaged-inventory.component';
import { MeterTrackingComponent } from './components/meter-tracking/meter-tracking.component';
import { QuotationsComponent } from './components/quotations/quotations.component';
import { ThreeWayMatchingComponent } from './components/three-way-matching/three-way-matching.component';
import { PaymentVouchersComponent } from './components/payment-vouchers/payment-vouchers.component';
import { SupplierEnhancementsComponent } from './components/supplier-enhancements/supplier-enhancements.component';
import { GrnQualityChecksComponent } from './components/grn-quality-checks/grn-quality-checks.component';

const routes: Routes = [
  { path: '', component: InventoryDashboardComponent },
  { path: 'items', component: ItemsListComponent },
  { path: 'categories', component: CategoriesTreeComponent },
  { path: 'warehouses', component: WarehousesListComponent },
  { path: 'movements', component: InventoryMovementsComponent },
  { path: 'purchase-requests', component: PurchaseRequestsComponent },
  { path: 'purchase-orders', component: PurchaseOrdersComponent },
  { path: 'grn', component: GrnComponent },
  { path: 'suppliers', component: SuppliersListComponent },
  { path: 'stock-counts', component: StockCountsComponent },
  { path: 'units', component: UnitsListComponent },
  { path: 'storage-locations', component: StorageLocationsComponent },
  { path: 'transfers', component: TransfersComponent },
  { path: 'adjustments', component: AdjustmentsComponent },
  { path: 'purchase-invoices', component: PurchaseInvoicesComponent },
  { path: 'supplier-payments', component: SupplierPaymentsComponent },
  { path: 'damaged-inventory', component: DamagedInventoryComponent },
  { path: 'meter-tracking', component: MeterTrackingComponent },
  { path: 'quotations', component: QuotationsComponent },
  { path: 'three-way-matching', component: ThreeWayMatchingComponent },
  { path: 'payment-vouchers', component: PaymentVouchersComponent },
  { path: 'supplier-enhancements/:id', component: SupplierEnhancementsComponent },
  { path: 'grn-quality-checks/:id', component: GrnQualityChecksComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class InventoryRoutingModule { }

