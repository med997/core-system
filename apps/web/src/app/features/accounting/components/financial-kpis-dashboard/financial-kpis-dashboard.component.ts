import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { ChartModule } from 'primeng/chart';
import { ToastModule } from 'primeng/toast';
import { TabsModule } from 'primeng/tabs';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { OrganizationService } from '../../../../core/organization/organization.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-financial-kpis-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    DatePickerModule,
    SelectModule,
    TableModule,
    ChartModule,
    ToastModule,
    TabsModule,
    TranslateModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <div class="flex items-center gap-2">
          <h2 class="text-2xl font-bold">{{ 'ACCOUNTING.KPIS.TITLE' | translate }}</h2>
          <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
        </div>
        <div class="flex gap-2">
          <p-datepicker
            [(ngModel)]="selectedDate"
            [showIcon]="true"
            [showButtonBar]="true"
            (onSelect)="loadKPIs()"
            dateFormat="yy-mm-dd"
          ></p-datepicker>
          <p-button
            [label]="'ACCOUNTING.KPIS.REFRESH' | translate"
            icon="pi pi-refresh"
            (click)="loadKPIs()"
            [loading]="loading"
          ></p-button>
        </div>
      </div>

      <p-tabs value="0">
        <p-tablist>
          <p-tab value="0">{{ 'ACCOUNTING.KPIS.OVERVIEW' | translate }}</p-tab>
          <p-tab value="1">{{ 'ACCOUNTING.KPIS.MONTHLY_COMPARISON' | translate }}</p-tab>
          <p-tab value="2">{{ 'ACCOUNTING.KPIS.YEAR_OVER_YEAR' | translate }}</p-tab>
        </p-tablist>
        <p-tabpanels>
          <!-- KPIs Overview -->
          <p-tabpanel value="0">
            <div *ngIf="loading" class="flex justify-center items-center py-8">
              <i class="pi pi-spin pi-spinner text-2xl text-primary-600"></i>
            </div>
            <div *ngIf="!loading && kpis" class="space-y-6">
            <!-- Profitability KPIs -->
            <div>
              <h3 class="text-lg font-bold mb-4">{{ 'ACCOUNTING.KPIS.PROFITABILITY' | translate }}</h3>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <p-card>
                  <div class="text-center">
                    <div class="text-sm text-gray-600 mb-2">{{ 'ACCOUNTING.KPIS.GROSS_MARGIN' | translate }}</div>
                    <div
                      class="text-3xl font-bold mb-2"
                      [class.text-green-600]="kpis.profitability.grossMargin.status === 'good'"
                      [class.text-yellow-600]="kpis.profitability.grossMargin.status === 'warning'"
                      [class.text-red-600]="kpis.profitability.grossMargin.status === 'critical'"
                    >
                      {{ kpis.profitability.grossMargin.value }}%
                    </div>
                    <div class="text-xs text-gray-500">
                      {{ 'ACCOUNTING.KPIS.TARGET' | translate }}: {{ kpis.profitability.grossMargin.target }}%
                    </div>
                    <div
                      class="mt-2 px-2 py-1 rounded text-xs font-semibold inline-block"
                      [class.bg-green-100]="kpis.profitability.grossMargin.status === 'good'"
                      [class.text-green-800]="kpis.profitability.grossMargin.status === 'good'"
                      [class.bg-yellow-100]="kpis.profitability.grossMargin.status === 'warning'"
                      [class.text-yellow-800]="kpis.profitability.grossMargin.status === 'warning'"
                      [class.bg-red-100]="kpis.profitability.grossMargin.status === 'critical'"
                      [class.text-red-800]="kpis.profitability.grossMargin.status === 'critical'"
                    >
                      {{ 'ACCOUNTING.KPIS.STATUS.' + kpis.profitability.grossMargin.status.toUpperCase() | translate }}
                    </div>
                  </div>
                </p-card>

                <p-card>
                  <div class="text-center">
                    <div class="text-sm text-gray-600 mb-2">{{ 'ACCOUNTING.KPIS.NET_MARGIN' | translate }}</div>
                    <div
                      class="text-3xl font-bold mb-2"
                      [class.text-green-600]="kpis.profitability.netMargin.status === 'good'"
                      [class.text-yellow-600]="kpis.profitability.netMargin.status === 'warning'"
                      [class.text-red-600]="kpis.profitability.netMargin.status === 'critical'"
                    >
                      {{ kpis.profitability.netMargin.value }}%
                    </div>
                    <div class="text-xs text-gray-500">
                      {{ 'ACCOUNTING.KPIS.TARGET' | translate }}: {{ kpis.profitability.netMargin.target }}%
                    </div>
                    <div
                      class="mt-2 px-2 py-1 rounded text-xs font-semibold inline-block"
                      [class.bg-green-100]="kpis.profitability.netMargin.status === 'good'"
                      [class.text-green-800]="kpis.profitability.netMargin.status === 'good'"
                      [class.bg-yellow-100]="kpis.profitability.netMargin.status === 'warning'"
                      [class.text-yellow-800]="kpis.profitability.netMargin.status === 'warning'"
                      [class.bg-red-100]="kpis.profitability.netMargin.status === 'critical'"
                      [class.text-red-800]="kpis.profitability.netMargin.status === 'critical'"
                    >
                      {{ 'ACCOUNTING.KPIS.STATUS.' + kpis.profitability.netMargin.status.toUpperCase() | translate }}
                    </div>
                  </div>
                </p-card>

                <p-card>
                  <div class="text-center">
                    <div class="text-sm text-gray-600 mb-2">{{ 'ACCOUNTING.KPIS.ROA' | translate }}</div>
                    <div
                      class="text-3xl font-bold mb-2"
                      [class.text-green-600]="kpis.profitability.roa.status === 'good'"
                      [class.text-yellow-600]="kpis.profitability.roa.status === 'warning'"
                      [class.text-red-600]="kpis.profitability.roa.status === 'critical'"
                    >
                      {{ kpis.profitability.roa.value }}%
                    </div>
                    <div class="text-xs text-gray-500">
                      {{ 'ACCOUNTING.KPIS.TARGET' | translate }}: {{ kpis.profitability.roa.target }}%
                    </div>
                    <div
                      class="mt-2 px-2 py-1 rounded text-xs font-semibold inline-block"
                      [class.bg-green-100]="kpis.profitability.roa.status === 'good'"
                      [class.text-green-800]="kpis.profitability.roa.status === 'good'"
                      [class.bg-yellow-100]="kpis.profitability.roa.status === 'warning'"
                      [class.text-yellow-800]="kpis.profitability.roa.status === 'warning'"
                      [class.bg-red-100]="kpis.profitability.roa.status === 'critical'"
                      [class.text-red-800]="kpis.profitability.roa.status === 'critical'"
                    >
                      {{ 'ACCOUNTING.KPIS.STATUS.' + kpis.profitability.roa.status.toUpperCase() | translate }}
                    </div>
                  </div>
                </p-card>
              </div>
            </div>

            <!-- Liquidity KPIs -->
            <div>
              <h3 class="text-lg font-bold mb-4">{{ 'ACCOUNTING.KPIS.LIQUIDITY' | translate }}</h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <p-card>
                  <div class="text-center">
                    <div class="text-sm text-gray-600 mb-2">{{ 'ACCOUNTING.KPIS.CURRENT_RATIO' | translate }}</div>
                    <div
                      class="text-3xl font-bold mb-2"
                      [class.text-green-600]="kpis.liquidity.currentRatio.status === 'good'"
                      [class.text-yellow-600]="kpis.liquidity.currentRatio.status === 'warning'"
                      [class.text-red-600]="kpis.liquidity.currentRatio.status === 'critical'"
                    >
                      {{ kpis.liquidity.currentRatio.value | number: '1.2-2' }}
                    </div>
                    <div class="text-xs text-gray-500">
                      {{ 'ACCOUNTING.KPIS.TARGET' | translate }}: {{ kpis.liquidity.currentRatio.target }}
                    </div>
                  </div>
                </p-card>

                <p-card>
                  <div class="text-center">
                    <div class="text-sm text-gray-600 mb-2">{{ 'ACCOUNTING.KPIS.QUICK_RATIO' | translate }}</div>
                    <div
                      class="text-3xl font-bold mb-2"
                      [class.text-green-600]="kpis.liquidity.quickRatio.status === 'good'"
                      [class.text-yellow-600]="kpis.liquidity.quickRatio.status === 'warning'"
                      [class.text-red-600]="kpis.liquidity.quickRatio.status === 'critical'"
                    >
                      {{ kpis.liquidity.quickRatio.value | number: '1.2-2' }}
                    </div>
                    <div class="text-xs text-gray-500">
                      {{ 'ACCOUNTING.KPIS.TARGET' | translate }}: {{ kpis.liquidity.quickRatio.target }}
                    </div>
                  </div>
                </p-card>
              </div>
            </div>

            <!-- Collection KPIs -->
            <div>
              <h3 class="text-lg font-bold mb-4">{{ 'ACCOUNTING.KPIS.COLLECTION' | translate }}</h3>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <p-card>
                  <div class="text-center">
                    <div class="text-sm text-gray-600 mb-2">{{ 'ACCOUNTING.KPIS.COLLECTION_RATE' | translate }}</div>
                    <div
                      class="text-3xl font-bold mb-2"
                      [class.text-green-600]="kpis.collection.collectionRate.status === 'good'"
                      [class.text-yellow-600]="kpis.collection.collectionRate.status === 'warning'"
                      [class.text-red-600]="kpis.collection.collectionRate.status === 'critical'"
                    >
                      {{ kpis.collection.collectionRate.value }}%
                    </div>
                    <div class="text-xs text-gray-500">
                      {{ 'ACCOUNTING.KPIS.TARGET' | translate }}: {{ kpis.collection.collectionRate.target }}%
                    </div>
                  </div>
                </p-card>

                <p-card>
                  <div class="text-center">
                    <div class="text-sm text-gray-600 mb-2">{{ 'ACCOUNTING.KPIS.DSO' | translate }}</div>
                    <div
                      class="text-3xl font-bold mb-2"
                      [class.text-green-600]="kpis.collection.dso.status === 'good'"
                      [class.text-yellow-600]="kpis.collection.dso.status === 'warning'"
                      [class.text-red-600]="kpis.collection.dso.status === 'critical'"
                    >
                      {{ kpis.collection.dso.value | number: '1.0-0' }}
                    </div>
                    <div class="text-xs text-gray-500">
                      {{ 'ACCOUNTING.KPIS.TARGET' | translate }}: {{ kpis.collection.dso.target }} {{ 'ACCOUNTING.KPIS.DAYS' | translate }}
                    </div>
                  </div>
                </p-card>

                <p-card>
                  <div class="text-center">
                    <div class="text-sm text-gray-600 mb-2">{{ 'ACCOUNTING.KPIS.OVERDUE_RATE' | translate }}</div>
                    <div
                      class="text-3xl font-bold mb-2"
                      [class.text-green-600]="kpis.collection.overdueRate.status === 'good'"
                      [class.text-yellow-600]="kpis.collection.overdueRate.status === 'warning'"
                      [class.text-red-600]="kpis.collection.overdueRate.status === 'critical'"
                    >
                      {{ kpis.collection.overdueRate.value }}%
                    </div>
                    <div class="text-xs text-gray-500">
                      {{ 'ACCOUNTING.KPIS.TARGET' | translate }}: {{ kpis.collection.overdueRate.target }}%
                    </div>
                  </div>
                </p-card>
              </div>
            </div>
          </div>
          </p-tabpanel>

          <!-- Monthly Comparison -->
          <p-tabpanel value="1">
            <div class="mb-4 flex gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ACCOUNTING.KPIS.YEAR' | translate }}</label>
              <input
                type="number"
                [(ngModel)]="comparisonYear"
                (change)="loadMonthlyComparison()"
                class="p-inputtext p-component w-32"
                min="2020"
                max="2100"
              />
            </div>
            <div class="flex items-end">
              <p-button
                [label]="'ACCOUNTING.KPIS.LOAD' | translate"
                icon="pi pi-refresh"
                (click)="loadMonthlyComparison()"
                [loading]="loadingComparison"
              ></p-button>
            </div>
          </div>

          <div *ngIf="loadingComparison" class="flex justify-center items-center py-8">
            <i class="pi pi-spin pi-spinner text-2xl text-primary-600"></i>
          </div>
          <div *ngIf="!loadingComparison && monthlyComparison" class="space-y-4">
            <!-- Summary -->
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">{{ 'ACCOUNTING.KPIS.TOTAL_REVENUE' | translate }}</div>
                  <div class="text-2xl font-bold text-blue-600">
                    {{ monthlyComparison.totals.revenue | number: '1.2-2' }}
                  </div>
                </div>
              </p-card>
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">{{ 'ACCOUNTING.KPIS.TOTAL_EXPENSES' | translate }}</div>
                  <div class="text-2xl font-bold text-red-600">
                    {{ monthlyComparison.totals.expenses | number: '1.2-2' }}
                  </div>
                </div>
              </p-card>
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">{{ 'ACCOUNTING.KPIS.TOTAL_PROFIT' | translate }}</div>
                  <div class="text-2xl font-bold text-green-600">
                    {{ monthlyComparison.totals.netProfit | number: '1.2-2' }}
                  </div>
                </div>
              </p-card>
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">{{ 'ACCOUNTING.KPIS.AVG_MONTHLY_PROFIT' | translate }}</div>
                  <div class="text-2xl font-bold text-purple-600">
                    {{ monthlyComparison.averages.netProfit | number: '1.2-2' }}
                  </div>
                </div>
              </p-card>
            </div>

            <!-- Monthly Table -->
            <p-table [value]="monthlyComparison.months" styleClass="p-datatable-sm">
              <ng-template pTemplate="header">
                <tr>
                  <th>{{ 'ACCOUNTING.KPIS.MONTH' | translate }}</th>
                  <th class="text-right">{{ 'ACCOUNTING.KPIS.REVENUE' | translate }}</th>
                  <th class="text-right">{{ 'ACCOUNTING.KPIS.EXPENSES' | translate }}</th>
                  <th class="text-right">{{ 'ACCOUNTING.KPIS.PROFIT' | translate }}</th>
                  <th class="text-right">{{ 'ACCOUNTING.KPIS.REVENUE_CHANGE' | translate }}</th>
                  <th class="text-right">{{ 'ACCOUNTING.KPIS.PROFIT_CHANGE' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-month>
                <tr>
                  <td class="font-semibold">{{ month.monthName }}</td>
                  <td class="text-right font-mono">{{ month.revenue | number: '1.2-2' }}</td>
                  <td class="text-right font-mono">{{ month.expenses | number: '1.2-2' }}</td>
                  <td
                    class="text-right font-mono font-bold"
                    [class.text-green-600]="month.netProfit > 0"
                    [class.text-red-600]="month.netProfit < 0"
                  >
                    {{ month.netProfit | number: '1.2-2' }}
                  </td>
                  <td
                    class="text-right font-mono"
                    [class.text-green-600]="month.revenueChange > 0"
                    [class.text-red-600]="month.revenueChange < 0"
                  >
                    <span *ngIf="month.revenueChange !== 0">
                      {{ month.revenueChange > 0 ? '+' : '' }}{{ month.revenueChange }}%
                    </span>
                    <span *ngIf="month.revenueChange === 0">-</span>
                  </td>
                  <td
                    class="text-right font-mono"
                    [class.text-green-600]="month.profitChange > 0"
                    [class.text-red-600]="month.profitChange < 0"
                  >
                    <span *ngIf="month.profitChange !== 0">
                      {{ month.profitChange > 0 ? '+' : '' }}{{ month.profitChange }}%
                    </span>
                    <span *ngIf="month.profitChange === 0">-</span>
                  </td>
                </tr>
              </ng-template>
            </p-table>
          </div>
          </p-tabpanel>

          <!-- Year over Year -->
          <p-tabpanel value="2">
          <div class="mb-4 flex gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ACCOUNTING.KPIS.CURRENT_YEAR' | translate }}</label>
              <input
                type="number"
                [(ngModel)]="currentYear"
                (change)="loadYearOverYear()"
                class="p-inputtext p-component w-32"
                min="2020"
                max="2100"
              />
            </div>
            <div class="flex items-end">
              <p-button
                [label]="'ACCOUNTING.KPIS.COMPARE' | translate"
                icon="pi pi-chart-line"
                (click)="loadYearOverYear()"
                [loading]="loadingComparison"
              ></p-button>
            </div>
          </div>

          <div *ngIf="loadingComparison" class="flex justify-center items-center py-8">
            <i class="pi pi-spin pi-spinner text-2xl text-primary-600"></i>
          </div>
          <div *ngIf="!loadingComparison && yearOverYear" class="space-y-6">
            <!-- Comparison Cards -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">{{ 'ACCOUNTING.KPIS.GROSS_MARGIN' | translate }}</div>
                  <div class="text-2xl font-bold mb-2">
                    {{ yearOverYear.profitability.grossMargin.current }}%
                  </div>
                  <div class="text-xs text-gray-500 mb-2">
                    {{ 'ACCOUNTING.KPIS.PREVIOUS' | translate }}: {{ yearOverYear.profitability.grossMargin.previous }}%
                  </div>
                  <div
                    class="text-sm font-semibold"
                    [class.text-green-600]="yearOverYear.profitability.grossMargin.change > 0"
                    [class.text-red-600]="yearOverYear.profitability.grossMargin.change < 0"
                  >
                    {{ yearOverYear.profitability.grossMargin.change > 0 ? '+' : ''
                    }}{{ yearOverYear.profitability.grossMargin.change | number: '1.1-1' }}%
                  </div>
                </div>
              </p-card>

              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">{{ 'ACCOUNTING.KPIS.NET_MARGIN' | translate }}</div>
                  <div class="text-2xl font-bold mb-2">
                    {{ yearOverYear.profitability.netMargin.current }}%
                  </div>
                  <div class="text-xs text-gray-500 mb-2">
                    {{ 'ACCOUNTING.KPIS.PREVIOUS' | translate }}: {{ yearOverYear.profitability.netMargin.previous }}%
                  </div>
                  <div
                    class="text-sm font-semibold"
                    [class.text-green-600]="yearOverYear.profitability.netMargin.change > 0"
                    [class.text-red-600]="yearOverYear.profitability.netMargin.change < 0"
                  >
                    {{ yearOverYear.profitability.netMargin.change > 0 ? '+' : ''
                    }}{{ yearOverYear.profitability.netMargin.change | number: '1.1-1' }}%
                  </div>
                </div>
              </p-card>

              <p-card>
                <div class="text-center">
                  <div class="text-sm text-gray-600 mb-2">{{ 'ACCOUNTING.KPIS.COLLECTION_RATE' | translate }}</div>
                  <div class="text-2xl font-bold mb-2">
                    {{ yearOverYear.collection.collectionRate.current }}%
                  </div>
                  <div class="text-xs text-gray-500 mb-2">
                    {{ 'ACCOUNTING.KPIS.PREVIOUS' | translate }}: {{ yearOverYear.collection.collectionRate.previous }}%
                  </div>
                  <div
                    class="text-sm font-semibold"
                    [class.text-green-600]="yearOverYear.collection.collectionRate.change > 0"
                    [class.text-red-600]="yearOverYear.collection.collectionRate.change < 0"
                  >
                    {{ yearOverYear.collection.collectionRate.change > 0 ? '+' : ''
                    }}{{ yearOverYear.collection.collectionRate.change | number: '1.1-1' }}%
                  </div>
                </div>
              </p-card>
            </div>

            <!-- Detailed Comparison Table -->
            <p-table [value]="yearOverYearTable" styleClass="p-datatable-sm">
              <ng-template pTemplate="header">
                <tr>
                  <th>{{ 'ACCOUNTING.KPIS.KPI' | translate }}</th>
                  <th class="text-right">{{ 'ACCOUNTING.KPIS.CURRENT_YEAR' | translate }}</th>
                  <th class="text-right">{{ 'ACCOUNTING.KPIS.PREVIOUS_YEAR' | translate }}</th>
                  <th class="text-right">{{ 'ACCOUNTING.KPIS.CHANGE' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-row>
                <tr>
                  <td class="font-semibold">{{ row.label }}</td>
                  <td class="text-right font-mono">{{ row.current | number: '1.2-2' }}{{ row.unit }}</td>
                  <td class="text-right font-mono">{{ row.previous | number: '1.2-2' }}{{ row.unit }}</td>
                  <td
                    class="text-right font-mono font-bold"
                    [class.text-green-600]="row.change > 0"
                    [class.text-red-600]="row.change < 0"
                  >
                    {{ row.change > 0 ? '+' : '' }}{{ row.change | number: '1.1-1' }}%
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
export class FinancialKPIsDashboardComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  selectedDate: Date = new Date();
  comparisonYear: number = new Date().getFullYear();
  currentYear: number = new Date().getFullYear();

  screenInfo = SCREEN_INFO_DATA['accounting-financial-kpis'];
  kpis: any = null;
  monthlyComparison: any = null;
  yearOverYear: any = null;
  yearOverYearTable: any[] = [];

  loading = false;
  loadingComparison = false;
  businessId: string | null = null;
  private orgService = inject(OrganizationService);

  async ngOnInit() {
    // Get business ID from organization service
    this.orgService.getMyBusiness().subscribe({
      next: (business) => {
        if (business?.id) {
          this.businessId = business.id;
          this.loadKPIs();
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

  async loadKPIs() {
    if (!this.businessId) return;
    this.loading = true;
    try {
      this.kpis = await this.trpc.client.financialAnalysis.calculateKPIs.query({
        asOfDate: this.selectedDate,
      });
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

  async loadMonthlyComparison() {
    if (!this.businessId) return;
    this.loadingComparison = true;
    try {
      this.monthlyComparison = await this.trpc.client.financialAnalysis.monthlyComparison.query({
        year: this.comparisonYear,
        months: 12,
      });
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loadingComparison = false;
      this.cdr.detectChanges();
    }
  }

  async loadYearOverYear() {
    if (!this.businessId) return;
    this.loadingComparison = true;
    try {
      this.yearOverYear = await this.trpc.client.financialAnalysis.yearOverYearComparison.query({
        currentYear: this.currentYear,
      });

      // Build comparison table
      this.yearOverYearTable = [
        {
          label: this.translate.instant('ACCOUNTING.KPIS.GROSS_MARGIN'),
          current: this.yearOverYear.profitability.grossMargin.current,
          previous: this.yearOverYear.profitability.grossMargin.previous,
          change: this.yearOverYear.profitability.grossMargin.change,
          unit: '%',
        },
        {
          label: this.translate.instant('ACCOUNTING.KPIS.NET_MARGIN'),
          current: this.yearOverYear.profitability.netMargin.current,
          previous: this.yearOverYear.profitability.netMargin.previous,
          change: this.yearOverYear.profitability.netMargin.change,
          unit: '%',
        },
        {
          label: this.translate.instant('ACCOUNTING.KPIS.ROA'),
          current: this.yearOverYear.profitability.roa.current,
          previous: this.yearOverYear.profitability.roa.previous,
          change: this.yearOverYear.profitability.roa.change,
          unit: '%',
        },
        {
          label: this.translate.instant('ACCOUNTING.KPIS.CURRENT_RATIO'),
          current: this.yearOverYear.liquidity.currentRatio.current,
          previous: this.yearOverYear.liquidity.currentRatio.previous,
          change: this.yearOverYear.liquidity.currentRatio.change,
          unit: '',
        },
        {
          label: this.translate.instant('ACCOUNTING.KPIS.COLLECTION_RATE'),
          current: this.yearOverYear.collection.collectionRate.current,
          previous: this.yearOverYear.collection.collectionRate.previous,
          change: this.yearOverYear.collection.collectionRate.change,
          unit: '%',
        },
        {
          label: this.translate.instant('ACCOUNTING.KPIS.DSO'),
          current: this.yearOverYear.collection.dso.current,
          previous: this.yearOverYear.collection.dso.previous,
          change: this.yearOverYear.collection.dso.change,
          unit: ' ' + this.translate.instant('ACCOUNTING.KPIS.DAYS'),
        },
      ];
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loadingComparison = false;
      this.cdr.detectChanges();
    }
  }
}

