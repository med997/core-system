import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { OperationListComponent } from './components/operation-list/operation-list.component';
import { OperationDetailComponent } from './components/operation-detail/operation-detail.component';
import { TeamListComponent } from './components/team-list/team-list.component';

const routes: Routes = [
  { path: '', redirectTo: 'operations', pathMatch: 'full' },
  { path: 'operations', component: OperationListComponent },
  { path: 'operations/:id', component: OperationDetailComponent },
  { path: 'teams', component: TeamListComponent },
  { path: 'material-requests', loadComponent: () => import('./components/material-request-list/material-request-list.component').then(m => m.MaterialRequestListComponent) },
  { path: 'material-requests/:id', loadComponent: () => import('./components/material-request-detail/material-request-detail.component').then(m => m.MaterialRequestDetailComponent) },
  { path: 'equipment', loadComponent: () => import('./components/equipment-list/equipment-list.component').then(m => m.EquipmentListComponent) },
  { path: 'equipment/:id', loadComponent: () => import('./components/equipment-detail/equipment-detail.component').then(m => m.EquipmentDetailComponent) },
  { path: 'inspections', loadComponent: () => import('./components/inspection-list/inspection-list.component').then(m => m.InspectionListComponent) },
  { path: 'inspections/:id', loadComponent: () => import('./components/inspection-detail/inspection-detail.component').then(m => m.InspectionDetailComponent) },
  { path: 'workers', loadComponent: () => import('./components/worker-list/worker-list.component').then(m => m.WorkerListComponent) },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FieldRoutingModule { }

