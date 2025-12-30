import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { Select } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-payment-vouchers',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule,
    TranslateModule,
    FormsModule,
    Select,
    InputNumberModule,
    DatePickerModule,
    InputTextModule,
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
              <i class="pi pi-money-bill text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.PAYMENT_VOUCHERS.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.PAYMENT_VOUCHERS.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'INVENTORY.PAYMENT_VOUCHERS.NEW_VOUCHER' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="vouchers" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'INVENTORY.PAYMENT_VOUCHERS.TABLE.NUMBER' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.PAYMENT_VOUCHERS.TABLE.DATE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.PAYMENT_VOUCHERS.TABLE.SUPPLIER' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.PAYMENT_VOUCHERS.TABLE.AMOUNT' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.PAYMENT_VOUCHERS.TABLE.METHOD' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.PAYMENT_VOUCHERS.TABLE.STATUS' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'INVENTORY.PAYMENT_VOUCHERS.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-voucher>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4 font-mono text-sm">{{ voucher.voucherNumber }}</td>
              <td class="p-4">{{ voucher.voucherDate | date:'short' }}</td>
              <td class="p-4">{{ voucher.supplier?.name || '-' }}</td>
              <td class="p-4">{{ voucher.totalAmount | number:'1.2-2' }} {{ voucher.currency }}</td>
              <td class="p-4">{{ voucher.paymentMethod || '-' }}</td>
              <td class="p-4">
                <p-tag [value]="voucher.status" [severity]="getStatusSeverity(voucher.status)"></p-tag>
              </td>
              <td class="p-4 text-end">
                <button 
                  (click)="viewVoucher(voucher)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-eye"></i>
                </button>
                <button 
                  *ngIf="voucher.status === 'approved'" 
                  (click)="payVoucher(voucher)" 
                  class="p-2 text-surface-400 hover:text-success-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-check"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- Create Voucher Dialog -->
      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="'INVENTORY.PAYMENT_VOUCHERS.NEW_VOUCHER' | translate"
        [modal]="true"
        [style]="{width: '800px'}">
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.PAYMENT_VOUCHERS.FORM.SUPPLIER' | translate }} *</label>
              <p-select 
                [options]="supplierOptions" 
                [(ngModel)]="currentVoucher.supplierId"
                [placeholder]="'INVENTORY.PAYMENT_VOUCHERS.FORM.SELECT_SUPPLIER' | translate"
                class="w-full"
                optionLabel="label"
                optionValue="value"
                onSupplierChange($event)>
              </p-select>
            </div>
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.PAYMENT_VOUCHERS.FORM.DATE' | translate }} *</label>
              <p-datepicker [(ngModel)]="currentVoucher.voucherDate" [showIcon]="true" dateFormat="yy-mm-dd" class="w-full"></p-datepicker>
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.PAYMENT_VOUCHERS.FORM.PAYMENT_METHOD' | translate }} *</label>
              <p-select 
                [options]="paymentMethodOptions" 
                [(ngModel)]="currentVoucher.paymentMethod"
                [placeholder]="'INVENTORY.PAYMENT_VOUCHERS.FORM.SELECT_METHOD' | translate"
                class="w-full"
                optionLabel="label"
                optionValue="value">
              </p-select>
            </div>
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.PAYMENT_VOUCHERS.FORM.TOTAL_AMOUNT' | translate }} *</label>
              <p-inputNumber [(ngModel)]="currentVoucher.totalAmount" [showButtons]="true" class="w-full" [min]="0.01"></p-inputNumber>
            </div>
          </div>

          <div *ngIf="currentVoucher.paymentMethod === 'bank_transfer'">
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.PAYMENT_VOUCHERS.FORM.BANK_ACCOUNT' | translate }}</label>
            <p-select 
              [options]="bankAccountOptions" 
              [(ngModel)]="currentVoucher.bankAccountId"
              [placeholder]="'INVENTORY.PAYMENT_VOUCHERS.FORM.SELECT_BANK_ACCOUNT' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>

          <div *ngIf="currentVoucher.paymentMethod === 'check'">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.PAYMENT_VOUCHERS.FORM.CHECK_NUMBER' | translate }}</label>
                <input type="text" pInputText [(ngModel)]="currentVoucher.checkNumber" class="w-full" />
              </div>
              <div>
                <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.PAYMENT_VOUCHERS.FORM.CHECK_DATE' | translate }}</label>
                <p-datepicker [(ngModel)]="currentVoucher.checkDate" [showIcon]="true" dateFormat="yy-mm-dd" class="w-full"></p-datepicker>
              </div>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.PAYMENT_VOUCHERS.FORM.INVOICES' | translate }} *</label>
            <div class="border rounded-lg p-4 space-y-2">
              <div *ngFor="let item of currentVoucher.items; let i = index" class="flex items-center gap-2 p-2 bg-surface-50 rounded">
                <div class="flex-1">
                  <p-select 
                    [options]="invoiceOptions" 
                    [(ngModel)]="item.invoiceId"
                    [placeholder]="'INVENTORY.PAYMENT_VOUCHERS.FORM.SELECT_INVOICE' | translate"
                    class="w-full"
                    optionLabel="label"
                    optionValue="value"
                    (onChange)="onInvoiceChange(i)">
                  </p-select>
                </div>
                <div class="w-32">
                  <p-inputNumber [(ngModel)]="item.paidAmount" [showButtons]="true" [min]="0.01" [max]="item.invoiceAmount"></p-inputNumber>
                </div>
                <button (click)="removeItem(i)" class="p-2 text-red-600 hover:text-red-700">
                  <i class="pi pi-times"></i>
                </button>
              </div>
              <button (click)="addItem()" class="w-full p-2 border border-dashed border-surface-300 rounded hover:bg-surface-50">
                <i class="pi pi-plus mr-2"></i>{{ 'INVENTORY.PAYMENT_VOUCHERS.ADD_INVOICE' | translate }}
              </button>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.PAYMENT_VOUCHERS.FORM.NOTES' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="currentVoucher.notes" rows="3" class="w-full"></textarea>
          </div>
        </div>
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
            (onClick)="saveVoucher()" 
            styleClass="p-button-primary"
            [loading]="saving">
          </p-button>
        </ng-template>
      </p-dialog>

      <!-- View Voucher Dialog -->
      <p-dialog 
        [(visible)]="viewDialogVisible" 
        [header]="'INVENTORY.PAYMENT_VOUCHERS.VIEW_VOUCHER' | translate"
        [modal]="true"
        [style]="{width: '800px'}">
        <div class="space-y-4" *ngIf="selectedVoucher">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.PAYMENT_VOUCHERS.TABLE.NUMBER' | translate }}</label>
              <p class="font-mono text-sm">{{ selectedVoucher.voucherNumber }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.PAYMENT_VOUCHERS.TABLE.DATE' | translate }}</label>
              <p>{{ selectedVoucher.voucherDate | date:'short' }}</p>
            </div>
          </div>
          <div>
            <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.PAYMENT_VOUCHERS.TABLE.SUPPLIER' | translate }}</label>
            <p>{{ selectedVoucher.supplier?.name || '-' }}</p>
          </div>
          <div *ngIf="selectedVoucher.items && selectedVoucher.items.length > 0">
            <label class="text-sm font-medium text-surface-500 mb-2 block">{{ 'INVENTORY.PAYMENT_VOUCHERS.FORM.INVOICES' | translate }}</label>
            <div class="border rounded-lg overflow-hidden">
              <table class="w-full text-sm">
                <thead class="bg-surface-50">
                  <tr>
                    <th class="p-2 text-left">{{ 'INVENTORY.PAYMENT_VOUCHERS.INVOICE_NUMBER' | translate }}</th>
                    <th class="p-2 text-right">{{ 'INVENTORY.PAYMENT_VOUCHERS.INVOICE_AMOUNT' | translate }}</th>
                    <th class="p-2 text-right">{{ 'INVENTORY.PAYMENT_VOUCHERS.PAID_AMOUNT' | translate }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let item of selectedVoucher.items" class="border-t">
                    <td class="p-2">{{ item.invoice?.invoiceNumber || '-' }}</td>
                    <td class="p-2 text-right">{{ item.invoiceAmount | number:'1.2-2' }}</td>
                    <td class="p-2 text-right">{{ item.paidAmount | number:'1.2-2' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </p-dialog>

      <p-confirmDialog [style]="{width: '450px'}"></p-confirmDialog>
      <p-toast></p-toast>
    </div>
  `
})
export class PaymentVouchersComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['inventory-payment-vouchers'];
  vouchers: any[] = [];
  loading = false;
  dialogVisible = false;
  viewDialogVisible = false;
  currentVoucher: any = {
    items: [],
  };
  selectedVoucher: any = null;
  saving = false;
  
  suppliers: any[] = [];
  invoices: any[] = [];
  bankAccounts: any[] = [];
  
  supplierOptions: any[] = [];
  invoiceOptions: any[] = [];
  bankAccountOptions: any[] = [];
  
  paymentMethodOptions = [
    { label: 'Bank Transfer', value: 'bank_transfer' },
    { label: 'Check', value: 'check' },
    { label: 'Cash', value: 'cash' },
    { label: 'Credit Card', value: 'credit_card' },
  ];

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await Promise.all([this.loadVouchers(), this.loadOptions()]);
  }

  async loadVouchers() {
    try {
      this.loading = true;
      const result = await this.trpc.client.inventory.paymentVouchers.findAll.query({});
      this.vouchers = result.data || [];
    } catch (error) {
      console.error('Error loading vouchers:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('INVENTORY.PAYMENT_VOUCHERS.ERROR_LOADING'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async loadOptions() {
    try {
      const [suppliers, invoices] = await Promise.all([
        this.trpc.client.inventory.suppliers.findAll.query({}),
        this.trpc.client.inventory.purchaseInvoices.findAll.query({ status: 'posted' }),
      ]);

      this.supplierOptions = (suppliers.suppliers || []).map((s: any) => ({
        label: `${s.code} - ${s.name}`,
        value: s.id,
      }));

      this.invoiceOptions = (invoices.invoices || []).map((inv: any) => ({
        label: `${inv.invoiceNumber} - ${inv.totalAmount} YER`,
        value: inv.id,
        invoiceAmount: inv.totalAmount,
      }));
    } catch (error) {
      console.error('Error loading options:', error);
    }
  }

  async onSupplierChange() {
    if (this.currentVoucher.supplierId) {
      try {
        const [invoices, bankAccounts] = await Promise.all([
          this.trpc.client.inventory.purchaseInvoices.findAll.query({ supplierId: this.currentVoucher.supplierId, status: 'posted' }),
          this.trpc.client.inventory.supplierBankAccounts.findAll.query({ supplierId: this.currentVoucher.supplierId }),
        ]);

        this.invoiceOptions = (invoices.invoices || []).map((inv: any) => ({
          label: `${inv.invoiceNumber} - ${inv.totalAmount} YER`,
          value: inv.id,
          invoiceAmount: inv.totalAmount,
        }));

        this.bankAccountOptions = (bankAccounts || []).map((acc: any) => ({
          label: `${acc.bankName} - ${acc.accountNumber}`,
          value: acc.id,
        }));
      } catch (error) {
        console.error('Error loading supplier data:', error);
      }
    }
  }

  onInvoiceChange(index: number) {
    const item = this.currentVoucher.items[index];
    if (item.invoiceId) {
      const invoice = this.invoiceOptions.find((inv: any) => inv.value === item.invoiceId);
      if (invoice) {
        item.invoiceAmount = invoice.invoiceAmount;
        item.paidAmount = invoice.invoiceAmount;
      }
    }
  }

  addItem() {
    this.currentVoucher.items.push({
      invoiceId: null,
      invoiceAmount: 0,
      paidAmount: 0,
      discountAmount: 0,
    });
  }

  removeItem(index: number) {
    this.currentVoucher.items.splice(index, 1);
  }

  openNew() {
    this.currentVoucher = {
      voucherDate: new Date(),
      items: [],
      paymentMethod: 'bank_transfer',
      currency: 'YER',
    };
    this.dialogVisible = true;
  }

  async saveVoucher() {
    if (!this.currentVoucher.supplierId || !this.currentVoucher.totalAmount || this.currentVoucher.items.length === 0) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('COMMON.WARNING'),
        detail: this.translate.instant('INVENTORY.PAYMENT_VOUCHERS.REQUIRED_FIELDS'),
      });
      return;
    }

    try {
      this.saving = true;
      await this.trpc.client.inventory.paymentVouchers.create.mutate({
        supplierId: this.currentVoucher.supplierId,
        voucherDate: this.currentVoucher.voucherDate,
        totalAmount: this.currentVoucher.totalAmount,
        currency: this.currentVoucher.currency || 'YER',
        paymentMethod: this.currentVoucher.paymentMethod,
        bankAccountId: this.currentVoucher.bankAccountId,
        checkNumber: this.currentVoucher.checkNumber,
        checkDate: this.currentVoucher.checkDate,
        notes: this.currentVoucher.notes,
        items: this.currentVoucher.items,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('INVENTORY.PAYMENT_VOUCHERS.CREATED'),
      });

      this.dialogVisible = false;
      await this.loadVouchers();
    } catch (error: any) {
      console.error('Error creating voucher:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message || this.translate.instant('INVENTORY.PAYMENT_VOUCHERS.ERROR_CREATING'),
      });
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }

  async viewVoucher(voucher: any) {
    try {
      const result = await this.trpc.client.inventory.paymentVouchers.findOne.query({ id: voucher.id });
      this.selectedVoucher = result;
      this.viewDialogVisible = true;
    } catch (error) {
      console.error('Error loading voucher:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('INVENTORY.PAYMENT_VOUCHERS.ERROR_LOADING'),
      });
    }
  }

  async payVoucher(voucher: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('INVENTORY.PAYMENT_VOUCHERS.CONFIRM_PAY'),
      header: this.translate.instant('COMMON.CONFIRM'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.inventory.paymentVouchers.pay.mutate({
            id: voucher.id,
          });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('INVENTORY.PAYMENT_VOUCHERS.PAID'),
          });
          await this.loadVouchers();
        } catch (error) {
          console.error('Error paying voucher:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('INVENTORY.PAYMENT_VOUCHERS.ERROR_PAYING'),
          });
        }
      },
    });
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    const statusMap: { [key: string]: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined } = {
      draft: 'warn',
      pending_approval: 'info',
      approved: 'success',
      paid: 'success',
      cancelled: 'danger',
    };
    return statusMap[status] || 'info';
  }
}

