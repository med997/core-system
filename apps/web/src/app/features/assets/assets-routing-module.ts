import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { StationListComponent } from './components/station-list/station-list.component';
import { StationDetailComponent } from './components/station-detail/station-detail.component';
import { AssetRegistryComponent } from './components/asset-registry/asset-registry.component';
import { MaintenanceRequestListComponent } from './components/maintenance-request-list/maintenance-request-list.component';
import { NetworkMapComponent } from './components/network-map/network-map.component';
import { SparePartInventoryComponent } from './components/spare-part-inventory/spare-part-inventory.component';

const routes: Routes = [
  { path: '', component: StationListComponent },
  { path: 'accounting', component: AssetRegistryComponent },
  { path: 'maintenance/requests', component: MaintenanceRequestListComponent },
  { path: 'work-orders', loadComponent: () => import('./components/work-orders-list/work-orders-list.component').then(m => m.WorkOrdersListComponent) },
  { path: 'technicians', loadComponent: () => import('./components/technicians-list/technicians-list.component').then(m => m.TechniciansListComponent) },
  { path: 'contractors', loadComponent: () => import('./components/contractors-list/contractors-list.component').then(m => m.ContractorsListComponent) },
  { path: 'maintenance-plans', loadComponent: () => import('./components/maintenance-plans-list/maintenance-plans-list.component').then(m => m.MaintenancePlansListComponent) },
  { path: 'depreciation', loadComponent: () => import('./components/depreciation/depreciation.component').then(m => m.DepreciationComponent) },
  { path: 'distribution-boxes', loadComponent: () => import('./components/distribution-boxes-list/distribution-boxes-list.component').then(m => m.DistributionBoxesListComponent) },
  { path: 'migration-plans', loadComponent: () => import('./components/migration-plans-list/migration-plans-list.component').then(m => m.MigrationPlansListComponent) },
  { path: 'network-map', component: NetworkMapComponent },
  { path: 'inventory', component: SparePartInventoryComponent },
  { path: ':id', component: StationDetailComponent } // Keep this one last as it captures generic IDs
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AssetsRoutingModule { }
