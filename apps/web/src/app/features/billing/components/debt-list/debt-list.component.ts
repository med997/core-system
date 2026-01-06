import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { FormsModule } from '@angular/forms';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ContextService } from '../../../../core/services/context.service';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-debt-list',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    TranslateModule,
    ToastModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    DatePickerModule,
    SelectModule,
    TextareaModule,
    FormsModule,
    BaseTableComponent,
  ],
  providers: [MessageService],
  templateUrl: './debt-list.component.html',
  styleUrls: ['./debt-list.component.scss']
})
export class DebtListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private contextService = inject(ContextService);

  screenInfo = SCREEN_INFO_DATA['billing-debts'] || { title: 'Debts Management', description: 'Manage customer debts' };

  currentBusinessId: string | null = null;
  currentBranchId: string | null = null;

  tableConfig!: BaseTableConfig;

  statusOptions = [
    { label: 'All', value: null },
    { label: 'Active', value: 'active' },
    { label: 'Settled', value: 'settled' },
    { label: 'Written Off', value: 'written_off' },
  ];

  constructor() {
    this.contextService.context$.subscribe(context => {
      this.currentBusinessId = context.business?.id || null;
      this.currentBranchId = context.branch?.id || null;
      this.baseTable?.reload();
    });
  }

  async ngOnInit() {
    this.currentBusinessId = this.contextService.getCurrentBusinessId();
    this.currentBranchId = this.contextService.getCurrentBranchId();
    await this.loadCustomers();
    this.initializeTableConfig();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-money-bill',
        title: 'BILLING.DEBTS.TITLE',
        subtitle: 'BILLING.DEBTS.SUBTITLE',
        addButton: {
          label: 'BILLING.DEBTS.NEW',
          handler: () => this.onCreateDebt(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'debtNumber',
          header: 'BILLING.DEBT_NUMBER',
          type: 'text',
          sortable: true,
        },
        {
          field: 'customer',
          header: 'BILLING.CUSTOMER',
          type: 'custom',
          sortable: false,
          template: (row: any, field: string) => row.customer?.name || '-',
        },
        {
          field: 'debtDate',
          header: 'BILLING.DATE',
          type: 'date',
          sortable: true,
        },
        {
          field: 'amount',
          header: 'BILLING.AMOUNT',
          type: 'number',
          sortable: true,
          format: (value: any) => value ? `${value.toFixed(2)} YER` : '0.00 YER',
        },
        {
          field: 'remainingAmount',
          header: 'BILLING.REMAINING',
          type: 'number',
          sortable: true,
          format: (value: any) => value ? `${value.toFixed(2)} YER` : '0.00 YER',
        },
        {
          field: 'status',
          header: 'BILLING.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              active: 'danger',
              settled: 'success',
              written_off: 'secondary',
            };
            return map[value] || 'secondary';
          },
          tagValueKey: (value: any) => {
            const map: Record<string, string> = {
              active: 'BILLING.DEBTS.STATUS_ACTIVE',
              settled: 'BILLING.DEBTS.STATUS_SETTLED',
              written_off: 'BILLING.DEBTS.STATUS_WRITTEN_OFF',
            };
            return map[value] || value;
          },
        },
      ],
      filters: [
        {
          field: 'status',
          type: 'select',
          label: 'BILLING.STATUS',
          placeholder: 'COMMON.ALL',
          options: this.statusOptions.filter((o: any) => o.value !== null).map((o: any) => ({
            label: o.label,
            value: o.value,
          })),
        },
        {
          field: 'fromDate',
          type: 'date',
          label: 'BILLING.FROM_DATE',
          placeholder: 'BILLING.FROM_DATE',
        },
        {
          field: 'toDate',
          type: 'date',
          label: 'BILLING.TO_DATE',
          placeholder: 'BILLING.TO_DATE',
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'COMMON.VIEW',
          handler: (row: any) => this.onViewDebt(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {
            branchId: this.currentBranchId || undefined,
            status: params.status || undefined,
            customerId: params.customerId || undefined,
            fromDate: params.fromDate || undefined,
            toDate: params.toDate || undefined,
            page: params.page || 1,
            limit: params.limit || 20,
          };
          const result = await this.trpc.client.billing.debts.findAll.query(queryParams);
          // API might return { items, total } or array
          if (Array.isArray(result)) {
            return {
              items: result || [],
              total: result?.length || 0,
            };
          }
          return {
            items: result?.items || [],
            total: result?.total || 0,
          };
        } catch (error) {
          console.error('Error loading debts:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('BILLING.DEBTS.ERROR_LOADING'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'BILLING.DEBTS.NO_DATA',
    };
    this.cdr.detectChanges();
  }

  debtDialog = false;
  selectedDebt: any = null;
  debtForm: any = {
    customerId: null,
    debtType: 'invoice',
    originalAmount: 0,
    dueDate: null as Date | null,
    notes: '',
  };

  customers: any[] = [];
  customerOptions: any[] = [];

  debtTypeOptions = [
    { label: 'Invoice', value: 'invoice' },
    { label: 'Penalty', value: 'penalty' },
    { label: 'Other', value: 'other' },
  ];

  async loadCustomers() {
    try {
      const result = await this.trpc.client.billing.customers.findAll.query({
        page: 1,
        limit: 1000,
      });
      this.customers = result.items || [];
      this.customerOptions = this.customers.map(c => ({
        label: `${c.name} (${c.customerNumber})`,
        value: c.id,
      }));
    } catch (error) {
      console.error('Error loading customers:', error);
    }
  }

  onCreateDebt() {
    this.selectedDebt = null;
    this.debtForm = {
      customerId: null,
      debtType: 'invoice',
      originalAmount: 0,
      dueDate: null,
      notes: '',
    };
    this.debtDialog = true;
  }

  async saveDebt() {
    try {
      if (this.selectedDebt) {
        // Update not implemented yet
        this.messageService.add({
          severity: 'info',
          summary: this.translate.instant('BILLING.INFO'),
          detail: 'Update debt functionality coming soon',
        });
      } else {
        await this.trpc.client.billing.debts.create.mutate(this.debtForm);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('BILLING.DEBTS.CREATED'),
        });
        this.debtDialog = false;
        this.baseTable?.reload();
      }
    } catch (error: any) {
      console.error('Error saving debt:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message || this.translate.instant('BILLING.DEBTS.ERROR_SAVING'),
      });
    }
  }

  onViewDebt(debt: any) {
    // TODO: Navigate to debt detail
    console.log('View debt:', debt);
  }

  onSettleDebt(debt: any) {
    // TODO: Implement settle debt
    this.messageService.add({
      severity: 'info',
      summary: this.translate.instant('BILLING.INFO'),
      detail: 'Settle debt functionality coming soon',
    });
  }

  onWriteOffDebt(debt: any) {
    // TODO: Implement write off debt
    this.messageService.add({
      severity: 'info',
      summary: this.translate.instant('BILLING.INFO'),
      detail: 'Write off debt functionality coming soon',
    });
  }

}

