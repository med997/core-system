import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { OrganizationService } from '../../../../core/organization/organization.service';

@Component({
  selector: 'app-reconciliation-reports',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    DatePickerModule,
    TableModule,
    TabsModule,
    ToastModule,
    TranslateModule,
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">{{ 'RECONCILIATION.REPORTS.TITLE' | translate }}</h2>
        <div class="flex gap-2">
          <p-datepicker
            [(ngModel)]="dateFrom"
            [showIcon]="true"
            [showButtonBar]="true"
            dateFormat="yy-mm-dd"
            [placeholder]="'RECONCILIATION.REPORTS.DATE_FROM' | translate"
          ></p-datepicker>
          <p-datepicker
            [(ngModel)]="dateTo"
            [showIcon]="true"
            [showButtonBar]="true"
            dateFormat="yy-mm-dd"
            [placeholder]="'RECONCILIATION.REPORTS.DATE_TO' | translate"
          ></p-datepicker>
          <p-button
            [label]="'RECONCILIATION.REPORTS.LOAD' | translate"
            icon="pi pi-refresh"
            (click)="loadReports()"
            [loading]="loading"
          ></p-button>
        </div>
      </div>

      <p-tabs value="0">
        <p-tablist>
          <p-tab value="0">{{ 'RECONCILIATION.REPORTS.SUMMARY' | translate }}</p-tab>
          <p-tab value="1">{{ 'RECONCILIATION.REPORTS.REVENUE' | translate }}</p-tab>
          <p-tab value="2">{{ 'RECONCILIATION.REPORTS.EXPENSE' | translate }}</p-tab>
          <p-tab value="3">{{ 'RECONCILIATION.REPORTS.AGING' | translate }}</p-tab>
        </p-tablist>
        <p-tabpanels>
          <!-- Summary Report -->
          <p-tabpanel value="0">
            <div *ngIf="summaryReport" class="space-y-6">
            <!-- Summary Cards -->
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">{{ 'RECONCILIATION.REPORTS.PENDING' | translate }}</div>
                  <div class="text-3xl font-bold text-yellow-600">{{ summaryReport.summary.pending.count }}</div>
                  <div class="text-sm text-gray-500 mt-2">{{ summaryReport.summary.pending.amount | number: '1.2-2' }}</div>
                </div>
              </p-card>
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">{{ 'RECONCILIATION.REPORTS.MATCHED' | translate }}</div>
                  <div class="text-3xl font-bold text-blue-600">{{ summaryReport.summary.matched.count }}</div>
                  <div class="text-sm text-gray-500 mt-2">{{ summaryReport.summary.matched.amount | number: '1.2-2' }}</div>
                </div>
              </p-card>
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">{{ 'RECONCILIATION.REPORTS.RECONCILED' | translate }}</div>
                  <div class="text-3xl font-bold text-green-600">{{ summaryReport.summary.reconciled.count }}</div>
                  <div class="text-sm text-gray-500 mt-2">{{ summaryReport.summary.reconciled.amount | number: '1.2-2' }}</div>
                </div>
              </p-card>
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">{{ 'RECONCILIATION.REPORTS.RECONCILIATION_RATE' | translate }}</div>
                  <div class="text-3xl font-bold text-purple-600">{{ summaryReport.reconciliationRate | number: '1.1-1' }}%</div>
                </div>
              </p-card>
            </div>
          </div>
          </p-tabpanel>

          <!-- Revenue Reconciliation -->
          <p-tabpanel value="1">
            <div *ngIf="revenueReport" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">{{ 'RECONCILIATION.REPORTS.PENDING' | translate }}</div>
                  <div class="text-2xl font-bold">{{ revenueReport.summary.pending.count }}</div>
                  <div class="text-sm">{{ revenueReport.summary.pending.amount | number: '1.2-2' }}</div>
                </div>
              </p-card>
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">{{ 'RECONCILIATION.REPORTS.MATCHED' | translate }}</div>
                  <div class="text-2xl font-bold">{{ revenueReport.summary.matched.count }}</div>
                  <div class="text-sm">{{ revenueReport.summary.matched.amount | number: '1.2-2' }}</div>
                </div>
              </p-card>
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">{{ 'RECONCILIATION.REPORTS.RECONCILED' | translate }}</div>
                  <div class="text-2xl font-bold">{{ revenueReport.summary.reconciled.count }}</div>
                  <div class="text-sm">{{ revenueReport.summary.reconciled.amount | number: '1.2-2' }}</div>
                </div>
              </p-card>
            </div>

            <p-table [value]="revenueReport?.transactions?.pending || []" styleClass="p-datatable-sm" [loading]="loading">
              <ng-template pTemplate="header">
                <tr>
                  <th>{{ 'RECONCILIATION.REPORTS.DATE' | translate }}</th>
                  <th>{{ 'RECONCILIATION.REPORTS.DESCRIPTION' | translate }}</th>
                  <th class="text-right">{{ 'RECONCILIATION.REPORTS.AMOUNT' | translate }}</th>
                  <th>{{ 'RECONCILIATION.REPORTS.ACCOUNT' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-transaction>
                <tr>
                  <td>{{ transaction.transactionDate | date: 'shortDate' }}</td>
                  <td>{{ transaction.description || '-' }}</td>
                  <td class="text-right font-mono">{{ transaction.amount | number: '1.2-2' }}</td>
                  <td>{{ transaction.creditClearingAccount?.name || '-' }}</td>
                </tr>
              </ng-template>
            </p-table>
          </div>
          </p-tabpanel>

          <!-- Expense Reconciliation -->
          <p-tabpanel value="2">
            <div *ngIf="expenseReport" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">{{ 'RECONCILIATION.REPORTS.PENDING' | translate }}</div>
                  <div class="text-2xl font-bold">{{ expenseReport.summary.pending.count }}</div>
                  <div class="text-sm">{{ expenseReport.summary.pending.amount | number: '1.2-2' }}</div>
                </div>
              </p-card>
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">{{ 'RECONCILIATION.REPORTS.MATCHED' | translate }}</div>
                  <div class="text-2xl font-bold">{{ expenseReport.summary.matched.count }}</div>
                  <div class="text-sm">{{ expenseReport.summary.matched.amount | number: '1.2-2' }}</div>
                </div>
              </p-card>
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">{{ 'RECONCILIATION.REPORTS.RECONCILED' | translate }}</div>
                  <div class="text-2xl font-bold">{{ expenseReport.summary.reconciled.count }}</div>
                  <div class="text-sm">{{ expenseReport.summary.reconciled.amount | number: '1.2-2' }}</div>
                </div>
              </p-card>
            </div>

            <p-table [value]="expenseReport?.transactions?.pending || []" styleClass="p-datatable-sm" [loading]="loading">
              <ng-template pTemplate="header">
                <tr>
                  <th>{{ 'RECONCILIATION.REPORTS.DATE' | translate }}</th>
                  <th>{{ 'RECONCILIATION.REPORTS.DESCRIPTION' | translate }}</th>
                  <th class="text-right">{{ 'RECONCILIATION.REPORTS.AMOUNT' | translate }}</th>
                  <th>{{ 'RECONCILIATION.REPORTS.ACCOUNT' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-transaction>
                <tr>
                  <td>{{ transaction.transactionDate | date: 'shortDate' }}</td>
                  <td>{{ transaction.description || '-' }}</td>
                  <td class="text-right font-mono">{{ transaction.amount | number: '1.2-2' }}</td>
                  <td>{{ transaction.debitClearingAccount?.name || '-' }}</td>
                </tr>
              </ng-template>
            </p-table>
          </div>
          </p-tabpanel>

          <!-- Aging Report -->
          <p-tabpanel value="3">
            <div *ngIf="agingReport" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">0-30 {{ 'RECONCILIATION.REPORTS.DAYS' | translate }}</div>
                  <div class="text-2xl font-bold">{{ agingReport.agingBuckets['0-30'].count }}</div>
                  <div class="text-sm">{{ agingReport.agingBuckets['0-30'].amount | number: '1.2-2' }}</div>
                </div>
              </p-card>
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">31-60 {{ 'RECONCILIATION.REPORTS.DAYS' | translate }}</div>
                  <div class="text-2xl font-bold">{{ agingReport.agingBuckets['31-60'].count }}</div>
                  <div class="text-sm">{{ agingReport.agingBuckets['31-60'].amount | number: '1.2-2' }}</div>
                </div>
              </p-card>
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">61-90 {{ 'RECONCILIATION.REPORTS.DAYS' | translate }}</div>
                  <div class="text-2xl font-bold">{{ agingReport.agingBuckets['61-90'].count }}</div>
                  <div class="text-sm">{{ agingReport.agingBuckets['61-90'].amount | number: '1.2-2' }}</div>
                </div>
              </p-card>
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">91+ {{ 'RECONCILIATION.REPORTS.DAYS' | translate }}</div>
                  <div class="text-2xl font-bold">{{ agingReport.agingBuckets['91+'].count }}</div>
                  <div class="text-sm">{{ agingReport.agingBuckets['91+'].amount | number: '1.2-2' }}</div>
                </div>
              </p-card>
            </div>

            <p-table [value]="agingReport?.agingBuckets?.['91+']?.transactions || []" styleClass="p-datatable-sm" [loading]="loading">
              <ng-template pTemplate="header">
                <tr>
                  <th>{{ 'RECONCILIATION.REPORTS.DATE' | translate }}</th>
                  <th>{{ 'RECONCILIATION.REPORTS.DESCRIPTION' | translate }}</th>
                  <th class="text-right">{{ 'RECONCILIATION.REPORTS.AMOUNT' | translate }}</th>
                  <th>{{ 'RECONCILIATION.REPORTS.DAYS_OLD' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-transaction>
                <tr>
                  <td>{{ transaction.transactionDate | date: 'shortDate' }}</td>
                  <td>{{ transaction.description || '-' }}</td>
                  <td class="text-right font-mono">{{ transaction.amount | number: '1.2-2' }}</td>
                  <td>
                    {{ getDaysOld(transaction.transactionDate) }}
                  </td>
                </tr>
              </ng-template>
            </p-table>
          </div>
          </p-tabpanel>
        </p-tabpanels>
      </p-tabs>
    </div>
  `,
})
export class ReconciliationReportsComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  dateFrom: Date = new Date(new Date().getFullYear(), 0, 1);
  dateTo: Date = new Date();

  summaryReport: any = null;
  revenueReport: any = null;
  expenseReport: any = null;
  agingReport: any = null;

  loading = false;
  businessId: string | null = null;
  private orgService = inject(OrganizationService);

  Math = Math;

  async ngOnInit() {
    // Get business ID from organization service
    this.orgService.getMyBusiness().subscribe({
      next: (business) => {
        if (business?.id) {
          this.businessId = business.id;
          this.loadReports();
        } else {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ERROR'),
            detail: this.translate.instant('ORGANIZATION.NO_BUSINESS'),
          });
        }
      },
      error: (error: any) => {
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('ERROR'),
          detail: error.message || 'Failed to load business',
        });
      },
    });
  }

  getDaysOld(date: Date | string): number {
    const transactionDate = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffTime = now.getTime() - transactionDate.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  }

  async loadReports() {
    if (!this.businessId) return;
    this.loading = true;
    try {
      const [summary, revenue, expense, aging] = await Promise.all([
        this.trpc.client.reconciliationReports.getSummary.query({
          dateFrom: this.dateFrom,
          dateTo: this.dateTo,
        }),
        this.trpc.client.reconciliationReports.getByAccountType.query({
          accountType: 'revenue',
          dateFrom: this.dateFrom,
          dateTo: this.dateTo,
        }),
        this.trpc.client.reconciliationReports.getByAccountType.query({
          accountType: 'expense',
          dateFrom: this.dateFrom,
          dateTo: this.dateTo,
        }),
        this.trpc.client.reconciliationReports.getAgingReport.query({
          asOfDate: this.dateTo,
        }),
      ]);

      this.summaryReport = summary;
      this.revenueReport = revenue;
      this.expenseReport = expense;
      this.agingReport = aging;
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }
}

