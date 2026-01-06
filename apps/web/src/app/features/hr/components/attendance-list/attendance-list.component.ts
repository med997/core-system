import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { FormsModule } from '@angular/forms';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-attendance-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ButtonModule,
    ToastModule,
    DialogModule,
    InputTextModule,
    Select,
    FormsModule,
    BaseTableComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="attendance-list-container">
      <app-base-table #baseTable [config]="tableConfig"></app-base-table>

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
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['hr-attendance'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  employees: any[] = [];
  dialogVisible = false;
  currentAttendance: any = {};

  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    await this.loadEmployees();
    this.initializeTableConfig();
  }

  async loadEmployees() {
    try {
      const result = await this.trpc.client.hr.employees.findAll.query({});
      this.employees = result || [];
      // Update filter options after employees are loaded
      if (this.tableConfig) {
        const employeeFilter = this.tableConfig.filters.find(f => f.field === 'employeeId');
        if (employeeFilter) {
          employeeFilter.options = this.employees.map((e: any) => ({
            label: `${e.firstName} ${e.lastName}`,
            value: e.id,
          }));
        }
      }
    } catch (error) {
      console.error('Error loading employees:', error);
    }
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-clock',
        title: 'HR.ATTENDANCE.TITLE',
        subtitle: 'HR.ATTENDANCE.SUBTITLE',
        addButton: {
          label: 'HR.ATTENDANCE.ADD',
          handler: () => this.onAdd(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'employee',
          header: 'HR.ATTENDANCE.EMPLOYEE',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.employee ? `${row.employee.firstName} ${row.employee.lastName}` : '-',
        },
        {
          field: 'attendanceDate',
          header: 'HR.ATTENDANCE.DATE',
          type: 'date',
          sortable: true,
        },
        {
          field: 'firstPunchIn',
          header: 'HR.ATTENDANCE.CHECK_IN',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.firstPunchIn ? new Date(row.firstPunchIn).toLocaleTimeString() : '-',
        },
        {
          field: 'lastPunchOut',
          header: 'HR.ATTENDANCE.CHECK_OUT',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.lastPunchOut ? new Date(row.lastPunchOut).toLocaleTimeString() : '-',
        },
        {
          field: 'workHours',
          header: 'HR.ATTENDANCE.WORK_HOURS',
          type: 'custom',
          sortable: false,
          template: (row: any) => {
            const hours = row.actualWorkMinutes ? (row.actualWorkMinutes / 60).toFixed(2) : '0.00';
            return `${hours} ${this.translate.instant('HR.ATTENDANCE.HOURS')}`;
          },
        },
        {
          field: 'status',
          header: 'HR.ATTENDANCE.STATUS',
          type: 'tag',
          sortable: true,
          tagValueKey: (value: any) => {
            const map: Record<string, string> = {
              present: 'HR.ATTENDANCE.STATUS_PRESENT',
              absent: 'HR.ATTENDANCE.STATUS_ABSENT',
              late: 'HR.ATTENDANCE.STATUS_LATE',
            };
            return map[value] || value;
          },
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              present: 'success',
              absent: 'danger',
              late: 'warn',
            };
            return map[value] || 'secondary';
          },
        },
      ],
      filters: [
        {
          field: 'employeeId',
          type: 'select',
          label: 'HR.ATTENDANCE.FILTER_EMPLOYEE',
          placeholder: 'HR.ATTENDANCE.FILTER_EMPLOYEE',
          options: this.employees.map((e: any) => ({
            label: `${e.firstName} ${e.lastName}`,
            value: e.id,
          })),
        },
        {
          field: 'startDate',
          type: 'date',
          label: 'HR.ATTENDANCE.START_DATE',
          placeholder: 'HR.ATTENDANCE.START_DATE',
        },
        {
          field: 'endDate',
          type: 'date',
          label: 'HR.ATTENDANCE.END_DATE',
          placeholder: 'HR.ATTENDANCE.END_DATE',
        },
      ],
      actions: [
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'COMMON.EDIT',
          handler: (row: any) => this.onEdit(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {};
          if (params.employeeId) {
            queryParams.employeeId = params.employeeId;
          }
          if (params.startDate) {
            queryParams.startDate = params.startDate;
          }
          if (params.endDate) {
            queryParams.endDate = params.endDate;
          }
          const result = await this.trpc.client.hr.dailyAttendance.findAll.query(queryParams);
          return {
            items: result || [],
            total: result?.length || 0,
          };
        } catch (error) {
          console.error('Error loading attendance:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('HR.ATTENDANCE.ERROR_LOADING'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 10,
        rowsPerPageOptions: [10, 25, 50, 100],
      },
      emptyMessage: 'HR.ATTENDANCE.NO_DATA',
    };
    this.cdr.detectChanges();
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
      this.baseTable?.reload();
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

