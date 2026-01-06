import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { FormsModule } from '@angular/forms';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-customer-statement',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    TableModule,
    ButtonModule,
    DatePickerModule,
    FormsModule,
  ],
  providers: [MessageService],
  templateUrl: './customer-statement.component.html',
  styleUrls: ['./customer-statement.component.scss']
})
export class CustomerStatementComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private route = inject(ActivatedRoute);
  router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  customerId: string | null = null;
  customer: any = null;
  invoices: any[] = [];
  payments: any[] = [];
  loading = false;

  fromDate: Date | null = null;
  toDate: Date | null = null;

  constructor() {
    this.customerId = this.route.snapshot.paramMap.get('id');
  }

  async ngOnInit() {
    if (this.customerId) {
      await this.loadStatement();
    }
  }

  async loadStatement() {
    if (!this.customerId) return;

    try {
      this.loading = true;
      const result = await this.trpc.client.billing.customers.getStatement.query({
        customerId: this.customerId,
        fromDate: this.fromDate || undefined,
        toDate: this.toDate || undefined,
      });
      this.customer = result.customer;
      this.invoices = result.invoices || [];
      this.payments = result.payments || [];
    } catch (error) {
      console.error('Error loading statement:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('BILLING.ERROR.LOAD_STATEMENT'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  getTransactions(): any[] {
    const transactions: any[] = [];

    // Add invoices
    for (const invoice of this.invoices) {
      transactions.push({
        date: invoice.invoiceDate,
        type: 'invoice',
        reference: invoice.invoiceNumber,
        description: 'Invoice',
        debit: invoice.totalAmount,
        credit: 0,
      });
    }

    // Add payments
    for (const payment of this.payments) {
      transactions.push({
        date: payment.paymentDate,
        type: 'payment',
        reference: payment.paymentNumber,
        description: 'Payment',
        debit: 0,
        credit: payment.amount,
      });
    }

    // Sort by date
    transactions.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Calculate running balance
    let balance = 0;
    for (const txn of transactions) {
      balance += Number(txn.debit) - Number(txn.credit);
      txn.balance = balance;
    }

    return transactions;
  }

  getOpeningBalance(): number {
    // Would calculate from transactions before fromDate
    return 0;
  }

  getClosingBalance(): number {
    const transactions = this.getTransactions();
    if (transactions.length === 0) return 0;
    return transactions[transactions.length - 1].balance;
  }

  getTotalInvoices(): number {
    return this.invoices.reduce((sum, inv) => sum + Number(inv.totalAmount || 0), 0);
  }

  getTotalPayments(): number {
    return this.payments.reduce((sum, pay) => sum + Number(pay.amount || 0), 0);
  }

  onExportPDF() {
    // TODO: Implement PDF export
    this.messageService.add({
      severity: 'info',
      summary: this.translate.instant('BILLING.INFO'),
      detail: this.translate.instant('BILLING.EXPORT_PDF_COMING_SOON'),
    });
  }

  onSendToCustomer() {
    // TODO: Implement send to customer
    this.messageService.add({
      severity: 'info',
      summary: this.translate.instant('BILLING.INFO'),
      detail: this.translate.instant('BILLING.SEND_COMING_SOON'),
    });
  }
}

