import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { FormsModule } from '@angular/forms';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-payroll-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ButtonModule,
    ToastModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    FormsModule,
    BaseTableComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="payroll-list-container">
      <app-base-table #baseTable [config]="tableConfig"></app-base-table>

      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="'HR.PAYROLL.ADD' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '800px' }">
        <form (ngSubmit)="onSave()">
          <div class="space-y-6">
            <!-- Period Information Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'HR.PAYROLL.PERIOD_INFO' | translate }}
              </h3>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.PAYROLL.YEAR' | translate }} *
                  </label>
                  <input 
                    type="number" 
                    pInputText 
                    [(ngModel)]="currentPayroll.periodYear" 
                    [name]="'periodYear'"
                    class="w-full" 
                    required
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.PAYROLL.MONTH' | translate }} *
                  </label>
                  <input 
                    type="number" 
                    pInputText 
                    [(ngModel)]="currentPayroll.periodMonth" 
                    [name]="'periodMonth'"
                    class="w-full" 
                    required 
                    min="1" 
                    max="12"
                  />
                </div>
              </div>
            </div>

            <!-- Date Range Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'HR.PAYROLL.DATE_RANGE' | translate }}
              </h3>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.PAYROLL.START_DATE' | translate }} *
                  </label>
                  <input 
                    type="date" 
                    pInputText 
                    [(ngModel)]="currentPayroll.startDate" 
                    [name]="'startDate'"
                    class="w-full" 
                    required
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.PAYROLL.END_DATE' | translate }} *
                  </label>
                  <input 
                    type="date" 
                    pInputText 
                    [(ngModel)]="currentPayroll.endDate" 
                    [name]="'endDate'"
                    class="w-full" 
                    required
                  />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.PAYROLL.PAYMENT_DATE' | translate }}
                  </label>
                  <input 
                    type="date" 
                    pInputText 
                    [(ngModel)]="currentPayroll.paymentDate" 
                    [name]="'paymentDate'"
                    class="w-full"
                  />
                </div>
              </div>
            </div>

            <!-- Notes Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'HR.PAYROLL.ADDITIONAL_INFO' | translate }}
              </h3>
              <div>
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'HR.PAYROLL.NOTES' | translate }}
                </label>
                <textarea 
                  pInputText 
                  [(ngModel)]="currentPayroll.notes" 
                  [name]="'notes'"
                  class="w-full" 
                  rows="4"
                  [placeholder]="'HR.PAYROLL.NOTES_PLACEHOLDER' | translate">
                </textarea>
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
    .payroll-list-container { padding: 20px; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .filters { display: flex; gap: 10px; margin-bottom: 20px; }
    .form-content { display: flex; flex-direction: column; gap: 15px; }
    .form-row { display: flex; flex-direction: column; gap: 5px; }
    .status-badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
    .status-draft { background-color: #9e9e9e; color: white; }
    .status-calculated { background-color: #2196f3; color: white; }
    .status-approved { background-color: #4caf50; color: white; }
    .status-paid { background-color: #8bc34a; color: white; }
  `]
})
export class PayrollListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['hr-payroll'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  dialogVisible = false;
  currentPayroll: any = {};

  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    this.initializeTableConfig();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-money-bill',
        title: 'HR.PAYROLL.TITLE',
        subtitle: 'HR.PAYROLL.SUBTITLE',
        addButton: {
          label: 'HR.PAYROLL.ADD',
          handler: () => this.onAdd(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'payrollNumber',
          header: 'HR.PAYROLL.PAYROLL_NUMBER',
          type: 'text',
          sortable: true,
        },
        {
          field: 'period',
          header: 'HR.PAYROLL.PERIOD',
          type: 'custom',
          sortable: false,
          template: (row: any) => `${row.periodYear}/${row.periodMonth}`,
        },
        {
          field: 'totalEmployees',
          header: 'HR.PAYROLL.TOTAL_EMPLOYEES',
          type: 'number',
          sortable: true,
        },
        {
          field: 'totalGross',
          header: 'HR.PAYROLL.TOTAL_GROSS',
          type: 'number',
          sortable: true,
          format: (value: any) => value ? value.toFixed(2) : '0.00',
        },
        {
          field: 'totalNet',
          header: 'HR.PAYROLL.TOTAL_NET',
          type: 'number',
          sortable: true,
          format: (value: any) => value ? value.toFixed(2) : '0.00',
        },
        {
          field: 'status',
          header: 'HR.PAYROLL.STATUS',
          type: 'tag',
          sortable: true,
          tagValueKey: (value: any) => {
            const map: Record<string, string> = {
              draft: 'HR.PAYROLL.STATUS_DRAFT',
              calculated: 'HR.PAYROLL.STATUS_CALCULATED',
              approved: 'HR.PAYROLL.STATUS_APPROVED',
              paid: 'HR.PAYROLL.STATUS_PAID',
            };
            return map[value] || value;
          },
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              draft: 'secondary',
              calculated: 'info',
              approved: 'success',
              paid: 'success',
            };
            return map[value] || 'secondary';
          },
        },
      ],
      filters: [
        {
          field: 'periodYear',
          type: 'number',
          label: 'HR.PAYROLL.YEAR',
          placeholder: 'HR.PAYROLL.YEAR',
          min: 2000,
          max: 2100,
        },
        {
          field: 'periodMonth',
          type: 'number',
          label: 'HR.PAYROLL.MONTH',
          placeholder: 'HR.PAYROLL.MONTH',
          min: 1,
          max: 12,
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'COMMON.VIEW',
          handler: (row: any) => this.onView(row),
        },
        {
          type: 'custom',
          icon: 'pi pi-calculator',
          severity: 'warn',
          tooltip: 'HR.PAYROLL.CALCULATE',
          handler: (row: any) => this.onCalculate(row),
          visible: (row: any) => row.status === 'draft',
        },
        {
          type: 'custom',
          icon: 'pi pi-check',
          severity: 'success',
          tooltip: 'HR.PAYROLL.APPROVE',
          handler: (row: any) => this.onApprove(row),
          visible: (row: any) => row.status === 'calculated',
        },
        {
          type: 'custom',
          icon: 'pi pi-money-bill',
          severity: 'info',
          tooltip: 'HR.PAYROLL.PAY',
          handler: (row: any) => this.onPay(row),
          visible: (row: any) => row.status === 'approved',
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {};
          if (params.periodYear) {
            queryParams.periodYear = params.periodYear;
          }
          if (params.periodMonth) {
            queryParams.periodMonth = params.periodMonth;
          }
          const result = await this.trpc.client.hr.payrollRuns.findAll.query(queryParams);
          return {
            items: result || [],
            total: result?.length || 0,
          };
        } catch (error) {
          console.error('Error loading payrolls:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('HR.PAYROLL.ERROR_LOADING'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 10,
        rowsPerPageOptions: [10, 25, 50, 100],
      },
      emptyMessage: 'HR.PAYROLL.NO_DATA',
    };
    this.cdr.detectChanges();
  }

  onAdd() {
    this.currentPayroll = {
      periodYear: new Date().getFullYear(),
      periodMonth: new Date().getMonth() + 1,
      paymentDate: null,
      notes: null,
    };
    this.dialogVisible = true;
  }

  onView(payroll: any) {
    this.router.navigate(['/hr/payroll', payroll.id]);
  }

  async onCalculate(payroll: any) {
    try {
      await this.trpc.client.hr.payrollRuns.calculate.mutate({
        id: payroll.id,
        calculatedBy: 'current-user-id', // TODO: Get from auth service
      });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('HR.PAYROLL.CALCULATE_SUCCESS'),
      });
      this.baseTable?.reload();
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('HR.PAYROLL.CALCULATE_ERROR'),
      });
    }
  }

  async onApprove(payroll: any) {
    try {
      await this.trpc.client.hr.payrollRuns.approve.mutate({
        id: payroll.id,
        approvedBy: 'current-user-id', // TODO: Get from auth service
      });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('HR.PAYROLL.APPROVE_SUCCESS'),
      });
      this.baseTable?.reload();
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('HR.PAYROLL.APPROVE_ERROR'),
      });
    }
  }

  async onPay(payroll: any) {
    try {
      await this.trpc.client.hr.payrollRuns.pay.mutate({ id: payroll.id });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('HR.PAYROLL.PAY_SUCCESS'),
      });
      this.baseTable?.reload();
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('HR.PAYROLL.PAY_ERROR'),
      });
    }
  }

  async onSave() {
    try {
      // Prepare data - convert date strings to Date objects
      const dataToSave: any = { ...this.currentPayroll };
      
      // Convert date strings to Date objects
      if (dataToSave.startDate) {
        const date = new Date(dataToSave.startDate);
        dataToSave.startDate = !isNaN(date.getTime()) ? date : null;
      }
      if (dataToSave.endDate) {
        const date = new Date(dataToSave.endDate);
        dataToSave.endDate = !isNaN(date.getTime()) ? date : null;
      }
      if (dataToSave.paymentDate) {
        const date = new Date(dataToSave.paymentDate);
        dataToSave.paymentDate = !isNaN(date.getTime()) ? date : null;
      } else {
        dataToSave.paymentDate = null;
      }
      
      // Convert empty strings to null for optional fields
      if (dataToSave.notes === '' || dataToSave.notes === undefined) {
        dataToSave.notes = null;
      }
      
      await this.trpc.client.hr.payrollRuns.create.mutate(dataToSave);
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('HR.PAYROLL.CREATE_SUCCESS'),
      });
      this.dialogVisible = false;
      this.baseTable?.reload();
    } catch (error: any) {
      console.error('Error saving payroll:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error?.message || this.translate.instant('HR.PAYROLL.SAVE_ERROR'),
      });
    }
  }
}

