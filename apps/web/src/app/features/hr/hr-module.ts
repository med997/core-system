import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { CardModule } from 'primeng/card';
import { TabsModule } from 'primeng/tabs';
import { DialogModule } from 'primeng/dialog';
import { PaginatorModule } from 'primeng/paginator';
import { CheckboxModule } from 'primeng/checkbox';
import { TooltipModule } from 'primeng/tooltip';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

import { HrRoutingModule } from './hr-routing-module';

import { EmployeeListComponent } from './components/employee-list/employee-list.component';
import { EmployeeDetailComponent } from './components/employee-detail/employee-detail.component';
import { EmployeeFormComponent } from './components/employee-form/employee-form.component';
import { DepartmentListComponent } from './components/department-list/department-list.component';
import { PositionListComponent } from './components/position-list/position-list.component';
import { PayrollListComponent } from './components/payroll-list/payroll-list.component';
import { PayrollFormComponent } from './components/payroll-form/payroll-form.component';
import { PayrollDetailComponent } from './components/payroll-detail/payroll-detail.component';
import { LeaveRequestListComponent } from './components/leave-request-list/leave-request-list.component';
import { LeaveRequestFormComponent } from './components/leave-request-form/leave-request-form.component';
import { AttendanceListComponent } from './components/attendance-list/attendance-list.component';
import { AttendanceFormComponent } from './components/attendance-form/attendance-form.component';
import { WorkScheduleListComponent } from './components/work-schedule-list/work-schedule-list.component';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    HrRoutingModule,
    TranslateModule,
    FormsModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    SelectModule,
    DatePickerModule,
    CardModule,
    TabsModule,
    DialogModule,
    PaginatorModule,
    CheckboxModule,
    TooltipModule,
    ToastModule,
    // Standalone components
    EmployeeListComponent,
    EmployeeDetailComponent,
    EmployeeFormComponent,
    DepartmentListComponent,
    PositionListComponent,
    PayrollListComponent,
    PayrollFormComponent,
    PayrollDetailComponent,
    LeaveRequestListComponent,
    LeaveRequestFormComponent,
    AttendanceListComponent,
    AttendanceFormComponent,
    WorkScheduleListComponent,
  ],
  providers: [MessageService]
})
export class HrModule { }

