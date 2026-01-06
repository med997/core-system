import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { EmployeeListComponent } from './components/employee-list/employee-list.component';
import { EmployeeDetailComponent } from './components/employee-detail/employee-detail.component';
import { DepartmentListComponent } from './components/department-list/department-list.component';
import { PositionListComponent } from './components/position-list/position-list.component';
import { PayrollListComponent } from './components/payroll-list/payroll-list.component';
import { PayrollDetailComponent } from './components/payroll-detail/payroll-detail.component';
import { LeaveRequestListComponent } from './components/leave-request-list/leave-request-list.component';
import { AttendanceListComponent } from './components/attendance-list/attendance-list.component';
import { WorkScheduleListComponent } from './components/work-schedule-list/work-schedule-list.component';

const routes: Routes = [
  { path: '', redirectTo: 'employees', pathMatch: 'full' },
  { path: 'employees', component: EmployeeListComponent },
  { path: 'employees/:id', component: EmployeeDetailComponent },
  { path: 'departments', component: DepartmentListComponent },
  { path: 'positions', component: PositionListComponent },
  { path: 'payroll', component: PayrollListComponent },
  { path: 'payroll/:id', component: PayrollDetailComponent },
  { path: 'leave-requests', component: LeaveRequestListComponent },
  { path: 'attendance', component: AttendanceListComponent },
  { path: 'work-schedules', component: WorkScheduleListComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class HrRoutingModule { }

