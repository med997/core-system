import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TagModule } from 'primeng/tag';
import { DatePickerModule } from 'primeng/datepicker';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { ContextService } from '../../../../core/services/context.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-purchase-invoices',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    ConfirmDialogModule,
    TagModule,
    DatePickerModule,
    TranslateModule,
    FormsModule,
    InputNumberModule,
    InputTextModule,
    Select,
    TextareaModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="space-y-8 animate-fade-in">
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
              <i class="pi pi-file text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.PURCHASE_INVOICES.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.PURCHASE_INVOICES.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'INVENTORY.PURCHASE_INVOICES.NEW_INVOICE' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="invoices" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'INVENTORY.PURCHASE_INVOICES.TABLE.NUMBER' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.PURCHASE_INVOICES.TABLE.DATE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.PURCHASE_INVOICES.TABLE.SUPPLIER' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.PURCHASE_INVOICES.TABLE.TOTAL' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.PURCHASE_INVOICES.TABLE.STATUS' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'INVENTORY.PURCHASE_INVOICES.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-invoice>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4 font-mono text-sm">{{ invoice.invoiceNumber }}</td>
              <td class="p-4">{{ invoice.invoiceDate | date:'short' }}</td>
              <td class="p-4">{{ invoice.supplierId || '-' }}</td>
              <td class="p-4">{{ invoice.totalAmount | number:'1.2-2' }} YER</td>
              <td class="p-4">
                <p-tag [value]="invoice.status" [severity]="getStatusSeverity(invoice.status)"></p-tag>
              </td>
              <td class="p-4 text-end">
                <button 
                  (click)="viewInvoice(invoice)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-eye"></i>
                </button>
                <button 
                  *ngIf="invoice.status === 'draft'" 
                  (click)="postInvoice(invoice)" 
                  class="p-2 text-surface-400 hover:text-success-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-check"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- View Invoice Dialog -->
      <p-dialog 
        [(visible)]="viewDialogVisible" 
        [header]="'INVENTORY.PURCHASE_INVOICES.VIEW_INVOICE' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '900px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }">
        <div class="space-y-4" *ngIf="selectedInvoice">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.PURCHASE_INVOICES.TABLE.NUMBER' | translate }}</label>
              <p class="font-mono text-sm">{{ selectedInvoice.invoiceNumber }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.PURCHASE_INVOICES.TABLE.DATE' | translate }}</label>
              <p>{{ selectedInvoice.invoiceDate | date:'short' }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.PURCHASE_INVOICES.TABLE.TOTAL' | translate }}</label>
              <p class="font-bold">{{ selectedInvoice.totalAmount | number:'1.2-2' }} YER</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.PURCHASE_INVOICES.TABLE.STATUS' | translate }}</label>
              <p-tag [value]="selectedInvoice.status" [severity]="getStatusSeverity(selectedInvoice.status)"></p-tag>
            </div>
          </div>
        </div>
      </p-dialog>

      <!-- Create Invoice Dialog -->
      <p-dialog 
        [(visible)]="createDialogVisible" 
        [header]="'INVENTORY.PURCHASE_INVOICES.NEW_INVOICE' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '800px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }">
        <div class="space-y-6">
          <!-- Basic Information -->
          <div>
            <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
              {{ 'INVENTORY.PURCHASE_INVOICES.FORM.BASIC_INFO' | translate }}
            </h3>
            <div class="grid grid-cols-2 gap-4">
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_INVOICES.FORM.INVOICE_DATE' | translate }} *
                </label>
                <p-datepicker 
                  [(ngModel)]="currentInvoice.invoiceDate" 
                  [showIcon]="true" 
                  dateFormat="yy-mm-dd" 
                  [style]="{ width: '100%' }"
                  [name]="'invoiceDate'">
                </p-datepicker>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_INVOICES.FORM.DUE_DATE' | translate }}
                </label>
                <p-datepicker
                  [(ngModel)]="currentInvoice.dueDate"
                  [showIcon]="true"
                  dateFormat="yy-mm-dd"
                  [style]="{ width: '100%' }"
                  [name]="'dueDate'">
                </p-datepicker>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_INVOICES.FORM.SUPPLIER_INVOICE_NUMBER' | translate }}
                </label>
                <input
                  type="text"
                  pInputText
                  [(ngModel)]="currentInvoice.supplierInvoiceNumber"
                  [placeholder]="'INVENTORY.PURCHASE_INVOICES.FORM.SUPPLIER_INVOICE_NUMBER_PLACEHOLDER' | translate"
                  [style]="{ width: '100%' }"
                  [name]="'supplierInvoiceNumber'">
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_INVOICES.FORM.SUPPLIER' | translate }}
                </label>
                <p-select
                  [(ngModel)]="currentInvoice.supplierId"
                  [options]="supplierOptions"
                  optionLabel="label"
                  optionValue="value"
                  [placeholder]="'INVENTORY.PURCHASE_INVOICES.FORM.SELECT_SUPPLIER' | translate"
                  [showClear]="true"
                  [style]="{ width: '100%' }"
                  [name]="'supplierId'">
                </p-select>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_INVOICES.FORM.PURCHASE_ORDER' | translate }}
                </label>
                <p-select
                  [(ngModel)]="currentInvoice.purchaseOrderId"
                  [options]="purchaseOrderOptions"
                  optionLabel="label"
                  optionValue="value"
                  [placeholder]="'INVENTORY.PURCHASE_INVOICES.FORM.SELECT_PURCHASE_ORDER' | translate"
                  (onChange)="onPurchaseOrderChange()"
                  [showClear]="true"
                  [style]="{ width: '100%' }"
                  [name]="'purchaseOrderId'">
                </p-select>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_INVOICES.FORM.GRN' | translate }}
                </label>
                <p-select
                  [(ngModel)]="currentInvoice.grnId"
                  [options]="grnOptions"
                  optionLabel="label"
                  optionValue="value"
                  [placeholder]="'INVENTORY.PURCHASE_INVOICES.FORM.SELECT_GRN' | translate"
                  (onChange)="onGrnChange()"
                  [showClear]="true"
                  [style]="{ width: '100%' }"
                  [name]="'grnId'">
                </p-select>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_INVOICES.FORM.CURRENCY' | translate }}
                </label>
                <p-select
                  [(ngModel)]="currentInvoice.currency"
                  [options]="currencies"
                  optionLabel="label"
                  optionValue="value"
                  [style]="{ width: '100%' }"
                  [name]="'currency'">
                </p-select>
              </div>
            </div>
          </div>

          <!-- Amounts Section -->
          <div>
            <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
              {{ 'INVENTORY.PURCHASE_INVOICES.FORM.AMOUNTS' | translate }}
            </h3>
            <div class="grid grid-cols-2 gap-4">
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_INVOICES.FORM.SUBTOTAL' | translate }}
                </label>
                <p-inputNumber
                  [(ngModel)]="currentInvoice.subtotal"
                  [showButtons]="true"
                  [min]="0"
                  mode="decimal"
                  (onInput)="calculateTotal()"
                  [style]="{ width: '100%' }"
                  [name]="'subtotal'">
                </p-inputNumber>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_INVOICES.FORM.DISCOUNT_AMOUNT' | translate }}
                </label>
                <p-inputNumber
                  [(ngModel)]="currentInvoice.discountAmount"
                  [showButtons]="true"
                  [min]="0"
                  mode="decimal"
                  (onInput)="calculateTotal()"
                  [style]="{ width: '100%' }"
                  [name]="'discountAmount'">
                </p-inputNumber>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_INVOICES.FORM.TAX_AMOUNT' | translate }}
                </label>
                <p-inputNumber
                  [(ngModel)]="currentInvoice.taxAmount"
                  [showButtons]="true"
                  [min]="0"
                  mode="decimal"
                  (onInput)="calculateTotal()"
                  [style]="{ width: '100%' }"
                  [name]="'taxAmount'">
                </p-inputNumber>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_INVOICES.FORM.TOTAL_AMOUNT' | translate }} *
                </label>
                <p-inputNumber
                  [(ngModel)]="currentInvoice.totalAmount"
                  [showButtons]="true"
                  [min]="0"
                  mode="decimal"
                  [style]="{ width: '100%' }"
                  [name]="'totalAmount'">
                </p-inputNumber>
              </div>
            </div>
            <div class="mt-4 p-4 bg-surface-50 rounded-lg border border-surface-200">
              <div class="flex justify-end">
                <div class="text-right">
                  <div class="text-sm text-surface-600 mb-1">
                    {{ 'INVENTORY.PURCHASE_INVOICES.FORM.CALCULATED_TOTAL' | translate }}
                  </div>
                  <div class="text-2xl font-bold text-primary-600">
                    {{ currentInvoice.totalAmount | number:'1.2-2' }} {{ currentInvoice.currency }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (onClick)="createDialogVisible = false"
            [text]="true"
            [disabled]="saving">
          </p-button>
          <p-button
            [label]="'COMMON.SAVE' | translate"
            icon="pi pi-check"
            (onClick)="saveInvoice()"
            [loading]="saving"
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <p-confirmDialog [style]="{width: '450px'}"></p-confirmDialog>
      <p-toast></p-toast>
    </div>
  `
})
export class PurchaseInvoicesComponent implements OnInit {
  invoices: any[] = [];
  loading = false;
  viewDialogVisible = false;
  createDialogVisible = false;
  selectedInvoice: any = null;
  currentBusinessId: string | null = null;
  currentBranchId: string | null = null;
  private contextService = inject(ContextService);
  
  // Screen Info
  screenInfo = SCREEN_INFO_DATA['inventory-purchase-invoices'];

  // Create form data
  currentInvoice: any = {
    invoiceDate: new Date(),
    supplierInvoiceNumber: '',
    dueDate: null,
    supplierId: null,
    purchaseOrderId: null,
    grnId: null,
    subtotal: 0,
    taxAmount: 0,
    discountAmount: 0,
    totalAmount: 0,
    currency: 'YER'
  };
  saving = false;

  // Dropdown data
  suppliers: any[] = [];
  supplierOptions: any[] = [];
  purchaseOrders: any[] = [];
  purchaseOrderOptions: any[] = [];
  grns: any[] = [];
  grnOptions: any[] = [];
  currencies = [
    { label: 'YER', value: 'YER' },
    { label: 'USD', value: 'USD' },
    { label: 'EUR', value: 'EUR' }
  ];

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {
    // Subscribe to context changes
    this.contextService.context$.subscribe(context => {
      this.currentBusinessId = context.business?.id || null;
      this.currentBranchId = context.branch?.id || null;
      this.loadInvoices();
    });
  }

  async ngOnInit() {
    this.currentBusinessId = this.contextService.getCurrentBusinessId();
    this.currentBranchId = this.contextService.getCurrentBranchId();
    await Promise.all([
      this.loadInvoices(),
      this.loadDropdowns()
    ]);
  }

  async loadDropdowns() {
    try {
      const [suppliersResult, ordersResult, grnsResult] = await Promise.all([
        this.trpc.client.inventory.suppliers.findAll.query({}),
        this.trpc.client.inventory.purchaseOrders.findAll.query({}),
        this.trpc.client.inventory.grn.findAll.query({})
      ]);

      this.suppliers = suppliersResult.suppliers || [];
      this.supplierOptions = this.suppliers.map(s => ({
        label: s.name,
        value: s.id
      }));

      this.purchaseOrders = ordersResult.orders || [];
      this.purchaseOrderOptions = this.purchaseOrders
        .filter(po => po.status === 'approved' || po.status === 'completed')
        .map(po => ({
          label: `${po.orderNumber} - ${po.supplier?.name || ''} - ${(po.totalAmount || 0).toFixed(2)} YER`,
          value: po.id,
          supplierId: po.supplierId,
          totalAmount: po.totalAmount
        }));

      this.grns = grnsResult.grns || [];
      this.grnOptions = this.grns
        .filter(grn => grn.status === 'completed')
        .map(grn => ({
          label: `${grn.grnNumber} - ${grn.supplier?.name || ''}`,
          value: grn.id,
          supplierId: grn.supplierId
        }));

      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading dropdowns:', error);
    }
  }

  onPurchaseOrderChange() {
    if (this.currentInvoice.purchaseOrderId) {
      const selectedPO = this.purchaseOrders.find(po => po.id === this.currentInvoice.purchaseOrderId);
      if (selectedPO) {
        this.currentInvoice.supplierId = selectedPO.supplierId;
        this.currentInvoice.subtotal = selectedPO.subtotal || 0;
        this.currentInvoice.taxAmount = selectedPO.taxAmount || 0;
        this.currentInvoice.discountAmount = selectedPO.discountAmount || 0;
        this.currentInvoice.totalAmount = selectedPO.totalAmount || 0;
        this.calculateTotal();
      }
    }
  }

  onGrnChange() {
    if (this.currentInvoice.grnId) {
      const selectedGrn = this.grns.find(grn => grn.id === this.currentInvoice.grnId);
      if (selectedGrn) {
        this.currentInvoice.supplierId = selectedGrn.supplierId;
      }
    }
  }

  calculateTotal() {
    const subtotal = this.currentInvoice.subtotal || 0;
    const discount = this.currentInvoice.discountAmount || 0;
    const tax = this.currentInvoice.taxAmount || 0;
    this.currentInvoice.totalAmount = subtotal - discount + tax;
  }

  async loadInvoices() {
    try {
      this.loading = true;
      const result = await this.trpc.client.inventory.purchaseInvoices.findAll.query({
        ...(this.currentBranchId ? { branchId: this.currentBranchId } : {}),
      });
      this.invoices = result.invoices || [];
    } catch (error) {
      console.error('Error loading purchase invoices:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.PURCHASE_INVOICES.ERROR.LOAD_TITLE'),
        detail: this.translate.instant('INVENTORY.PURCHASE_INVOICES.ERROR.LOAD_MSG'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  openNew() {
    this.currentInvoice = {
      invoiceDate: new Date(),
      supplierInvoiceNumber: '',
      dueDate: null,
      supplierId: null,
      purchaseOrderId: null,
      grnId: null,
      subtotal: 0,
      taxAmount: 0,
      discountAmount: 0,
      totalAmount: 0,
      currency: 'YER'
    };
    this.createDialogVisible = true;
  }

  async saveInvoice() {
    // Validation
    if (!this.currentInvoice.invoiceDate) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('INVENTORY.PURCHASE_INVOICES.WARNING.VALIDATION'),
        detail: this.translate.instant('INVENTORY.PURCHASE_INVOICES.WARNING.DATE_REQUIRED'),
      });
      return;
    }

    if (!this.currentInvoice.totalAmount || this.currentInvoice.totalAmount <= 0) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('INVENTORY.PURCHASE_INVOICES.WARNING.VALIDATION'),
        detail: this.translate.instant('INVENTORY.PURCHASE_INVOICES.WARNING.TOTAL_REQUIRED'),
      });
      return;
    }

    this.saving = true;
    try {
      const invoiceData = {
        invoiceDate: this.currentInvoice.invoiceDate,
        supplierInvoiceNumber: this.currentInvoice.supplierInvoiceNumber || null,
        dueDate: this.currentInvoice.dueDate || null,
        supplierId: this.currentInvoice.supplierId || null,
        purchaseOrderId: this.currentInvoice.purchaseOrderId || null,
        grnId: this.currentInvoice.grnId || null,
        subtotal: this.currentInvoice.subtotal || 0,
        taxAmount: this.currentInvoice.taxAmount || 0,
        discountAmount: this.currentInvoice.discountAmount || 0,
        totalAmount: Number(this.currentInvoice.totalAmount),
        currency: this.currentInvoice.currency || 'YER',
        branchId: this.currentBranchId || undefined
      };

      await this.trpc.client.inventory.purchaseInvoices.create.mutate(invoiceData);
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('INVENTORY.PURCHASE_INVOICES.SUCCESS.CREATED_TITLE'),
        detail: this.translate.instant('INVENTORY.PURCHASE_INVOICES.SUCCESS.CREATED_MSG'),
      });
      this.createDialogVisible = false;
      await this.loadInvoices();
    } catch (error: any) {
      console.error('Error creating purchase invoice:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.PURCHASE_INVOICES.ERROR.CREATE_TITLE'),
        detail: error.message || this.translate.instant('INVENTORY.PURCHASE_INVOICES.ERROR.CREATE_MSG'),
      });
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }

  async viewInvoice(invoice: any) {
    try {
      const result = await this.trpc.client.inventory.purchaseInvoices.findOne.query({ 
        id: invoice.id,
      });
      this.selectedInvoice = result;
      this.viewDialogVisible = true;
    } catch (error) {
      console.error('Error loading invoice details:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.PURCHASE_INVOICES.ERROR.LOAD_DETAILS_TITLE'),
        detail: this.translate.instant('INVENTORY.PURCHASE_INVOICES.ERROR.LOAD_DETAILS_MSG'),
      });
    }
  }

  postInvoice(invoice: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('INVENTORY.PURCHASE_INVOICES.CONFIRM.POST_MESSAGE', { number: invoice.invoiceNumber }),
      header: this.translate.instant('INVENTORY.PURCHASE_INVOICES.CONFIRM.POST_HEADER'),
      icon: 'pi pi-check-circle',
      accept: async () => {
        try {
          await this.trpc.client.inventory.purchaseInvoices.post.mutate({ id: invoice.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('INVENTORY.PURCHASE_INVOICES.SUCCESS.POSTED_TITLE'),
            detail: this.translate.instant('INVENTORY.PURCHASE_INVOICES.SUCCESS.POSTED_MSG'),
          });
          await this.loadInvoices();
        } catch (error) {
          console.error('Error posting invoice:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.PURCHASE_INVOICES.ERROR.POST_TITLE'),
            detail: this.translate.instant('INVENTORY.PURCHASE_INVOICES.ERROR.POST_MSG'),
          });
        }
      },
    });
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    const statusMap: { [key: string]: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined } = {
      draft: 'secondary',
      posted: 'success',
      paid: 'info',
      partial: 'warn',
    };
    return statusMap[status] || 'secondary';
  }
}

