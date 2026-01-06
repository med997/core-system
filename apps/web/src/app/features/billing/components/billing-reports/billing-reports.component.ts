import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { FormsModule } from '@angular/forms';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ContextService } from '../../../../core/services/context.service';

@Component({
  selector: 'app-billing-reports',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    CardModule,
    ButtonModule,
    DatePickerModule,
    FormsModule,
  ],
  providers: [MessageService],
  templateUrl: './billing-reports.component.html',
  styleUrls: ['./billing-reports.component.scss']
})
export class BillingReportsComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private contextService = inject(ContextService);

  currentBusinessId: string | null = null;
  currentBranchId: string | null = null;
  fromDate: Date | null = null;
  toDate: Date | null = null;

  reports = [
    { id: 'revenue', name: 'Revenue Report', icon: 'pi-chart-line', route: '/billing/reports/revenue' },
    { id: 'collection', name: 'Collection Report', icon: 'pi-wallet', route: '/billing/reports/collection' },
    { id: 'customer', name: 'Customer Summary', icon: 'pi-users', route: '/billing/reports/customer' },
    { id: 'consumption', name: 'Consumption Report', icon: 'pi-chart-bar', route: '/billing/reports/consumption' },
  ];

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

  onGenerateReport(report: any) {
    // TODO: Navigate to report or generate
    this.messageService.add({
      severity: 'info',
      summary: this.translate.instant('BILLING.INFO'),
      detail: `${report.name} functionality coming soon`,
    });
  }
}

