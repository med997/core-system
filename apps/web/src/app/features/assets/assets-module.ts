import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { AssetsRoutingModule } from './assets-routing-module';

import { StationListComponent } from './components/station-list/station-list.component';
import { StationDetailComponent } from './components/station-detail/station-detail.component';
import { AssetRegistryComponent } from './components/asset-registry/asset-registry.component';
import { MaintenanceRequestListComponent } from './components/maintenance-request-list/maintenance-request-list.component';
import { NetworkMapComponent } from './components/network-map/network-map.component';
import { SparePartInventoryComponent } from './components/spare-part-inventory/spare-part-inventory.component';

@NgModule({
  declarations: [

  ],
  imports: [
    CommonModule,
    AssetsRoutingModule,
    TranslateModule,
    StationListComponent,
    StationDetailComponent,
    AssetRegistryComponent,
    MaintenanceRequestListComponent,
    NetworkMapComponent,
    SparePartInventoryComponent
  ]
})
export class AssetsModule { }
