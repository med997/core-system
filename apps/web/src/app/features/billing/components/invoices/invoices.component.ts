import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import { TooltipModule } from 'primeng/tooltip';
import { FormsModule } from '@angular/forms';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ContextService } from '../../../../core/services/context.service';

@Component({
  selector: 'app-invoices',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    DatePickerModule,
    Select,
    TooltipModule,
    FormsModule,
  ],
  providers: [MessageService],
  templateUrl: './invoices.component.html',
  styleUrls: ['./invoices.component.scss']
})
export class InvoicesComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private contextService = inject(ContextService);

  invoices: any[] = [];
  loading = false;
  currentBusinessId: string | null = null;
  currentBranchId: string | null = null;

  // Filters
  statusFilter: string | null = null;
  customerFilter: string | null = null;
  fromDate: Date | null = null;
  toDate: Date | null = null;

  statusOptions = [
    { label: 'All', value: null },
    { label: 'Draft', value: 'draft' },
    { label: 'Issued', value: 'issued' },
    { label: 'Paid', value: 'paid' },
    { label: 'Partial', value: 'partial' },
    { label: 'Overdue', value: 'overdue' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  constructor() {
    this.contextService.context$.subscribe(context => {
      this.currentBusinessId = context.business?.id || null;
      this.currentBranchId = context.branch?.id || null;
      this.loadInvoices();
    });
  }

  async ngOnInit() {
    this.currentBusinessId = this.contextService.getCurrentBusinessId();
    this.currentBranchId = this.contextService.getCurrentBranchId();
    await this.loadInvoices();
  }

  async loadInvoices() {
    try {
      this.loading = true;
      const queryParams: any = {
        branchId: this.currentBranchId || undefined,
        status: this.statusFilter || undefined,
        customerId: this.customerFilter || undefined,
        fromDate: this.fromDate || undefined,
        toDate: this.toDate || undefined,
        page: 1,
        limit: 100,
      };
      const result = await this.trpc.client.billing.invoices.findAll.query(queryParams);
      this.invoices = result.items || [];
    } catch (error) {
      console.error('Error loading invoices:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('BILLING.INVOICES.ERROR_LOADING'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onCreateInvoice() {
    this.router.navigate(['/billing/invoices/new']);
  }

  onViewInvoice(invoice: any) {
    this.router.navigate(['/billing/invoices', invoice.id]);
  }

  onIssueInvoice(invoice: any) {
    // TODO: Implement issue invoice
    this.messageService.add({
      severity: 'info',
      summary: this.translate.instant('BILLING.INFO'),
      detail: 'Issue invoice functionality coming soon',
    });
  }

  onPrintInvoice(invoice: any) {
    // TODO: Implement print invoice
    this.messageService.add({
      severity: 'info',
      summary: this.translate.instant('BILLING.INFO'),
      detail: 'Print invoice functionality coming soon',
    });
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      'draft': 'bg-gray-100 text-gray-800',
      'issued': 'bg-blue-100 text-blue-800',
      'paid': 'bg-green-100 text-green-800',
      'partial': 'bg-yellow-100 text-yellow-800',
      'overdue': 'bg-red-100 text-red-800',
      'cancelled': 'bg-gray-100 text-gray-800'
    };
    return classes[status] || 'bg-gray-100 text-gray-800';
  }
}
