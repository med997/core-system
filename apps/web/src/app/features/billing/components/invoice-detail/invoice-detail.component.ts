import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { TooltipModule } from 'primeng/tooltip';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-invoice-detail',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    ButtonModule,
    TableModule,
    ConfirmDialogModule,
    TooltipModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './invoice-detail.component.html',
  styleUrls: ['./invoice-detail.component.scss']
})
export class InvoiceDetailComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private confirmationService = inject(ConfirmationService);
  private route = inject(ActivatedRoute);
  router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  screenInfo = SCREEN_INFO_DATA['billing-invoice-detail'] || { title: 'Invoice Detail', description: 'View invoice details' };

  invoiceId: string | null = null;
  invoice: any = null;
  loading = false;

  async ngOnInit() {
    this.invoiceId = this.route.snapshot.paramMap.get('id');
    if (this.invoiceId) {
      await this.loadInvoice();
    }
  }

  async loadInvoice() {
    if (!this.invoiceId) return;

    try {
      this.loading = true;
      this.invoice = await this.trpc.client.billing.invoices.findOne.query({ id: this.invoiceId });
    } catch (error) {
      console.error('Error loading invoice:', error);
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

  async approveInvoice() {
    if (!this.invoiceId) return;

    this.confirmationService.confirm({
      message: this.translate.instant('BILLING.INVOICES.CONFIRM_APPROVE'),
      header: this.translate.instant('COMMON.CONFIRMATION'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.billing.invoices.approveInvoice.mutate({ id: this.invoiceId! });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('BILLING.INVOICES.APPROVED'),
          });
          await this.loadInvoice();
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: error.message || this.translate.instant('BILLING.INVOICES.ERROR_APPROVING'),
          });
        }
      },
    });
  }

  async issueInvoice() {
    if (!this.invoiceId) return;

    this.confirmationService.confirm({
      message: this.translate.instant('BILLING.INVOICES.CONFIRM_ISSUE'),
      header: this.translate.instant('COMMON.CONFIRMATION'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.billing.invoices.issueInvoice.mutate({ id: this.invoiceId! });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('BILLING.INVOICES.ISSUED'),
          });
          await this.loadInvoice();
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: error.message || this.translate.instant('BILLING.INVOICES.ERROR_ISSUING'),
          });
        }
      },
    });
  }

  onPrint() {
    window.print();
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      'draft': 'bg-gray-100 text-gray-800',
      'pre_invoice': 'bg-purple-100 text-purple-800',
      'approved': 'bg-blue-100 text-blue-800',
      'issued': 'bg-green-100 text-green-800',
      'paid': 'bg-green-100 text-green-800',
      'partial': 'bg-yellow-100 text-yellow-800',
      'overdue': 'bg-red-100 text-red-800',
      'cancelled': 'bg-gray-100 text-gray-800',
    };
    return classes[status] || 'bg-gray-100 text-gray-800';
  }

  canApprove(): boolean {
    return this.invoice?.status === 'draft' || this.invoice?.status === 'pre_invoice';
  }

  canIssue(): boolean {
    return this.invoice?.status === 'approved';
  }
}
