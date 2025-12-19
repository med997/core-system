import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { StationListComponent } from './components/station-list/station-list.component';
import { StationDetailComponent } from './components/station-detail/station-detail.component';
import { SolarStationListComponent } from './components/solar-station-list/solar-station-list.component';
import { AssetRegistryComponent } from './components/asset-registry/asset-registry.component';
import { MaintenanceRequestListComponent } from './components/maintenance-request-list/maintenance-request-list.component';
import { NetworkMapComponent } from './components/network-map/network-map.component';
import { SparePartInventoryComponent } from './components/spare-part-inventory/spare-part-inventory.component';

const routes: Routes = [
  { path: '', component: StationListComponent },
  { path: 'solar', component: SolarStationListComponent },
  { path: 'accounting', component: AssetRegistryComponent },
  { path: 'maintenance/requests', component: MaintenanceRequestListComponent },
  { path: 'network-map', component: NetworkMapComponent },
  { path: 'inventory', component: SparePartInventoryComponent },
  { path: ':id', component: StationDetailComponent } // Keep this one last as it captures generic IDs
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AssetsRoutingModule { }
