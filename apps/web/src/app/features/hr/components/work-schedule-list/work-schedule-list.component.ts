import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { CheckboxModule } from 'primeng/checkbox';
import { Select } from 'primeng/select';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { FormsModule } from '@angular/forms';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-work-schedule-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ButtonModule,
    ToastModule,
    ConfirmDialogModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    TextareaModule,
    CheckboxModule,
    Select,
    FormsModule,
    BaseTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="work-schedule-list-container">
      <app-base-table #baseTable [config]="tableConfig"></app-base-table>

      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="(currentSchedule.id ? 'HR.WORK_SCHEDULES.EDIT' : 'HR.WORK_SCHEDULES.ADD') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '800px' }">
        <form (ngSubmit)="onSave()">
          <div class="space-y-6">
            <!-- Basic Information Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'HR.WORK_SCHEDULES.BASIC_INFO' | translate }}
              </h3>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.WORK_SCHEDULES.CODE' | translate }} *
                  </label>
                  <input 
                    type="text" 
                    pInputText 
                    [(ngModel)]="currentSchedule.scheduleCode" 
                    [name]="'scheduleCode'"
                    class="w-full" 
                    required
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.WORK_SCHEDULES.NAME' | translate }} *
                  </label>
                  <input 
                    type="text" 
                    pInputText 
                    [(ngModel)]="currentSchedule.scheduleName" 
                    [name]="'scheduleName'"
                    class="w-full" 
                    required
                  />
                </div>
              </div>
              <div class="mt-4">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'HR.WORK_SCHEDULES.TYPE' | translate }} *
                </label>
                <p-select 
                  [options]="[
                    { label: 'HR.WORK_SCHEDULES.TYPE_FIXED' | translate, value: 'fixed' },
                    { label: 'HR.WORK_SCHEDULES.TYPE_SHIFT' | translate, value: 'shift' },
                    { label: 'HR.WORK_SCHEDULES.TYPE_FLEXIBLE' | translate, value: 'flexible' }
                  ]" 
                  optionLabel="label" 
                  optionValue="value" 
                  [(ngModel)]="currentSchedule.scheduleType"
                  [name]="'scheduleType'"
                  appendTo="body"
                  class="w-full"
                  required>
                </p-select>
              </div>
            </div>

            <!-- Work Hours Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'HR.WORK_SCHEDULES.WORK_HOURS' | translate }}
              </h3>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.WORK_SCHEDULES.WORK_START' | translate }}
                  </label>
                  <input 
                    type="time" 
                    pInputText 
                    [(ngModel)]="currentSchedule.workStartTime" 
                    [name]="'workStartTime'"
                    class="w-full"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.WORK_SCHEDULES.WORK_END' | translate }}
                  </label>
                  <input 
                    type="time" 
                    pInputText 
                    [(ngModel)]="currentSchedule.workEndTime" 
                    [name]="'workEndTime'"
                    class="w-full"
                  />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.WORK_SCHEDULES.BREAK_START' | translate }}
                  </label>
                  <input 
                    type="time" 
                    pInputText 
                    [(ngModel)]="currentSchedule.breakStartTime" 
                    [name]="'breakStartTime'"
                    class="w-full"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.WORK_SCHEDULES.BREAK_END' | translate }}
                  </label>
                  <input 
                    type="time" 
                    pInputText 
                    [(ngModel)]="currentSchedule.breakEndTime" 
                    [name]="'breakEndTime'"
                    class="w-full"
                  />
                </div>
              </div>
            </div>

            <!-- Additional Settings Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'HR.WORK_SCHEDULES.ADDITIONAL_SETTINGS' | translate }}
              </h3>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.WORK_SCHEDULES.WORKING_DAYS' | translate }} *
                  </label>
                  <input 
                    type="text" 
                    pInputText 
                    [(ngModel)]="currentSchedule.workingDays" 
                    [name]="'workingDays'"
                    class="w-full"
                    required
                    [placeholder]="'HR.WORK_SCHEDULES.WORKING_DAYS_PLACEHOLDER' | translate"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.WORK_SCHEDULES.LATE_GRACE' | translate }} *
                  </label>
                  <input 
                    type="number" 
                    pInputText 
                    [(ngModel)]="currentSchedule.lateGraceMinutes" 
                    [name]="'lateGraceMinutes'"
                    class="w-full"
                    required
                    min="0"
                  />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.WORK_SCHEDULES.EARLY_LEAVE_GRACE' | translate }} *
                  </label>
                  <input 
                    type="number" 
                    pInputText 
                    [(ngModel)]="currentSchedule.earlyLeaveGraceMinutes" 
                    [name]="'earlyLeaveGraceMinutes'"
                    class="w-full"
                    required
                    min="0"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.WORK_SCHEDULES.OVERTIME_THRESHOLD' | translate }} *
                  </label>
                  <input 
                    type="number" 
                    pInputText 
                    [(ngModel)]="currentSchedule.overtimeThresholdMinutes" 
                    [name]="'overtimeThresholdMinutes'"
                    class="w-full"
                    required
                    min="0"
                  />
                </div>
              </div>
              <div class="mt-4">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'HR.WORK_SCHEDULES.DESCRIPTION' | translate }}
                </label>
                <textarea 
                  pInputText 
                  [(ngModel)]="currentSchedule.description" 
                  [name]="'description'"
                  rows="3"
                  class="w-full">
                </textarea>
              </div>
              <div class="mt-4">
                <label class="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    [(ngModel)]="currentSchedule.isActive" 
                    [name]="'isActive'"
                  />
                  <span class="text-sm font-medium text-surface-700">
                    {{ 'HR.WORK_SCHEDULES.IS_ACTIVE' | translate }}
                  </span>
                </label>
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
      <p-confirmDialog></p-confirmDialog>
    </div>
  `,
  styles: [`
    .work-schedule-list-container { padding: 20px; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .form-content { display: flex; flex-direction: column; gap: 15px; }
    .form-row { display: flex; flex-direction: column; gap: 5px; }
    .status-badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
    .status-active { background-color: #4caf50; color: white; }
    .status-inactive { background-color: #ff9800; color: white; }
  `]
})
export class WorkScheduleListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['hr-work-schedules'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  dialogVisible = false;
  currentSchedule: any = {};

  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    this.initializeTableConfig();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-calendar',
        title: 'HR.WORK_SCHEDULES.TITLE',
        subtitle: 'HR.WORK_SCHEDULES.SUBTITLE',
        addButton: {
          label: 'HR.WORK_SCHEDULES.ADD',
          handler: () => this.onAdd(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'scheduleCode',
          header: 'HR.WORK_SCHEDULES.CODE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'scheduleName',
          header: 'HR.WORK_SCHEDULES.NAME',
          type: 'text',
          sortable: true,
        },
        {
          field: 'scheduleType',
          header: 'HR.WORK_SCHEDULES.TYPE',
          type: 'tag',
          sortable: true,
          tagValueKey: (value: any) => {
            const map: Record<string, string> = {
              fixed: 'HR.WORK_SCHEDULES.TYPE_FIXED',
              shift: 'HR.WORK_SCHEDULES.TYPE_SHIFT',
              flexible: 'HR.WORK_SCHEDULES.TYPE_FLEXIBLE',
            };
            return map[value] || value;
          },
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              fixed: 'info',
              shift: 'warn',
              flexible: 'success',
            };
            return map[value] || 'secondary';
          },
        },
        {
          field: 'workStartTime',
          header: 'HR.WORK_SCHEDULES.WORK_START',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.workStartTime ? new Date(row.workStartTime).toLocaleTimeString() : '-',
        },
        {
          field: 'workEndTime',
          header: 'HR.WORK_SCHEDULES.WORK_END',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.workEndTime ? new Date(row.workEndTime).toLocaleTimeString() : '-',
        },
        {
          field: 'isActive',
          header: 'COMMON.STATUS',
          type: 'boolean',
          sortable: true,
        },
      ],
      filters: [
        {
          field: 'scheduleType',
          type: 'select',
          label: 'HR.WORK_SCHEDULES.FILTER_TYPE',
          placeholder: 'HR.WORK_SCHEDULES.FILTER_TYPE',
          options: [
            { label: 'HR.WORK_SCHEDULES.TYPE_FIXED', value: 'fixed' },
            { label: 'HR.WORK_SCHEDULES.TYPE_SHIFT', value: 'shift' },
            { label: 'HR.WORK_SCHEDULES.TYPE_FLEXIBLE', value: 'flexible' },
          ],
        },
        {
          field: 'isActive',
          type: 'select',
          label: 'COMMON.STATUS',
          placeholder: 'COMMON.STATUS',
          options: [
            { label: 'COMMON.ACTIVE', value: true },
            { label: 'COMMON.INACTIVE', value: false },
          ],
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
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'COMMON.DELETE',
          handler: (row: any) => this.onDelete(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {};
          if (params.scheduleType) {
            queryParams.scheduleType = params.scheduleType;
          }
          if (params.isActive !== undefined && params.isActive !== null) {
            queryParams.isActive = params.isActive;
          }
          const result = await this.trpc.client.hr.workSchedules.findAll.query(queryParams);
          return {
            items: result || [],
            total: result?.length || 0,
          };
        } catch (error) {
          console.error('Error loading schedules:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('HR.WORK_SCHEDULES.ERROR_LOADING'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 10,
        rowsPerPageOptions: [10, 25, 50, 100],
      },
      emptyMessage: 'HR.WORK_SCHEDULES.NO_DATA',
    };
    this.cdr.detectChanges();
  }

  onAdd() {
    this.currentSchedule = {
      scheduleType: 'fixed',
      workingDays: '0,1,2,3,4',
      lateGraceMinutes: 15,
      earlyLeaveGraceMinutes: 15,
      overtimeThresholdMinutes: 30,
      isActive: true,
      description: null,
      breakStartTime: null,
      breakEndTime: null,
    };
    this.dialogVisible = true;
  }

  onEdit(schedule: any) {
    this.currentSchedule = { ...schedule };
    // Convert Date to time string
    if (schedule.workStartTime) {
      const date = new Date(schedule.workStartTime);
      this.currentSchedule.workStartTime = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    }
    if (schedule.workEndTime) {
      const date = new Date(schedule.workEndTime);
      this.currentSchedule.workEndTime = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    }
    if (schedule.breakStartTime) {
      const date = new Date(schedule.breakStartTime);
      this.currentSchedule.breakStartTime = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    }
    if (schedule.breakEndTime) {
      const date = new Date(schedule.breakEndTime);
      this.currentSchedule.breakEndTime = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    }
    this.dialogVisible = true;
  }

  async onDelete(schedule: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('HR.WORK_SCHEDULES.CONFIRM_DELETE', { name: schedule.scheduleName }),
      header: this.translate.instant('COMMON.CONFIRM'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.hr.workSchedules.delete.mutate({ id: schedule.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('HR.WORK_SCHEDULES.DELETE_SUCCESS'),
          });
          this.baseTable?.reload();
        } catch (error) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('HR.WORK_SCHEDULES.DELETE_ERROR'),
          });
        }
      },
    });
  }

  async onSave() {
    try {
      // Prepare data - convert time strings to Date objects
      const dataToSave: any = { ...this.currentSchedule };
      
      // Convert time strings to Date objects (combine with today's date)
      const today = new Date();
      if (dataToSave.workStartTime) {
        const [hours, minutes] = dataToSave.workStartTime.split(':');
        const date = new Date(today);
        date.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
        dataToSave.workStartTime = date;
      } else {
        dataToSave.workStartTime = null;
      }
      
      if (dataToSave.workEndTime) {
        const [hours, minutes] = dataToSave.workEndTime.split(':');
        const date = new Date(today);
        date.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
        dataToSave.workEndTime = date;
      } else {
        dataToSave.workEndTime = null;
      }
      
      if (dataToSave.breakStartTime) {
        const [hours, minutes] = dataToSave.breakStartTime.split(':');
        const date = new Date(today);
        date.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
        dataToSave.breakStartTime = date;
      } else {
        dataToSave.breakStartTime = null;
      }
      
      if (dataToSave.breakEndTime) {
        const [hours, minutes] = dataToSave.breakEndTime.split(':');
        const date = new Date(today);
        date.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
        dataToSave.breakEndTime = date;
      } else {
        dataToSave.breakEndTime = null;
      }
      
      // Convert empty strings to null for optional fields
      if (dataToSave.description === '' || dataToSave.description === undefined) {
        dataToSave.description = null;
      }
      
      // Ensure boolean fields
      dataToSave.isActive = dataToSave.isActive !== undefined ? dataToSave.isActive : true;
      
      if (this.currentSchedule.id) {
        await this.trpc.client.hr.workSchedules.update.mutate(dataToSave);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('HR.WORK_SCHEDULES.UPDATE_SUCCESS'),
        });
      } else {
        await this.trpc.client.hr.workSchedules.create.mutate(dataToSave);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('HR.WORK_SCHEDULES.CREATE_SUCCESS'),
        });
      }
      this.dialogVisible = false;
      this.baseTable?.reload();
    } catch (error: any) {
      console.error('Error saving work schedule:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error?.message || this.translate.instant('HR.WORK_SCHEDULES.SAVE_ERROR'),
      });
    }
  }
}

