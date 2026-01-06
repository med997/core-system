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
import { TextareaModule } from 'primeng/textarea';
import { FormsModule } from '@angular/forms';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ContextService } from '../../../../core/services/context.service';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-disconnection-list',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    TranslateModule,
    ToastModule,
    DialogModule,
    InputTextModule,
    DatePickerModule,
    SelectModule,
    TextareaModule,
    FormsModule,
    BaseTableComponent,
  ],
  providers: [MessageService],
  templateUrl: './disconnection-list.component.html',
  styleUrls: ['./disconnection-list.component.scss']
})
export class DisconnectionListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private contextService = inject(ContextService);

  screenInfo = SCREEN_INFO_DATA['billing-disconnections'] || { title: 'Disconnections', description: 'Manage service disconnections' };

  currentBusinessId: string | null = null;
  currentBranchId: string | null = null;

  tableConfig!: BaseTableConfig;

  statusOptions = [
    { label: 'All', value: null },
    { label: 'Pending', value: 'pending' },
    { label: 'Completed', value: 'completed' },
    { label: 'Cancelled', value: 'cancelled' },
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
        icon: 'pi pi-ban',
        title: 'BILLING.DISCONNECTIONS.TITLE',
        subtitle: 'BILLING.DISCONNECTIONS.SUBTITLE',
        addButton: {
          label: 'BILLING.DISCONNECTIONS.NEW',
          handler: () => this.onCreateDisconnection(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'orderNumber',
          header: 'BILLING.ORDER_NUMBER',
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
          field: 'orderDate',
          header: 'BILLING.DATE',
          type: 'date',
          sortable: true,
        },
        {
          field: 'reason',
          header: 'BILLING.REASON',
          type: 'text',
          sortable: false,
        },
        {
          field: 'status',
          header: 'BILLING.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              pending: 'warn',
              completed: 'success',
              cancelled: 'secondary',
            };
            return map[value] || 'secondary';
          },
          tagValueKey: (value: any) => {
            const map: Record<string, string> = {
              pending: 'BILLING.DISCONNECTIONS.STATUS_PENDING',
              completed: 'BILLING.DISCONNECTIONS.STATUS_COMPLETED',
              cancelled: 'BILLING.DISCONNECTIONS.STATUS_CANCELLED',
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
          handler: (row: any) => this.onViewDisconnection(row),
        },
        {
          type: 'custom',
          icon: 'pi pi-refresh',
          severity: 'success',
          tooltip: 'BILLING.DISCONNECTIONS.RECONNECT',
          handler: (row: any) => this.onReconnect(row),
          visible: (row: any) => row.status === 'completed',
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
          const result: any = await this.trpc.client.billing.disconnections.findAll.query(queryParams);
          // API might return array or { items, total }
          if (Array.isArray(result)) {
            return {
              items: result || [],
              total: result?.length || 0,
            };
          }
          return {
            items: result?.items || result || [],
            total: result?.total || result?.length || 0,
          };
        } catch (error) {
          console.error('Error loading disconnections:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('BILLING.DISCONNECTIONS.ERROR_LOADING'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'BILLING.DISCONNECTIONS.NO_DATA',
    };
    this.cdr.detectChanges();
  }

  disconnectionDialog = false;
  selectedDisconnection: any = null;
  disconnectionForm: any = {
    customerId: null,
    reason: '',
    orderDate: new Date(),
    notes: '',
  };

  customers: any[] = [];
  customerOptions: any[] = [];

  reasonOptions = [
    { label: 'Non-Payment', value: 'non_payment' },
    { label: 'Safety Issue', value: 'safety_issue' },
    { label: 'Maintenance', value: 'maintenance' },
    { label: 'Customer Request', value: 'customer_request' },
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

  onCreateDisconnection() {
    this.selectedDisconnection = null;
    this.disconnectionForm = {
      customerId: null,
      reason: '',
      orderDate: new Date(),
      notes: '',
    };
    this.disconnectionDialog = true;
  }

  async saveDisconnection() {
    try {
      await this.trpc.client.billing.disconnections.create.mutate(this.disconnectionForm);
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('BILLING.DISCONNECTIONS.CREATED'),
      });
      this.disconnectionDialog = false;
      this.baseTable?.reload();
    } catch (error: any) {
      console.error('Error saving disconnection:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message || this.translate.instant('BILLING.DISCONNECTIONS.ERROR_SAVING'),
      });
    }
  }

  onViewDisconnection(disconnection: any) {
    // TODO: Navigate to disconnection detail
    console.log('View disconnection:', disconnection);
  }

  onReconnect(disconnection: any) {
    // TODO: Implement reconnect
    this.messageService.add({
      severity: 'info',
      summary: this.translate.instant('BILLING.INFO'),
      detail: 'Reconnect functionality coming soon',
    });
  }

}

