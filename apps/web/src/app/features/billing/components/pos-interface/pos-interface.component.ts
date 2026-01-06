import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ContextService } from '../../../../core/services/context.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-pos-interface',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    ToastModule,
    ButtonModule,
    InputTextModule,
    InputNumberModule,
    SelectModule,
    TableModule,
    DialogModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService],
  templateUrl: './pos-interface.component.html',
  styleUrls: ['./pos-interface.component.scss']
})
export class PosInterfaceComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);
  private contextService = inject(ContextService);

  screenInfo = SCREEN_INFO_DATA['billing-pos'] || { title: 'POS Interface', description: 'Point of Sale interface for payments' };

  searchQuery = '';
  selectedCustomer: { id: string; name: string; customerNumber: string; mobile?: string | null; meter?: { serialNumber?: string | null } | null } | null = null;
  customerBalance = 0;
  pendingInvoices: Array<{ invoiceNumber: string; dueDate: Date; totalAmount: number; remainingAmount: number }> = [];
  paymentAmount = 0;
  paymentMethod = 'cash';
  referenceNumber = '';

  paymentMethods = [
    { label: 'Cash', value: 'cash' },
    { label: 'Bank Transfer', value: 'bank_transfer' },
    { label: 'Card', value: 'card' },
    { label: 'Check', value: 'check' },
  ];

  loading = false;
  currentBusinessId: string | null = null;
  currentBranchId: string | null = null;

  constructor() {
    this.contextService.context$.subscribe(context => {
      this.currentBusinessId = context.business?.id || null;
      this.currentBranchId = context.branch?.id || null;
    });
  }

  async ngOnInit() {
    this.currentBusinessId = this.contextService.getCurrentBusinessId();
    this.currentBranchId = this.contextService.getCurrentBranchId();
  }

  async searchCustomer() {
    if (!this.searchQuery || this.searchQuery.length < 3) return;

    try {
      this.loading = true;
      const result = await this.trpc.client.billing.customers.findAll.query({
        search: this.searchQuery,
        page: 1,
        limit: 10,
      });

      if (result.items && result.items.length > 0) {
        this.selectedCustomer = result.items[0];
        await this.loadCustomerData();
      } else {
        this.messageService.add({
          severity: 'warn',
          summary: this.translate.instant('BILLING.POS.NO_CUSTOMER'),
          detail: this.translate.instant('BILLING.POS.CUSTOMER_NOT_FOUND'),
        });
      }
    } catch (error) {
      console.error('Error searching customer:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('BILLING.POS.ERROR_SEARCHING'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async loadCustomerData() {
    if (!this.selectedCustomer) return;

    try {
      const customer = await this.trpc.client.billing.customers.findOne.query({ id: this.selectedCustomer.id });
      this.selectedCustomer = {
        id: customer.id,
        name: customer.name,
        customerNumber: customer.customerNumber,
        mobile: (customer as { mobile?: string | null }).mobile || null,
        meter: (customer as { meter?: { serialNumber?: string | null } | null }).meter || null,
      };
      this.customerBalance = Number((customer as { currentBalance?: number }).currentBalance || 0);

      // Load pending invoices
      const invoicesResult = await this.trpc.client.billing.invoices.findAll.query({
        customerId: customer.id,
        status: 'issued',
        page: 1,
        limit: 10,
      });
      this.pendingInvoices = (invoicesResult.items || []).map((inv: any) => ({
        invoiceNumber: inv.invoiceNumber,
        dueDate: inv.dueDate,
        totalAmount: Number(inv.totalAmount || 0),
        remainingAmount: Number(inv.remainingAmount || 0),
      }));
    } catch (error: unknown) {
      console.error('Error loading customer data:', error);
    }
  }

  async processPayment() {
    if (!this.selectedCustomer || !this.paymentAmount || this.paymentAmount <= 0) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('BILLING.POS.VALIDATION'),
        detail: this.translate.instant('BILLING.POS.INVALID_AMOUNT'),
      });
      return;
    }

    try {
      this.loading = true;
      await this.trpc.client.billing.payments.create.mutate({
        customerId: this.selectedCustomer.id,
        paymentDate: new Date(),
        amount: this.paymentAmount,
        paymentMethod: this.paymentMethod,
        referenceNumber: this.referenceNumber || undefined,
        branchId: this.currentBranchId || undefined,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('BILLING.POS.PAYMENT_SUCCESS'),
      });

      // Reset form
      this.paymentAmount = 0;
      this.referenceNumber = '';
      await this.loadCustomerData();
    } catch (error: unknown) {
      console.error('Error processing payment:', error);
      const errorMessage = error instanceof Error ? error.message : this.translate.instant('BILLING.POS.PAYMENT_ERROR');
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: errorMessage,
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  clearSelection() {
    this.selectedCustomer = null;
    this.customerBalance = 0;
    this.pendingInvoices = [];
    this.searchQuery = '';
    this.paymentAmount = 0;
    this.referenceNumber = '';
  }

  getTotalPending(): number {
    return this.pendingInvoices.reduce((sum, inv) => sum + Number(inv.remainingAmount || 0), 0);
  }
}
