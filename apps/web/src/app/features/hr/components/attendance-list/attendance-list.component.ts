import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-attendance-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    Select,
    FormsModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="attendance-list-container">
      <div class="header">
        <h2>{{ 'HR.ATTENDANCE.TITLE' | translate }}</h2>
        <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
        <button pButton type="button" icon="pi pi-plus" [label]="'HR.ATTENDANCE.ADD' | translate" (click)="onAdd()"></button>
      </div>

      <div class="filters">
        <p-select [options]="employees" optionLabel="firstName" optionValue="id" [placeholder]="'HR.ATTENDANCE.FILTER_EMPLOYEE' | translate" [(ngModel)]="selectedEmployeeId" (onChange)="loadAttendance()"></p-select>
        <input type="date" pInputText [placeholder]="'HR.ATTENDANCE.START_DATE' | translate" [(ngModel)]="startDate" (ngModelChange)="loadAttendance()">
        <input type="date" pInputText [placeholder]="'HR.ATTENDANCE.END_DATE' | translate" [(ngModel)]="endDate" (ngModelChange)="loadAttendance()">
      </div>

      <p-table [value]="attendance" [loading]="loading" [paginator]="true" [rows]="10">
        <ng-template pTemplate="header">
          <tr>
            <th>{{ 'HR.ATTENDANCE.EMPLOYEE' | translate }}</th>
            <th>{{ 'HR.ATTENDANCE.DATE' | translate }}</th>
            <th>{{ 'HR.ATTENDANCE.CHECK_IN' | translate }}</th>
            <th>{{ 'HR.ATTENDANCE.CHECK_OUT' | translate }}</th>
            <th>{{ 'HR.ATTENDANCE.WORK_HOURS' | translate }}</th>
            <th>{{ 'HR.ATTENDANCE.STATUS' | translate }}</th>
            <th>{{ 'COMMON.ACTIONS' | translate }}</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-record>
          <tr>
            <td>{{ record.employee ? (record.employee.firstName + ' ' + record.employee.lastName) : '-' }}</td>
            <td>{{ record.attendanceDate | date }}</td>
            <td>{{ record.firstPunchIn | date:'short' }}</td>
            <td>{{ record.lastPunchOut | date:'short' }}</td>
            <td>{{ (record.actualWorkMinutes / 60) | number:'1.2-2' }} {{ 'HR.ATTENDANCE.HOURS' | translate }}</td>
            <td>
              <span [class]="'status-badge status-' + record.status">
                {{ 'HR.ATTENDANCE.STATUS_' + record.status.toUpperCase() | translate }}
              </span>
            </td>
            <td>
              <button pButton type="button" icon="pi pi-pencil" (click)="onEdit(record)" class="p-button-text"></button>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr>
            <td [attr.colspan]="7" class="py-12 text-center text-slate-500">
              <div class="flex flex-col items-center">
                <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-300">
                  <i class="pi pi-clock text-3xl"></i>
                </div>
                <p class="font-medium text-lg text-slate-600">{{ 'HR.ATTENDANCE.NO_DATA' | translate }}</p>
                <p class="text-sm mt-1">{{ 'HR.ATTENDANCE.NO_DATA_DESC' | translate }}</p>
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>

      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="(currentAttendance.id ? 'HR.ATTENDANCE.EDIT' : 'HR.ATTENDANCE.ADD') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '800px' }">
        <form (ngSubmit)="onSave()">
          <div class="space-y-6">
            <!-- Basic Information Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'HR.ATTENDANCE.BASIC_INFO' | translate }}
              </h3>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.ATTENDANCE.EMPLOYEE' | translate }} *
                  </label>
                  <p-select 
                    [options]="employees" 
                    optionLabel="firstName" 
                    optionValue="id" 
                    [(ngModel)]="currentAttendance.employeeId"
                    [name]="'employeeId'"
                    appendTo="body"
                    class="w-full"
                    required>
                  </p-select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.ATTENDANCE.DATE' | translate }} *
                  </label>
                  <input 
                    type="date" 
                    pInputText 
                    [(ngModel)]="currentAttendance.attendanceDate" 
                    [name]="'attendanceDate'"
                    class="w-full" 
                    required
                  />
                </div>
              </div>
            </div>

            <!-- Attendance Details Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'HR.ATTENDANCE.DETAILS' | translate }}
              </h3>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.ATTENDANCE.CHECK_IN' | translate }}
                  </label>
                  <input 
                    type="time" 
                    pInputText 
                    [(ngModel)]="currentAttendance.firstPunchInTime" 
                    [name]="'firstPunchInTime'"
                    class="w-full"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.ATTENDANCE.CHECK_OUT' | translate }}
                  </label>
                  <input 
                    type="time" 
                    pInputText 
                    [(ngModel)]="currentAttendance.lastPunchOutTime" 
                    [name]="'lastPunchOutTime'"
                    class="w-full"
                  />
                </div>
              </div>
              <div class="mt-4">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'HR.ATTENDANCE.STATUS' | translate }}
                </label>
                <p-select 
                  [options]="[
                    { label: 'HR.ATTENDANCE.STATUS_PRESENT' | translate, value: 'present' },
                    { label: 'HR.ATTENDANCE.STATUS_ABSENT' | translate, value: 'absent' },
                    { label: 'HR.ATTENDANCE.STATUS_LATE' | translate, value: 'late' }
                  ]" 
                  optionLabel="label" 
                  optionValue="value" 
                  [(ngModel)]="currentAttendance.status"
                  [name]="'status'"
                  appendTo="body"
                  class="w-full">
                </p-select>
              </div>
            </div>
          </div>
        </form>
        <ng-template pTemplate="footer">
          <p-button 
            [label]="'COMMON.CANCEL' | translate" 
            icon="pi pi-times" 
            (onClick)="dialogVisible = false" 
            [text]="true">
          </p-button>
          <p-button 
            [label]="'COMMON.SAVE' | translate" 
            icon="pi pi-check" 
            (onClick)="onSave()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <p-toast></p-toast>
    </div>
  `,
  styles: [`
    .attendance-list-container { padding: 20px; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .filters { display: flex; gap: 10px; margin-bottom: 20px; }
    .form-content { display: flex; flex-direction: column; gap: 15px; }
    .form-row { display: flex; flex-direction: column; gap: 5px; }
    .status-badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
    .status-present { background-color: #4caf50; color: white; }
    .status-absent { background-color: #f44336; color: white; }
    .status-late { background-color: #ff9800; color: white; }
  `]
})
export class AttendanceListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['hr-attendance'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  attendance: any[] = [];
  employees: any[] = [];
  loading = false;
  dialogVisible = false;
  currentAttendance: any = {};
  selectedEmployeeId: string | null = null;
  startDate: string | null = null;
  endDate: string | null = null;

  async ngOnInit() {
    await this.loadEmployees();
    await this.loadAttendance();
  }

  async loadEmployees() {
    try {
      const result = await this.trpc.client.hr.employees.findAll.query({});
      this.employees = result || [];
    } catch (error) {
      console.error('Error loading employees:', error);
    }
  }

  async loadAttendance() {
    try {
      this.loading = true;
      const queryParams: any = {};
      if (this.selectedEmployeeId) queryParams.employeeId = this.selectedEmployeeId;
      if (this.startDate) queryParams.startDate = this.startDate;
      if (this.endDate) queryParams.endDate = this.endDate;
      const result = await this.trpc.client.hr.dailyAttendance.findAll.query(queryParams);
      this.attendance = result || [];
    } catch (error) {
      console.error('Error loading attendance:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('HR.ATTENDANCE.ERROR_LOADING'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onAdd() {
    this.currentAttendance = {
      attendanceDate: new Date().toISOString().split('T')[0] // Set today as default
    };
    this.dialogVisible = true;
  }

  onEdit(record: any) {
    this.currentAttendance = { ...record };
    
    // Format date for input
    if (this.currentAttendance.attendanceDate) {
      const date = new Date(this.currentAttendance.attendanceDate);
      if (!isNaN(date.getTime())) {
        this.currentAttendance.attendanceDate = date.toISOString().split('T')[0];
      }
    }
    
    // Extract time from datetime for time inputs
    if (this.currentAttendance.firstPunchIn) {
      const date = new Date(this.currentAttendance.firstPunchIn);
      if (!isNaN(date.getTime())) {
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        this.currentAttendance.firstPunchInTime = `${hours}:${minutes}`;
      }
    }
    
    if (this.currentAttendance.lastPunchOut) {
      const date = new Date(this.currentAttendance.lastPunchOut);
      if (!isNaN(date.getTime())) {
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        this.currentAttendance.lastPunchOutTime = `${hours}:${minutes}`;
      }
    }
    
    this.dialogVisible = true;
  }

  async onSave() {
    try {
      // Prepare data - combine date with time for firstPunchIn and lastPunchOut
      const dataToSave: any = { ...this.currentAttendance };
      
      // Convert attendanceDate to Date object
      if (dataToSave.attendanceDate) {
        const date = new Date(dataToSave.attendanceDate);
        dataToSave.attendanceDate = !isNaN(date.getTime()) ? date : null;
      }
      
      // Combine date with time for firstPunchIn
      if (dataToSave.firstPunchInTime && dataToSave.attendanceDate) {
        const date = new Date(dataToSave.attendanceDate);
        const [hours, minutes] = dataToSave.firstPunchInTime.split(':');
        date.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
        dataToSave.firstPunchIn = date;
      } else {
        dataToSave.firstPunchIn = null;
      }
      delete dataToSave.firstPunchInTime;
      
      // Combine date with time for lastPunchOut
      if (dataToSave.lastPunchOutTime && dataToSave.attendanceDate) {
        const date = new Date(dataToSave.attendanceDate);
        const [hours, minutes] = dataToSave.lastPunchOutTime.split(':');
        date.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
        dataToSave.lastPunchOut = date;
      } else {
        dataToSave.lastPunchOut = null;
      }
      delete dataToSave.lastPunchOutTime;
      
      if (this.currentAttendance.id) {
        await this.trpc.client.hr.dailyAttendance.update.mutate(dataToSave);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('HR.ATTENDANCE.UPDATE_SUCCESS'),
        });
      } else {
        await this.trpc.client.hr.dailyAttendance.create.mutate(dataToSave);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('HR.ATTENDANCE.CREATE_SUCCESS'),
        });
      }
      this.dialogVisible = false;
      await this.loadAttendance();
      this.cdr.detectChanges();
    } catch (error: any) {
      console.error('Error saving attendance:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error?.message || this.translate.instant('HR.ATTENDANCE.SAVE_ERROR'),
      });
    }
  }
}

