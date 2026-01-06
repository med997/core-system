import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { DatePickerModule } from 'primeng/datepicker';
import { MessageService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { Select } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-supplier-payments',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    TagModule,
    DatePickerModule,
    TranslateModule,
    FormsModule,
    Select,
    InputNumberModule,
    InputTextModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="space-y-8 animate-fade-in">
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
              <i class="pi pi-money-bill text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.SUPPLIER_PAYMENTS.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.SUPPLIER_PAYMENTS.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'INVENTORY.SUPPLIER_PAYMENTS.NEW_PAYMENT' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="payments" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'INVENTORY.SUPPLIER_PAYMENTS.TABLE.NUMBER' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.SUPPLIER_PAYMENTS.TABLE.DATE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.SUPPLIER_PAYMENTS.TABLE.SUPPLIER' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.SUPPLIER_PAYMENTS.TABLE.AMOUNT' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.SUPPLIER_PAYMENTS.TABLE.STATUS' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'INVENTORY.SUPPLIER_PAYMENTS.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-payment>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4 font-mono text-sm">{{ payment.paymentNumber }}</td>
              <td class="p-4">{{ payment.paymentDate | date:'short' }}</td>
              <td class="p-4">{{ payment.supplierId || '-' }}</td>
              <td class="p-4">{{ payment.amount | number:'1.2-2' }} YER</td>
              <td class="p-4">
                <p-tag [value]="payment.status" [severity]="getStatusSeverity(payment.status)"></p-tag>
              </td>
              <td class="p-4 text-end">
                <button 
                  (click)="viewPayment(payment)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-eye"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- Payment Dialog -->
      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="'INVENTORY.SUPPLIER_PAYMENTS.NEW_PAYMENT' | translate"
        [modal]="true"
        [style]="{width: '500px'}">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.SUPPLIER_PAYMENTS.FORM.SUPPLIER' | translate }}</label>
            <p-select 
              [options]="supplierOptions" 
              [(ngModel)]="currentPayment.supplierId"
              [placeholder]="'INVENTORY.SUPPLIER_PAYMENTS.FORM.SELECT_SUPPLIER' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.SUPPLIER_PAYMENTS.FORM.INVOICE' | translate }}</label>
            <p-select 
              [options]="invoiceOptions" 
              [(ngModel)]="currentPayment.invoiceId"
              [placeholder]="'INVENTORY.SUPPLIER_PAYMENTS.FORM.SELECT_INVOICE' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.SUPPLIER_PAYMENTS.FORM.AMOUNT' | translate }} *</label>
            <p-inputNumber [(ngModel)]="currentPayment.amount" [showButtons]="true" class="w-full" [min]="0.01"></p-inputNumber>
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.SUPPLIER_PAYMENTS.FORM.DATE' | translate }} *</label>
            <p-datepicker [(ngModel)]="currentPayment.paymentDate" [showIcon]="true" dateFormat="yy-mm-dd" class="w-full"></p-datepicker>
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
            (onClick)="savePayment()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <!-- View Payment Dialog -->
      <p-dialog 
        [(visible)]="viewDialogVisible" 
        [header]="'INVENTORY.SUPPLIER_PAYMENTS.VIEW_PAYMENT' | translate"
        [modal]="true"
        [style]="{width: '600px'}">
        <div class="space-y-4" *ngIf="selectedPayment">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.SUPPLIER_PAYMENTS.TABLE.NUMBER' | translate }}</label>
              <p class="font-mono text-sm">{{ selectedPayment.paymentNumber }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.SUPPLIER_PAYMENTS.TABLE.DATE' | translate }}</label>
              <p>{{ selectedPayment.paymentDate | date:'short' }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.SUPPLIER_PAYMENTS.TABLE.AMOUNT' | translate }}</label>
              <p class="font-bold">{{ selectedPayment.amount | number:'1.2-2' }} YER</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.SUPPLIER_PAYMENTS.TABLE.STATUS' | translate }}</label>
              <p-tag [value]="selectedPayment.status" [severity]="getStatusSeverity(selectedPayment.status)"></p-tag>
            </div>
          </div>
        </div>
      </p-dialog>

      <p-toast></p-toast>
    </div>
  `
})
export class SupplierPaymentsComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['inventory-supplier-payments'];
  payments: any[] = [];
  loading = false;
  dialogVisible = false;
  viewDialogVisible = false;
  currentPayment: any = {};
  selectedPayment: any = null;
  suppliers: any[] = [];
  invoices: any[] = [];
  supplierOptions: any[] = [];
  invoiceOptions: any[] = [];

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await Promise.all([this.loadPayments(), this.loadSuppliers(), this.loadInvoices()]);
  }

  async loadPayments() {
    try {
      this.loading = true;
      const result = await this.trpc.client.inventory.supplierPayments.findAll.query({});
      this.payments = result.payments || [];
    } catch (error) {
      console.error('Error loading payments:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.SUPPLIER_PAYMENTS.ERROR.LOAD_TITLE'),
        detail: this.translate.instant('INVENTORY.SUPPLIER_PAYMENTS.ERROR.LOAD_MSG'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async loadSuppliers() {
    try {
      const result = await this.trpc.client.inventory.suppliers.findAll.query({});
      this.suppliers = result.suppliers || [];
      this.supplierOptions = this.suppliers.map(s => ({
        label: s.name,
        value: s.id,
      }));
    } catch (error) {
      console.error('Error loading suppliers:', error);
    }
  }

  async loadInvoices() {
    try {
      const result = await this.trpc.client.inventory.purchaseInvoices.findAll.query({});
      this.invoices = result.invoices || [];
      this.invoiceOptions = this.invoices.map(inv => ({
        label: `${inv.invoiceNumber} - ${inv.totalAmount} YER`,
        value: inv.id,
      }));
    } catch (error) {
      console.error('Error loading invoices:', error);
    }
  }

  openNew() {
    this.currentPayment = {
      paymentDate: new Date(),
      currency: 'YER',
    };
    this.dialogVisible = true;
  }

  async viewPayment(payment: any) {
    try {
      const result = await this.trpc.client.inventory.supplierPayments.findOne.query({ id: payment.id });
      this.selectedPayment = result;
      this.viewDialogVisible = true;
    } catch (error) {
      console.error('Error loading payment details:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.SUPPLIER_PAYMENTS.ERROR.LOAD_DETAILS_TITLE'),
        detail: this.translate.instant('INVENTORY.SUPPLIER_PAYMENTS.ERROR.LOAD_DETAILS_MSG'),
      });
    }
  }

  async savePayment() {
    try {
      await this.trpc.client.inventory.supplierPayments.create.mutate(this.currentPayment);
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('INVENTORY.SUPPLIER_PAYMENTS.SUCCESS.CREATED_TITLE'),
        detail: this.translate.instant('INVENTORY.SUPPLIER_PAYMENTS.SUCCESS.CREATED_MSG'),
      });
      this.dialogVisible = false;
      await this.loadPayments();
    } catch (error: any) {
      console.error('Error creating payment:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.SUPPLIER_PAYMENTS.ERROR.SAVE_TITLE'),
        detail: error.message || this.translate.instant('INVENTORY.SUPPLIER_PAYMENTS.ERROR.SAVE_MSG'),
      });
    }
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    const statusMap: { [key: string]: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined } = {
      pending: 'warn',
      paid: 'success',
      cancelled: 'danger',
    };
    return statusMap[status] || 'secondary';
  }
}

