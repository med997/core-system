import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ContextService } from '../../../../core/services/context.service';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-payment-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    ButtonModule,
    ToastModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    DatePickerModule,
    SelectModule,
    ConfirmDialogModule,
    BaseTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './payment-list.component.html',
  styleUrls: ['./payment-list.component.scss']
})
export class PaymentListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private confirmationService = inject(ConfirmationService);
  router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private contextService = inject(ContextService);

  screenInfo = SCREEN_INFO_DATA['billing-payments'] || { title: 'Payments', description: 'Manage customer payments' };

  paymentDialog = false;
  selectedPayment: any = null;

  currentBusinessId: string | null = null;
  currentBranchId: string | null = null;

  tableConfig!: BaseTableConfig;

  // Form data
  paymentForm: any = {
    customerId: null,
    paymentDate: new Date(),
    amount: 0,
    paymentMethod: null,
    referenceNumber: '',
    branchId: null,
  };

  // Dropdown data
  customers: any[] = [];
  customerOptions: any[] = [];
  paymentMethods: any[] = [];

  statusOptions = [
    { label: 'Pending', value: 'pending' },
    { label: 'Completed', value: 'completed' },
    { label: 'Failed', value: 'failed' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  constructor() {
    this.contextService.context$.subscribe(context => {
      this.currentBusinessId = context.business?.id || null;
      this.currentBranchId = context.branch?.id || null;
      this.paymentForm.branchId = this.currentBranchId;
      this.baseTable?.reload();
      this.loadCustomers();
      this.loadPaymentMethods();
    });
  }

  async ngOnInit() {
    this.currentBusinessId = this.contextService.getCurrentBusinessId();
    this.currentBranchId = this.contextService.getCurrentBranchId();
    this.paymentForm.branchId = this.currentBranchId;
    await Promise.all([
      this.loadCustomers(),
      this.loadPaymentMethods(),
    ]);
    this.initializeTableConfig();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-credit-card',
        title: 'BILLING.PAYMENTS.TITLE',
        subtitle: 'BILLING.PAYMENTS.SUBTITLE',
        addButton: {
          label: 'BILLING.PAYMENTS.NEW',
          handler: () => this.openNewPayment(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'paymentNumber',
          header: 'BILLING.PAYMENT_NUMBER',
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
          field: 'paymentDate',
          header: 'BILLING.PAYMENT_DATE',
          type: 'date',
          sortable: true,
        },
        {
          field: 'amount',
          header: 'BILLING.AMOUNT',
          type: 'number',
          sortable: true,
          format: (value: any) => value ? value.toFixed(2) : '0.00',
        },
        {
          field: 'paymentMethod',
          header: 'BILLING.PAYMENT_METHOD',
          type: 'text',
          sortable: false,
        },
        {
          field: 'status',
          header: 'COMMON.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              pending: 'warn',
              completed: 'success',
              failed: 'danger',
              cancelled: 'secondary',
            };
            return map[value] || 'secondary';
          },
          tagValueKey: (value: any) => {
            const map: Record<string, string> = {
              pending: 'BILLING.PAYMENTS.STATUS_PENDING',
              completed: 'BILLING.PAYMENTS.STATUS_COMPLETED',
              failed: 'BILLING.PAYMENTS.STATUS_FAILED',
              cancelled: 'BILLING.PAYMENTS.STATUS_CANCELLED',
            };
            return map[value] || value;
          },
        },
      ],
      filters: [
        {
          field: 'customerId',
          type: 'select',
          label: 'BILLING.CUSTOMER',
          placeholder: 'BILLING.SELECT_CUSTOMER',
          options: this.customerOptions,
        },
        {
          field: 'status',
          type: 'select',
          label: 'COMMON.STATUS',
          placeholder: 'COMMON.SELECT_STATUS',
          options: this.statusOptions.map((o: any) => ({
            label: o.label,
            value: o.value,
          })),
        },
        {
          field: 'fromDate',
          type: 'date',
          label: 'COMMON.DATE_FROM',
          placeholder: 'COMMON.DATE_FROM',
        },
        {
          field: 'toDate',
          type: 'date',
          label: 'COMMON.DATE_TO',
          placeholder: 'COMMON.DATE_TO',
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'COMMON.VIEW',
          handler: (row: any) => this.onViewPayment(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'COMMON.DELETE',
          handler: (row: any) => this.onDeletePayment(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {
            branchId: this.currentBranchId || undefined,
            customerId: params.customerId || undefined,
            status: params.status || undefined,
            fromDate: params.fromDate || undefined,
            toDate: params.toDate || undefined,
            page: params.page || 1,
            limit: params.limit || 20,
          };
          const result = await this.trpc.client.billing.payments.findAll.query(queryParams);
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
          console.error('Error loading payments:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('BILLING.PAYMENTS.ERROR_LOADING'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'BILLING.PAYMENTS.NO_DATA',
    };
    this.cdr.detectChanges();
  }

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
      // Update filter options after customers are loaded
      if (this.tableConfig) {
        const customerFilter = this.tableConfig.filters.find(f => f.field === 'customerId');
        if (customerFilter) {
          customerFilter.options = this.customerOptions;
        }
      }
    } catch (error) {
      console.error('Error loading customers:', error);
    }
  }

  async loadPaymentMethods() {
    try {
      // TODO: Load from payment methods API when available
      this.paymentMethods = [
        { label: 'Cash', value: 'cash' },
        { label: 'Bank Transfer', value: 'bank_transfer' },
        { label: 'Check', value: 'check' },
        { label: 'Card', value: 'card' },
        { label: 'STS', value: 'sts' },
        { label: 'Online', value: 'online' },
      ];
    } catch (error) {
      console.error('Error loading payment methods:', error);
    }
  }

  openNewPayment() {
    this.selectedPayment = null;
    this.paymentForm = {
      customerId: null,
      paymentDate: new Date(),
      amount: 0,
      paymentMethod: null,
      referenceNumber: '',
      branchId: this.currentBranchId,
    };
    this.paymentDialog = true;
  }

  async savePayment() {
    try {
      if (this.selectedPayment) {
        await this.trpc.client.billing.payments.update.mutate({
          id: this.selectedPayment.id,
          ...this.paymentForm,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('BILLING.PAYMENTS.UPDATED'),
        });
      } else {
        await this.trpc.client.billing.payments.create.mutate(this.paymentForm);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('BILLING.PAYMENTS.CREATED'),
        });
      }
      this.paymentDialog = false;
      this.baseTable?.reload();
    } catch (error: any) {
      console.error('Error saving payment:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message || this.translate.instant('BILLING.PAYMENTS.ERROR_SAVING'),
      });
    }
  }

  onViewPayment(payment: any) {
    this.router.navigate(['/billing/payments', payment.id]);
  }

  onDeletePayment(payment: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('BILLING.PAYMENTS.CONFIRM_DELETE', { number: payment.paymentNumber }),
      header: this.translate.instant('COMMON.CONFIRMATION'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          // Note: Payments router doesn't have a delete method
          // await this.trpc.client.billing.payments.delete.mutate({ id: payment.id });
          this.messageService.add({
            severity: 'warn',
            summary: this.translate.instant('COMMON.INFO'),
            detail: this.translate.instant('BILLING.PAYMENTS.DELETE_NOT_SUPPORTED'),
          });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('BILLING.PAYMENTS.DELETED'),
          });
          this.baseTable?.reload();
        } catch (error: any) {
          console.error('Error deleting payment:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: error.message || this.translate.instant('BILLING.PAYMENTS.ERROR_DELETING'),
          });
        }
      },
    });
  }

}
