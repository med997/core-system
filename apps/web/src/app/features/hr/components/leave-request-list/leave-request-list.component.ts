import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { Select } from 'primeng/select';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { FormsModule } from '@angular/forms';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-leave-request-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ButtonModule,
    ToastModule,
    ConfirmDialogModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    Select,
    FormsModule,
    BaseTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="leave-request-list-container">
      <app-base-table #baseTable [config]="tableConfig"></app-base-table>

      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="'HR.LEAVES.ADD' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '800px' }">
        <form (ngSubmit)="onSave()">
          <div class="space-y-6">
            <!-- Basic Information Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'HR.LEAVES.BASIC_INFO' | translate }}
              </h3>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.LEAVES.EMPLOYEE' | translate }} *
                  </label>
                  <p-select 
                    [options]="employees" 
                    optionLabel="firstName" 
                    optionValue="id" 
                    [(ngModel)]="currentRequest.employeeId"
                    [name]="'employeeId'"
                    appendTo="body"
                    class="w-full"
                    required>
                  </p-select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.LEAVES.LEAVE_TYPE' | translate }} *
                  </label>
                  <p-select 
                    [options]="leaveTypes" 
                    optionLabel="name" 
                    optionValue="id" 
                    [(ngModel)]="currentRequest.leaveTypeId"
                    [name]="'leaveTypeId'"
                    appendTo="body"
                    class="w-full"
                    required>
                  </p-select>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.LEAVES.START_DATE' | translate }} *
                  </label>
                  <input 
                    type="date" 
                    pInputText 
                    [(ngModel)]="currentRequest.startDate" 
                    [name]="'startDate'"
                    class="w-full" 
                    required
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.LEAVES.END_DATE' | translate }} *
                  </label>
                  <input 
                    type="date" 
                    pInputText 
                    [(ngModel)]="currentRequest.endDate" 
                    [name]="'endDate'"
                    class="w-full" 
                    required
                  />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.LEAVES.DAYS' | translate }}
                  </label>
                  <input 
                    type="number" 
                    pInputText 
                    [(ngModel)]="currentRequest.days" 
                    [name]="'days'"
                    class="w-full"
                    [readonly]="true"
                    [placeholder]="'HR.LEAVES.DAYS_AUTO_CALCULATED' | translate"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.LEAVES.SUBSTITUTE' | translate }}
                  </label>
                  <p-select 
                    [options]="employees" 
                    optionLabel="firstName" 
                    optionValue="id" 
                    [(ngModel)]="currentRequest.substituteId"
                    [name]="'substituteId'"
                    appendTo="body"
                    [showClear]="true"
                    class="w-full">
                    <ng-template let-employee pTemplate="item">
                      {{ employee.firstName }} {{ employee.lastName }}
                    </ng-template>
                    <ng-template let-employee pTemplate="selectedItem">
                      {{ employee.firstName }} {{ employee.lastName }}
                    </ng-template>
                  </p-select>
                </div>
              </div>
              <div class="mt-4">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'HR.LEAVES.REASON' | translate }}
                </label>
                <textarea 
                  pInputText 
                  [(ngModel)]="currentRequest.reason" 
                  [name]="'reason'"
                  rows="3"
                  class="w-full">
                </textarea>
              </div>
              <div class="mt-4">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'HR.LEAVES.ATTACHMENT' | translate }}
                </label>
                <input 
                  type="text" 
                  pInputText 
                  [(ngModel)]="currentRequest.attachmentPath" 
                  [name]="'attachmentPath'"
                  class="w-full"
                  [placeholder]="'HR.LEAVES.ATTACHMENT_PATH_PLACEHOLDER' | translate"
                />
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
    .leave-request-list-container { padding: 20px; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .form-content { display: flex; flex-direction: column; gap: 15px; }
    .form-row { display: flex; flex-direction: column; gap: 5px; }
    .status-badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
    .status-pending { background-color: #ff9800; color: white; }
    .status-approved { background-color: #4caf50; color: white; }
    .status-rejected { background-color: #f44336; color: white; }
  `]
})
export class LeaveRequestListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['hr-leave-requests'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  employees: any[] = [];
  leaveTypes: any[] = [];
  dialogVisible = false;
  currentRequest: any = {};

  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    await this.loadEmployees();
    await this.loadLeaveTypes();
    this.initializeTableConfig();
  }

  async loadEmployees() {
    try {
      const result = await this.trpc.client.hr.employees.findAll.query({});
      this.employees = result || [];
    } catch (error) {
      console.error('Error loading employees:', error);
    }
  }

  async loadLeaveTypes() {
    try {
      const result = await this.trpc.client.hr.leaveTypes.findAll.query({});
      this.leaveTypes = result || [];
    } catch (error) {
      console.error('Error loading leave types:', error);
    }
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-calendar-times',
        title: 'HR.LEAVES.TITLE',
        subtitle: 'HR.LEAVES.SUBTITLE',
        addButton: {
          label: 'HR.LEAVES.ADD',
          handler: () => this.onAdd(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'requestNumber',
          header: 'HR.LEAVES.REQUEST_NUMBER',
          type: 'text',
          sortable: true,
        },
        {
          field: 'employee',
          header: 'HR.LEAVES.EMPLOYEE',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.employee ? `${row.employee.firstName} ${row.employee.lastName}` : '-',
        },
        {
          field: 'leaveType',
          header: 'HR.LEAVES.LEAVE_TYPE',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.leaveType?.name || '-',
        },
        {
          field: 'startDate',
          header: 'HR.LEAVES.START_DATE',
          type: 'date',
          sortable: true,
        },
        {
          field: 'endDate',
          header: 'HR.LEAVES.END_DATE',
          type: 'date',
          sortable: true,
        },
        {
          field: 'days',
          header: 'HR.LEAVES.DAYS',
          type: 'number',
          sortable: true,
        },
        {
          field: 'status',
          header: 'HR.LEAVES.STATUS',
          type: 'tag',
          sortable: true,
          tagValueKey: (value: any) => {
            const map: Record<string, string> = {
              pending: 'HR.LEAVES.STATUS_PENDING',
              approved: 'HR.LEAVES.STATUS_APPROVED',
              rejected: 'HR.LEAVES.STATUS_REJECTED',
            };
            return map[value] || value;
          },
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              pending: 'warn',
              approved: 'success',
              rejected: 'danger',
            };
            return map[value] || 'secondary';
          },
        },
      ],
      filters: [
        {
          field: 'status',
          type: 'select',
          label: 'HR.LEAVES.FILTER_STATUS',
          placeholder: 'HR.LEAVES.FILTER_STATUS',
          options: [
            { label: 'HR.LEAVES.STATUS_PENDING', value: 'pending' },
            { label: 'HR.LEAVES.STATUS_APPROVED', value: 'approved' },
            { label: 'HR.LEAVES.STATUS_REJECTED', value: 'rejected' },
          ],
        },
      ],
      actions: [
        {
          type: 'custom',
          icon: 'pi pi-check',
          severity: 'success',
          tooltip: 'HR.LEAVES.APPROVE',
          handler: (row: any) => this.onApprove(row),
          visible: (row: any) => row.status === 'pending',
        },
        {
          type: 'custom',
          icon: 'pi pi-times',
          severity: 'danger',
          tooltip: 'HR.LEAVES.REJECT',
          handler: (row: any) => this.onReject(row),
          visible: (row: any) => row.status === 'pending',
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {};
          if (params.status) {
            queryParams.status = params.status;
          }
          const result = await this.trpc.client.hr.leaveRequests.findAll.query(queryParams);
          return {
            items: result || [],
            total: result?.length || 0,
          };
        } catch (error) {
          console.error('Error loading leave requests:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('HR.LEAVES.ERROR_LOADING'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 10,
        rowsPerPageOptions: [10, 25, 50, 100],
      },
      emptyMessage: 'HR.LEAVES.NO_DATA',
    };
    this.cdr.detectChanges();
  }

  onAdd() {
    this.currentRequest = {
      days: null,
      substituteId: null,
      attachmentPath: null,
    };
    this.dialogVisible = true;
  }

  async onApprove(request: any) {
    try {
      await this.trpc.client.hr.leaveRequests.approve.mutate({
        id: request.id,
        approvedBy: 'current-user-id', // TODO: Get from auth service
      });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('HR.LEAVES.APPROVE_SUCCESS'),
      });
      this.baseTable?.reload();
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('HR.LEAVES.APPROVE_ERROR'),
      });
    }
  }

  async onReject(request: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('HR.LEAVES.CONFIRM_REJECT'),
      header: this.translate.instant('COMMON.CONFIRM'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.hr.leaveRequests.reject.mutate({
            id: request.id,
            rejectionReason: 'Rejected by manager',
          });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('HR.LEAVES.REJECT_SUCCESS'),
          });
          this.baseTable?.reload();
        } catch (error) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('HR.LEAVES.REJECT_ERROR'),
          });
        }
      },
    });
  }

  async onSave() {
    try {
      // Prepare data - convert date strings to Date objects
      const dataToSave: any = { ...this.currentRequest };
      
      // Convert date strings to Date objects
      if (dataToSave.startDate) {
        const date = new Date(dataToSave.startDate);
        dataToSave.startDate = !isNaN(date.getTime()) ? date : null;
      }
      if (dataToSave.endDate) {
        const date = new Date(dataToSave.endDate);
        dataToSave.endDate = !isNaN(date.getTime()) ? date : null;
      }
      
      // Calculate days if not provided
      if (!dataToSave.days && dataToSave.startDate && dataToSave.endDate) {
        const startDate = new Date(dataToSave.startDate);
        const endDate = new Date(dataToSave.endDate);
        dataToSave.days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      }
      
      // Convert empty strings to null for optional fields
      if (dataToSave.reason === '' || dataToSave.reason === undefined) {
        dataToSave.reason = null;
      }
      if (dataToSave.attachmentPath === '' || dataToSave.attachmentPath === undefined) {
        dataToSave.attachmentPath = null;
      }
      if (dataToSave.substituteId === '' || dataToSave.substituteId === undefined) {
        dataToSave.substituteId = null;
      }

      await this.trpc.client.hr.leaveRequests.create.mutate(dataToSave);
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('HR.LEAVES.CREATE_SUCCESS'),
      });
      this.dialogVisible = false;
      this.baseTable?.reload();
    } catch (error: any) {
      console.error('Error saving leave request:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error?.message || this.translate.instant('HR.LEAVES.SAVE_ERROR'),
      });
    }
  }
}

