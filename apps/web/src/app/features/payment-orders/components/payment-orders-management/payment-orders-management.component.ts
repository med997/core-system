import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { OrganizationService } from '../../../../core/organization/organization.service';

@Component({
  selector: 'app-payment-orders-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    TableModule,
    TabsModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    InputNumberModule,
    DatePickerModule,
    SelectModule,
    ToastModule,
    TranslateModule,
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">{{ 'PAYMENT_ORDERS.TITLE' | translate }}</h2>
        <div class="flex gap-2">
          <p-button
            [label]="'PAYMENT_ORDERS.SUMMARY' | translate"
            icon="pi pi-chart-bar"
            (click)="showSummary = !showSummary"
            [outlined]="!showSummary"
          ></p-button>
          <p-button
            [label]="'PAYMENT_ORDERS.NEW_ORDER' | translate"
            icon="pi pi-plus"
            (click)="openOrderDialog()"
          ></p-button>
        </div>
      </div>

      <!-- Summary Cards -->
      <div *ngIf="showSummary && summary" class="grid grid-cols-5 gap-4 mb-6">
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div class="text-sm text-blue-600 font-medium mb-1">{{ 'PAYMENT_ORDERS.TOTAL' | translate }}</div>
          <div class="text-2xl font-bold text-blue-900">{{ summary.counts.total }}</div>
          <div class="text-xs text-blue-600 mt-1">{{ summary.amounts.total | number: '1.2-2' }} YER</div>
        </div>
        <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div class="text-sm text-yellow-600 font-medium mb-1">{{ 'PAYMENT_ORDERS.PENDING' | translate }}</div>
          <div class="text-2xl font-bold text-yellow-900">{{ summary.counts.pending }}</div>
          <div class="text-xs text-yellow-600 mt-1">{{ summary.amounts.pending | number: '1.2-2' }} YER</div>
        </div>
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div class="text-sm text-blue-600 font-medium mb-1">{{ 'PAYMENT_ORDERS.APPROVED' | translate }}</div>
          <div class="text-2xl font-bold text-blue-900">{{ summary.counts.approved }}</div>
          <div class="text-xs text-blue-600 mt-1">{{ summary.amounts.approved | number: '1.2-2' }} YER</div>
        </div>
        <div class="bg-green-50 border border-green-200 rounded-lg p-4">
          <div class="text-sm text-green-600 font-medium mb-1">{{ 'PAYMENT_ORDERS.PAID' | translate }}</div>
          <div class="text-2xl font-bold text-green-900">{{ summary.counts.paid }}</div>
          <div class="text-xs text-green-600 mt-1">{{ summary.amounts.paid | number: '1.2-2' }} YER</div>
        </div>
        <div class="bg-red-50 border border-red-200 rounded-lg p-4">
          <div class="text-sm text-red-600 font-medium mb-1">{{ 'PAYMENT_ORDERS.CANCELLED' | translate }}</div>
          <div class="text-2xl font-bold text-red-900">{{ summary.counts.cancelled }}</div>
        </div>
      </div>

      <p-tabs value="0">
        <p-tablist>
          <p-tab value="0">{{ 'PAYMENT_ORDERS.ALL_ORDERS' | translate }}</p-tab>
          <p-tab value="1">{{ 'PAYMENT_ORDERS.PENDING_ORDERS' | translate }}</p-tab>
        </p-tablist>
        <p-tabpanels>
          <!-- All Orders Tab -->
          <p-tabpanel value="0">
            <div class="mb-4 flex gap-2 flex-wrap">
              <p-select
                [options]="statusOptions"
                [(ngModel)]="selectedStatus"
                [placeholder]="'PAYMENT_ORDERS.FILTER_BY_STATUS' | translate"
                [showClear]="true"
                (selectionChange)="onFilterChange()"
              ></p-select>
              <p-select
                [options]="sourceSystemOptions"
                [(ngModel)]="selectedSourceSystem"
                [placeholder]="'PAYMENT_ORDERS.FILTER_BY_SOURCE' | translate"
                [showClear]="true"
                (selectionChange)="onFilterChange()"
              ></p-select>
              <p-select
                [options]="beneficiaryTypeOptions"
                [(ngModel)]="selectedBeneficiaryType"
                [placeholder]="'PAYMENT_ORDERS.FILTER_BY_BENEFICIARY' | translate"
                [showClear]="true"
                (selectionChange)="onFilterChange()"
              ></p-select>
              <p-datepicker
                [(ngModel)]="dateFrom"
                [showIcon]="true"
                dateFormat="yy-mm-dd"
                [placeholder]="'PAYMENT_ORDERS.DATE_FROM' | translate"
                (dateChange)="onFilterChange()"
              ></p-datepicker>
              <p-datepicker
                [(ngModel)]="dateTo"
                [showIcon]="true"
                dateFormat="yy-mm-dd"
                [placeholder]="'PAYMENT_ORDERS.DATE_TO' | translate"
                (dateChange)="onFilterChange()"
              ></p-datepicker>
            </div>

            <p-table [value]="orders || []" styleClass="p-datatable-sm" [loading]="loading">
              <ng-template pTemplate="header">
                <tr>
                  <th style="width: 120px">{{ 'PAYMENT_ORDERS.NUMBER' | translate }}</th>
                  <th style="width: 100px">{{ 'PAYMENT_ORDERS.DATE' | translate }}</th>
                  <th>{{ 'PAYMENT_ORDERS.BENEFICIARY' | translate }}</th>
                  <th style="width: 120px">{{ 'PAYMENT_ORDERS.SOURCE' | translate }}</th>
                  <th class="text-right" style="width: 120px">{{ 'PAYMENT_ORDERS.AMOUNT' | translate }}</th>
                  <th style="width: 100px">{{ 'PAYMENT_ORDERS.STATUS' | translate }}</th>
                  <th style="width: 150px">{{ 'PAYMENT_ORDERS.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-order>
                <tr>
                  <td class="font-mono text-sm">{{ order.paymentOrderNumber }}</td>
                  <td>{{ order.createdAt | date: 'shortDate' }}</td>
                  <td class="font-semibold">{{ order.beneficiaryName }}</td>
                  <td>
                    <span class="px-2 py-1 rounded text-xs font-semibold bg-purple-100 text-purple-800">
                      {{ 'PAYMENT_ORDERS.SOURCE_VALUES.' + order.sourceSystem.toUpperCase() | translate }}
                    </span>
                  </td>
                  <td class="text-right font-mono font-semibold">{{ order.amount | number: '1.2-2' }}</td>
                  <td>
                    <span
                      [class]="
                        'px-2 py-1 rounded text-xs font-semibold ' +
                        (order.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : order.status === 'approved'
                          ? 'bg-blue-100 text-blue-800'
                          : order.status === 'paid'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800')
                      "
                    >
                      {{ 'PAYMENT_ORDERS.STATUS_VALUES.' + order.status.toUpperCase() | translate }}
                    </span>
                  </td>
                  <td>
                    <div class="flex gap-2">
                      <p-button
                        icon="pi pi-eye"
                        styleClass="p-button-text p-button-sm"
                        (click)="viewOrder(order)"
                      ></p-button>
                      <p-button
                        *ngIf="order.status === 'pending'"
                        icon="pi pi-check"
                        styleClass="p-button-text p-button-sm"
                        (click)="approveOrder(order)"
                        [title]="'PAYMENT_ORDERS.APPROVE' | translate"
                      ></p-button>
                      <p-button
                        *ngIf="order.status === 'approved'"
                        icon="pi pi-money-bill"
                        styleClass="p-button-text p-button-sm"
                        (click)="openPayDialog(order)"
                        [title]="'PAYMENT_ORDERS.PAY' | translate"
                      ></p-button>
                      <p-button
                        *ngIf="order.status !== 'paid' && order.status !== 'cancelled'"
                        icon="pi pi-times"
                        styleClass="p-button-text p-button-sm p-button-danger"
                        (click)="cancelOrder(order)"
                        [title]="'PAYMENT_ORDERS.CANCEL' | translate"
                      ></p-button>
                    </div>
                  </td>
                </tr>
              </ng-template>
            </p-table>
          </p-tabpanel>

          <!-- Pending Orders Tab -->
          <p-tabpanel value="1">
            <p-table [value]="pendingOrders || []" styleClass="p-datatable-sm" [loading]="loadingPending">
              <ng-template pTemplate="header">
                <tr>
                  <th style="width: 120px">{{ 'PAYMENT_ORDERS.NUMBER' | translate }}</th>
                  <th style="width: 100px">{{ 'PAYMENT_ORDERS.DATE' | translate }}</th>
                  <th>{{ 'PAYMENT_ORDERS.BENEFICIARY' | translate }}</th>
                  <th style="width: 120px">{{ 'PAYMENT_ORDERS.SOURCE' | translate }}</th>
                  <th class="text-right" style="width: 120px">{{ 'PAYMENT_ORDERS.AMOUNT' | translate }}</th>
                  <th style="width: 150px">{{ 'PAYMENT_ORDERS.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-order>
                <tr>
                  <td class="font-mono text-sm">{{ order.paymentOrderNumber }}</td>
                  <td>{{ order.createdAt | date: 'shortDate' }}</td>
                  <td class="font-semibold">{{ order.beneficiaryName }}</td>
                  <td>
                    <span class="px-2 py-1 rounded text-xs font-semibold bg-purple-100 text-purple-800">
                      {{ 'PAYMENT_ORDERS.SOURCE_VALUES.' + order.sourceSystem.toUpperCase() | translate }}
                    </span>
                  </td>
                  <td class="text-right font-mono font-semibold">{{ order.amount | number: '1.2-2' }}</td>
                  <td>
                    <div class="flex gap-2">
                      <p-button
                        icon="pi pi-check"
                        styleClass="p-button-text p-button-sm"
                        (click)="approveOrder(order)"
                        [title]="'PAYMENT_ORDERS.APPROVE' | translate"
                      ></p-button>
                      <p-button
                        icon="pi pi-times"
                        styleClass="p-button-text p-button-sm p-button-danger"
                        (click)="cancelOrder(order)"
                        [title]="'PAYMENT_ORDERS.CANCEL' | translate"
                      ></p-button>
                    </div>
                  </td>
                </tr>
              </ng-template>
            </p-table>
          </p-tabpanel>
        </p-tabpanels>
      </p-tabs>

      <!-- Payment Order Dialog -->
      <p-dialog
        [(visible)]="orderDialog"
        [header]="'PAYMENT_ORDERS.NEW_ORDER' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '900px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'PAYMENT_ORDERS.SOURCE_SYSTEM' | translate }} *</label>
              <p-select
                [options]="sourceSystemOptions"
                [(ngModel)]="orderForm.sourceSystem"
                [placeholder]="'PAYMENT_ORDERS.SELECT_SOURCE' | translate"
                class="w-full"
                optionLabel="label"
                optionValue="value"
                (selectionChange)="onSourceSystemChange($event)"
                required
              ></p-select>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'PAYMENT_ORDERS.SOURCE_TYPE' | translate }} *</label>
              <p-select
                [options]="sourceTypeOptions"
                [(ngModel)]="orderForm.sourceType"
                [placeholder]="'PAYMENT_ORDERS.SELECT_TYPE' | translate"
                class="w-full"
                optionLabel="label"
                optionValue="value"
                required
              ></p-select>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'PAYMENT_ORDERS.SOURCE_REFERENCE' | translate }}</label>
              <input pInputText [(ngModel)]="orderForm.sourceReference" class="w-full" />
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'PAYMENT_ORDERS.BENEFICIARY_TYPE' | translate }} *</label>
              <p-select
                [options]="beneficiaryTypeOptions"
                [(ngModel)]="orderForm.beneficiaryType"
                [placeholder]="'PAYMENT_ORDERS.SELECT_BENEFICIARY_TYPE' | translate"
                class="w-full"
                optionLabel="label"
                optionValue="value"
                required
              ></p-select>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'PAYMENT_ORDERS.BENEFICIARY_NAME' | translate }} *</label>
              <input pInputText [(ngModel)]="orderForm.beneficiaryName" class="w-full" required />
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'PAYMENT_ORDERS.BENEFICIARY_ACCOUNT' | translate }}</label>
              <input pInputText [(ngModel)]="orderForm.beneficiaryAccount" class="w-full" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'PAYMENT_ORDERS.AMOUNT' | translate }} *</label>
              <p-inputNumber
                [(ngModel)]="orderForm.amount"
                [showButtons]="true"
                [min]="0"
                
                class="w-full"
                required
              ></p-inputNumber>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'PAYMENT_ORDERS.CURRENCY' | translate }}</label>
              <p-select
                [options]="currencyOptions"
                [(ngModel)]="orderForm.currency"
                class="w-full"
                optionLabel="label"
                optionValue="value"
              ></p-select>
            </div>
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'PAYMENT_ORDERS.DESCRIPTION' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="orderForm.description" rows="3" class="w-full"></textarea>
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'PAYMENT_ORDERS.NOTES' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="orderForm.notes" rows="2" class="w-full"></textarea>
          </div>
        </div>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="orderDialog = false"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'COMMON.SAVE' | translate"
            icon="pi pi-check"
            (click)="saveOrder()"
            [loading]="saving"
            [disabled]="!orderForm.sourceSystem || !orderForm.sourceType || !orderForm.beneficiaryType || !orderForm.beneficiaryName || !orderForm.amount"
          ></p-button>
        </ng-template>
      </p-dialog>

      <!-- Pay Dialog -->
      <p-dialog
        [(visible)]="payDialog"
        [header]="'PAYMENT_ORDERS.PAY_ORDER' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '700px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div *ngIf="selectedOrder" class="space-y-4">
          <div class="bg-surface-50 p-4 rounded-lg">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="text-sm font-medium text-gray-600">{{ 'PAYMENT_ORDERS.NUMBER' | translate }}</label>
                <div class="font-mono font-semibold">{{ selectedOrder.paymentOrderNumber }}</div>
              </div>
              <div>
                <label class="text-sm font-medium text-gray-600">{{ 'PAYMENT_ORDERS.AMOUNT' | translate }}</label>
                <div class="font-mono font-semibold text-lg">{{ selectedOrder.amount | number: '1.2-2' }} {{ selectedOrder.currency }}</div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'PAYMENT_ORDERS.PAYMENT_METHOD' | translate }} *</label>
              <p-select
                [options]="paymentMethodOptions"
                [(ngModel)]="payForm.paymentMethod"
                [placeholder]="'PAYMENT_ORDERS.SELECT_PAYMENT_METHOD' | translate"
                class="w-full"
                optionLabel="label"
                optionValue="value"
                required
              ></p-select>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'PAYMENT_ORDERS.PAYMENT_REFERENCE' | translate }}</label>
              <input pInputText [(ngModel)]="payForm.paymentReference" class="w-full" />
            </div>
          </div>
        </div>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="payDialog = false"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'PAYMENT_ORDERS.PAY' | translate"
            icon="pi pi-check"
            (click)="savePayment()"
            [loading]="saving"
            [disabled]="!payForm.paymentMethod"
          ></p-button>
        </ng-template>
      </p-dialog>
    </div>
  `,
})
export class PaymentOrdersManagementComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  // Data
  orders: any[] | null = null;
  pendingOrders: any[] | null = null;
  selectedOrder: any = null;
  summary: any = null;

  // Filters
  selectedStatus: string = '';
  selectedSourceSystem: string = '';
  selectedBeneficiaryType: string = '';
  dateFrom: Date | null = null;
  dateTo: Date | null = null;
  showSummary = false;
  businessId: string | null = null;
  private orgService = inject(OrganizationService);

  // Options
  statusOptions = [
    { label: 'Pending', value: 'pending' },
    { label: 'Approved', value: 'approved' },
    { label: 'Paid', value: 'paid' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  sourceSystemOptions = [
    { label: 'Field Operations', value: 'field_operations' },
    { label: 'Inventory', value: 'inventory' },
    { label: 'HR', value: 'hr' },
    { label: 'Customers', value: 'customers' },
    { label: 'Manual', value: 'manual' },
  ];

  sourceTypeOptions = [
    { label: 'Work Package', value: 'work_package' },
    { label: 'Supplier Invoice', value: 'supplier_invoice' },
    { label: 'Salary', value: 'salary' },
    { label: 'Incentive', value: 'incentive' },
    { label: 'Deposit Refund', value: 'deposit_refund' },
    { label: 'Other', value: 'other' },
  ];

  beneficiaryTypeOptions = [
    { label: 'Employee', value: 'employee' },
    { label: 'Team', value: 'team' },
    { label: 'Contractor', value: 'contractor' },
    { label: 'Supplier', value: 'supplier' },
    { label: 'Customer', value: 'customer' },
  ];

  currencyOptions = [
    { label: 'YER', value: 'YER' },
    { label: 'SAR', value: 'SAR' },
    { label: 'USD', value: 'USD' },
  ];

  paymentMethodOptions = [
    { label: 'Cash', value: 'cash' },
    { label: 'Bank Transfer', value: 'bank_transfer' },
    { label: 'Check', value: 'check' },
  ];

  // Loading states
  loading = false;
  loadingPending = false;
  saving = false;

  // Dialogs
  orderDialog = false;
  payDialog = false;

  // Forms
  orderForm = {
    sourceSystem: '',
    sourceType: '',
    sourceReference: '',
    beneficiaryType: '',
    beneficiaryName: '',
    beneficiaryAccount: '',
    amount: 0,
    currency: 'YER',
    description: '',
    notes: '',
  };

  payForm = {
    paymentMethod: 'cash',
    paymentReference: '',
  };

  async ngOnInit() {
    // Get business ID from organization service
    this.orgService.getMyBusiness().subscribe({
      next: (business) => {
        if (business?.id) {
          this.businessId = business.id;
          Promise.all([this.loadOrders(this.businessId!), this.loadPendingOrders(this.businessId!), this.loadSummary(this.businessId!)]);
        } else {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ERROR'),
            detail: this.translate.instant('ORGANIZATION.NO_BUSINESS'),
          });
        }
      },
      error: (error: any) => {
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('ERROR'),
          detail: error.message || 'Failed to load business',
        });
      },
    });
  }

  async onFilterChange() {
    if (this.businessId) {
      await this.loadOrders(this.businessId);
    }
  }

  async loadOrders(businessId?: string) {
    if (!businessId && !this.businessId) return;
    const id = businessId || this.businessId!;
    this.loading = true;
    try {
      const queryParams: any = {
        businessId: id,
      };
      
      if (this.selectedStatus) queryParams.status = this.selectedStatus;
      if (this.selectedSourceSystem) queryParams.sourceSystem = this.selectedSourceSystem;
      if (this.selectedBeneficiaryType) queryParams.beneficiaryType = this.selectedBeneficiaryType;
      if (this.dateFrom) queryParams.dateFrom = new Date(this.dateFrom);
      if (this.dateTo) queryParams.dateTo = new Date(this.dateTo);
      
      this.orders = await this.trpc.client.paymentOrders.findAll.query(queryParams);
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async loadPendingOrders(businessId?: string) {
    if (!businessId && !this.businessId) return;
    const id = businessId || this.businessId!;
    this.loadingPending = true;
    try {
      this.pendingOrders = await this.trpc.client.paymentOrders.getPending.query({
        businessId: id,
      });
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loadingPending = false;
      this.cdr.detectChanges();
    }
  }

  async loadSummary(businessId?: string) {
    if (!businessId && !this.businessId) return;
    const id = businessId || this.businessId!;
    try {
      const summaryParams: any = {
        businessId: id,
      };
      
      if (this.dateFrom) summaryParams.dateFrom = new Date(this.dateFrom);
      if (this.dateTo) summaryParams.dateTo = new Date(this.dateTo);
      
      this.summary = await this.trpc.client.paymentOrders.getSummary.query(summaryParams);
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    }
  }

  onSourceSystemChange(event?: any) {
    // Update source type options based on source system
    // This can be customized based on business logic
    if (event?.value) {
      // Optionally filter sourceTypeOptions based on selected sourceSystem
    }
  }

  openOrderDialog() {
    this.orderForm = {
      sourceSystem: '',
      sourceType: '',
      sourceReference: '',
      beneficiaryType: '',
      beneficiaryName: '',
      beneficiaryAccount: '',
      amount: 0,
      currency: 'YER',
      description: '',
      notes: '',
    };
    this.orderDialog = true;
  }

  async saveOrder() {
    if (!this.orderForm.sourceSystem || !this.orderForm.sourceType || !this.orderForm.beneficiaryType || !this.orderForm.beneficiaryName || !this.orderForm.amount) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('PAYMENT_ORDERS.REQUIRED_FIELDS'),
      });
      return;
    }

    if (!this.businessId) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('ORGANIZATION.NO_BUSINESS'),
      });
      return;
    }

    this.saving = true;
    try {
      const createdBy = 'current-user-id'; // TODO: Get from auth/service

      await this.trpc.client.paymentOrders.create.mutate({
        businessId: this.businessId,
        sourceSystem: this.orderForm.sourceSystem as any,
        sourceType: this.orderForm.sourceType as any,
        sourceReference: this.orderForm.sourceReference || undefined,
        beneficiaryType: this.orderForm.beneficiaryType as any,
        beneficiaryName: this.orderForm.beneficiaryName,
        beneficiaryAccount: this.orderForm.beneficiaryAccount || undefined,
        amount: this.orderForm.amount,
        currency: this.orderForm.currency,
        description: this.orderForm.description || undefined,
        notes: this.orderForm.notes || undefined,
        createdBy,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('PAYMENT_ORDERS.ORDER_CREATED'),
      });

      this.orderDialog = false;
      if (this.businessId) {
        await Promise.all([this.loadOrders(this.businessId), this.loadPendingOrders(this.businessId), this.loadSummary(this.businessId)]);
      }
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.saving = false;
    }
  }

  async approveOrder(order: any) {
    if (!confirm(this.translate.instant('PAYMENT_ORDERS.CONFIRM_APPROVE'))) {
      return;
    }

    try {
      const approvedBy = 'current-user-id'; // TODO: Get from auth/service
      await this.trpc.client.paymentOrders.approve.mutate({
        id: order.id,
        approvedBy,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('PAYMENT_ORDERS.ORDER_APPROVED'),
      });

      if (this.businessId) {
        await Promise.all([this.loadOrders(this.businessId), this.loadPendingOrders(this.businessId), this.loadSummary(this.businessId)]);
      }
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    }
  }

  openPayDialog(order: any) {
    this.selectedOrder = order;
    this.payForm = {
      paymentMethod: 'cash',
      paymentReference: '',
    };
    this.payDialog = true;
  }

  async savePayment() {
    if (!this.payForm.paymentMethod) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('PAYMENT_ORDERS.PAYMENT_METHOD_REQUIRED'),
      });
      return;
    }

    this.saving = true;
    try {
      const paidBy = 'current-user-id'; // TODO: Get from auth/service

      await this.trpc.client.paymentOrders.pay.mutate({
        id: this.selectedOrder.id,
        paidBy,
        paymentMethod: this.payForm.paymentMethod as any,
        paymentReference: this.payForm.paymentReference || undefined,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('PAYMENT_ORDERS.ORDER_PAID'),
      });

      this.payDialog = false;
      if (this.businessId) {
        await Promise.all([this.loadOrders(this.businessId), this.loadPendingOrders(this.businessId), this.loadSummary(this.businessId)]);
      }
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.saving = false;
    }
  }

  async cancelOrder(order: any) {
    if (!confirm(this.translate.instant('PAYMENT_ORDERS.CONFIRM_CANCEL'))) {
      return;
    }

    try {
      const cancelledBy = 'current-user-id'; // TODO: Get from auth/service
      await this.trpc.client.paymentOrders.cancel.mutate({
        id: order.id,
        cancelledBy,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('PAYMENT_ORDERS.ORDER_CANCELLED'),
      });

      if (this.businessId) {
        await Promise.all([this.loadOrders(this.businessId), this.loadPendingOrders(this.businessId), this.loadSummary(this.businessId)]);
      }
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    }
  }

  viewOrder(order: any) {
    // TODO: Open detail dialog
    console.log('View order:', order);
  }
}

