import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { FormsModule } from '@angular/forms';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ContextService } from '../../../../core/services/context.service';

@Component({
  selector: 'app-recurring-billing',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    TableModule,
    ButtonModule,
    DialogModule,
    TooltipModule,
    FormsModule,
  ],
  providers: [MessageService],
  templateUrl: './recurring-billing.component.html',
  styleUrls: ['./recurring-billing.component.scss']
})
export class RecurringBillingComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private contextService = inject(ContextService);

  recurringInvoices: any[] = [];
  loading = false;
  currentBusinessId: string | null = null;

  constructor() {
    this.contextService.context$.subscribe(context => {
      this.currentBusinessId = context.business?.id || null;
      this.loadRecurringInvoices();
    });
  }

  async ngOnInit() {
    this.currentBusinessId = this.contextService.getCurrentBusinessId();
    await this.loadRecurringInvoices();
  }

  async loadRecurringInvoices() {
    try {
      this.loading = true;
      // TODO: Use recurring invoices endpoint when available
      // For now, filter invoices for recurring ones
      const result = await this.trpc.client.billing.invoices.findAll.query({
        page: 1,
        limit: 100,
      });
      // Filter for recurring invoices (this is a placeholder - actual implementation needed)
      this.recurringInvoices = (result.items || []).filter((inv: any) => inv.isRecurring) || [];
    } catch (error) {
      console.error('Error loading recurring invoices:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('BILLING.RECURRING_BILLING.ERROR_LOADING'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onCreateRecurringInvoice() {
    // TODO: Implement create recurring invoice
    this.messageService.add({
      severity: 'info',
      summary: this.translate.instant('BILLING.INFO'),
      detail: 'Create recurring invoice functionality coming soon',
    });
  }

  onEditRecurringInvoice(recurringInvoice: any) {
    // TODO: Navigate to edit recurring invoice
    console.log('Edit recurring invoice:', recurringInvoice);
  }
}

