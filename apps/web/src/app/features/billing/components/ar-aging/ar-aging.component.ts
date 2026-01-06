import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { FormsModule } from '@angular/forms';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ContextService } from '../../../../core/services/context.service';

@Component({
  selector: 'app-ar-aging',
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
  templateUrl: './ar-aging.component.html',
  styleUrls: ['./ar-aging.component.scss']
})
export class ArAgingComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private contextService = inject(ContextService);

  agingData: any[] = [];
  loading = false;
  currentBusinessId: string | null = null;
  currentBranchId: string | null = null;
  asOfDate: Date = new Date();

  constructor() {
    this.contextService.context$.subscribe(context => {
      this.currentBusinessId = context.business?.id || null;
      this.currentBranchId = context.branch?.id || null;
      this.loadAgingData();
    });
  }

  async ngOnInit() {
    this.currentBusinessId = this.contextService.getCurrentBusinessId();
    this.currentBranchId = this.contextService.getCurrentBranchId();
    await this.loadAgingData();
  }

  async loadAgingData() {
    try {
      this.loading = true;
      const result = await this.trpc.client.billing.reports.getArAging.query({});
      // Transform the result into array format for the table
      this.agingData = [{
        customer: { name: 'Total' },
        current: result.current,
        days30: result.days1_30,
        days60: result.days31_60,
        days90: result.days61_90,
        over90: result.over90,
        total: result.current + result.days1_30 + result.days31_60 + result.days61_90 + result.over90,
      }];
    } catch (error) {
      console.error('Error loading AR aging:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('BILLING.AR_AGING.ERROR_LOADING'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onExport() {
    // TODO: Implement export
    this.messageService.add({
      severity: 'info',
      summary: this.translate.instant('BILLING.INFO'),
      detail: 'Export functionality coming soon',
    });
  }
}

