import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { TabsModule } from 'primeng/tabs';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { OrganizationService } from '../../../../core/organization/organization.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-financial-reports',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    DatePickerModule,
    SelectModule,
    TabsModule,
    CardModule,
    ToastModule,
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
          <h2 class="text-2xl font-bold">{{ 'ACCOUNTING.REPORTS.TITLE' | translate }}</h2>
          <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
        </div>
        <div class="flex gap-2">
          <p-button
            [label]="'ACCOUNTING.REPORTS.EXPORT_EXCEL' | translate"
            icon="pi pi-file-excel"
            (click)="exportExcel()"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'ACCOUNTING.REPORTS.EXPORT_PDF' | translate"
            icon="pi pi-file-pdf"
            (click)="exportPDF()"
            [text]="true"
          ></p-button>
        </div>
      </div>

      <!-- Date Range -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-surface-50 rounded-lg">
        <div class="flex flex-col">
          <label class="mb-2 text-sm font-medium">{{ 'ACCOUNTING.REPORTS.DATE_FROM' | translate }}</label>
          <p-datepicker
            [(ngModel)]="dateFrom"
            [showIcon]="true"
            [showButtonBar]="true"
            (dateChange)="loadReports()"
            dateFormat="yy-mm-dd"
          ></p-datepicker>
        </div>
        <div class="flex flex-col">
          <label class="mb-2 text-sm font-medium">{{ 'ACCOUNTING.REPORTS.DATE_TO' | translate }}</label>
          <p-datepicker
            [(ngModel)]="dateTo"
            [showIcon]="true"
            [showButtonBar]="true"
            (dateChange)="loadReports()"
            dateFormat="yy-mm-dd"
          ></p-datepicker>
        </div>
        <div class="flex items-end">
          <p-button
            [label]="'ACCOUNTING.REPORTS.LOAD' | translate"
            icon="pi pi-refresh"
            (click)="loadReports()"
            [loading]="loading"
          ></p-button>
        </div>
      </div>

      <!-- Tabs -->
      <p-tabs value="0">
        <p-tablist>
          <p-tab value="0">{{ 'ACCOUNTING.REPORTS.TRIAL_BALANCE' | translate }}</p-tab>
          <p-tab value="1">{{ 'ACCOUNTING.REPORTS.JOURNAL_BOOK' | translate }}</p-tab>
          <p-tab value="2">{{ 'ACCOUNTING.REPORTS.INCOME_STATEMENT' | translate }}</p-tab>
          <p-tab value="3">{{ 'ACCOUNTING.REPORTS.BALANCE_SHEET' | translate }}</p-tab>
          <p-tab value="4">{{ 'ACCOUNTING.REPORTS.CASH_FLOW' | translate }}</p-tab>
          <p-tab value="5">{{ 'ACCOUNTING.REPORTS.GENERAL_LEDGER' | translate }}</p-tab>
        </p-tablist>
        <p-tabpanels>
          <!-- Trial Balance -->
          <p-tabpanel value="0">
            <div *ngIf="loading" class="flex justify-center items-center py-8">
              <i class="pi pi-spin pi-spinner text-2xl text-primary-600"></i>
            </div>
            <div *ngIf="!loading && trialBalance" class="space-y-4">
            <div class="flex justify-between items-center">
              <div>
                <p class="text-sm text-gray-600">
                  {{ 'ACCOUNTING.REPORTS.PERIOD' | translate }}: {{ dateFrom | date: 'shortDate' }} -
                  {{ dateTo | date: 'shortDate' }}
                </p>
                <p
                  [class]="
                    'text-sm font-semibold ' + (trialBalance.isBalanced ? 'text-green-600' : 'text-red-600')
                  "
                >
                  {{ trialBalance.isBalanced ? '✓ ' : '✗ ' }}
                  {{ 'ACCOUNTING.REPORTS.BALANCED' | translate }}
                </p>
              </div>
            </div>

            <p-table [value]="trialBalance.accounts" styleClass="p-datatable-sm" [scrollable]="true" scrollHeight="500px">
              <ng-template pTemplate="header">
                <tr>
                  <th style="width: 100px">{{ 'ACCOUNTING.REPORTS.ACCOUNT_CODE' | translate }}</th>
                  <th>{{ 'ACCOUNTING.REPORTS.ACCOUNT_NAME' | translate }}</th>
                  <th class="text-right" style="width: 150px">{{ 'ACCOUNTING.REPORTS.DEBIT' | translate }}</th>
                  <th class="text-right" style="width: 150px">{{ 'ACCOUNTING.REPORTS.CREDIT' | translate }}</th>
                  <th class="text-right" style="width: 150px">{{ 'ACCOUNTING.REPORTS.BALANCE' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-account>
                <tr>
                  <td class="font-mono text-sm">{{ account.accountCode }}</td>
                  <td>{{ account.accountName }}</td>
                  <td class="text-right font-mono">{{ account.debitTotal | number: '1.2-2' }}</td>
                  <td class="text-right font-mono">{{ account.creditTotal | number: '1.2-2' }}</td>
                  <td class="text-right font-mono" [class.text-red-600]="account.balance < 0">
                    {{ account.balance | number: '1.2-2' }}
                  </td>
                </tr>
              </ng-template>
              <ng-template pTemplate="footer">
                <tr class="font-bold bg-surface-100">
                  <td colspan="2" class="text-right">{{ 'ACCOUNTING.REPORTS.TOTALS' | translate }}</td>
                  <td class="text-right font-mono">{{ trialBalance.totals.totalDebit | number: '1.2-2' }}</td>
                  <td class="text-right font-mono">{{ trialBalance.totals.totalCredit | number: '1.2-2' }}</td>
                  <td></td>
                </tr>
              </ng-template>
            </p-table>
          </div>
          </p-tabpanel>

          <!-- Journal Book -->
          <p-tabpanel value="1">
            <div *ngIf="loading" class="flex justify-center items-center py-8">
              <i class="pi pi-spin pi-spinner text-2xl text-primary-600"></i>
            </div>
            <div *ngIf="!loading && journalBook" class="space-y-4">
            <p-table [value]="journalBook.entries" styleClass="p-datatable-sm" [scrollable]="true" scrollHeight="500px">
              <ng-template pTemplate="header">
                <tr>
                  <th style="width: 120px">{{ 'ACCOUNTING.REPORTS.ENTRY_NUMBER' | translate }}</th>
                  <th style="width: 120px">{{ 'ACCOUNTING.REPORTS.DATE' | translate }}</th>
                  <th>{{ 'ACCOUNTING.REPORTS.DESCRIPTION' | translate }}</th>
                  <th style="width: 100px">{{ 'ACCOUNTING.REPORTS.STATUS' | translate }}</th>
                  <th class="text-right" style="width: 120px">{{ 'ACCOUNTING.REPORTS.DEBIT' | translate }}</th>
                  <th class="text-right" style="width: 120px">{{ 'ACCOUNTING.REPORTS.CREDIT' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-entry>
                <tr>
                  <td class="font-mono text-sm">{{ entry.entryNumber }}</td>
                  <td>{{ entry.entryDate | date: 'shortDate' }}</td>
                  <td>{{ entry.description || '-' }}</td>
                  <td>
                    <span
                      [class]="
                        'px-2 py-1 rounded text-xs font-semibold ' +
                        (entry.status === 'posted'
                          ? 'bg-green-100 text-green-800'
                          : entry.status === 'draft'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800')
                      "
                    >
                      {{ entry.status }}
                    </span>
                  </td>
                  <td class="text-right font-mono">{{ entry.totalDebit | number: '1.2-2' }}</td>
                  <td class="text-right font-mono">{{ entry.totalCredit | number: '1.2-2' }}</td>
                </tr>
              </ng-template>
            </p-table>
          </div>
          </p-tabpanel>

          <!-- Income Statement -->
          <p-tabpanel value="2">
            <div *ngIf="loading" class="flex justify-center items-center py-8">
              <i class="pi pi-spin pi-spinner text-2xl text-primary-600"></i>
            </div>
            <div *ngIf="!loading && incomeStatement" class="space-y-4">
            <!-- Revenues -->
            <p-card [header]="'ACCOUNTING.REPORTS.REVENUES' | translate">
              <p-table [value]="incomeStatement.revenues" styleClass="p-datatable-sm">
                <ng-template pTemplate="header">
                  <tr>
                    <th>{{ 'ACCOUNTING.REPORTS.ACCOUNT' | translate }}</th>
                    <th class="text-right">{{ 'ACCOUNTING.REPORTS.AMOUNT' | translate }}</th>
                  </tr>
                </ng-template>
                <ng-template pTemplate="body" let-revenue>
                  <tr>
                    <td>{{ revenue.accountCode }} - {{ revenue.accountName }}</td>
                    <td class="text-right font-mono">{{ revenue.amount | number: '1.2-2' }}</td>
                  </tr>
                </ng-template>
                <ng-template pTemplate="footer">
                  <tr class="font-bold">
                    <td>{{ 'ACCOUNTING.REPORTS.TOTAL_REVENUE' | translate }}</td>
                    <td class="text-right font-mono">{{ incomeStatement.totalRevenue | number: '1.2-2' }}</td>
                  </tr>
                </ng-template>
              </p-table>
            </p-card>

            <!-- Expenses -->
            <p-card [header]="'ACCOUNTING.REPORTS.EXPENSES' | translate">
              <p-table [value]="incomeStatement.expenses" styleClass="p-datatable-sm">
                <ng-template pTemplate="header">
                  <tr>
                    <th>{{ 'ACCOUNTING.REPORTS.ACCOUNT' | translate }}</th>
                    <th class="text-right">{{ 'ACCOUNTING.REPORTS.AMOUNT' | translate }}</th>
                  </tr>
                </ng-template>
                <ng-template pTemplate="body" let-expense>
                  <tr>
                    <td>{{ expense.accountCode }} - {{ expense.accountName }}</td>
                    <td class="text-right font-mono">{{ expense.amount | number: '1.2-2' }}</td>
                  </tr>
                </ng-template>
                <ng-template pTemplate="footer">
                  <tr class="font-bold">
                    <td>{{ 'ACCOUNTING.REPORTS.TOTAL_EXPENSES' | translate }}</td>
                    <td class="text-right font-mono">{{ incomeStatement.totalExpenses | number: '1.2-2' }}</td>
                  </tr>
                </ng-template>
              </p-table>
            </p-card>

            <!-- Net Income -->
            <div class="bg-surface-100 p-4 rounded-lg">
              <div class="flex justify-between items-center">
                <span class="text-lg font-bold">{{ 'ACCOUNTING.REPORTS.NET_INCOME' | translate }}</span>
                <span
                  [class]="'text-2xl font-bold font-mono ' + (incomeStatement.netIncome >= 0 ? 'text-green-600' : 'text-red-600')"
                >
                  {{ incomeStatement.netIncome | number: '1.2-2' }}
                </span>
              </div>
            </div>
          </div>
          </p-tabpanel>

          <!-- Balance Sheet -->
          <p-tabpanel value="3">
            <div *ngIf="loading" class="flex justify-center items-center py-8">
              <i class="pi pi-spin pi-spinner text-2xl text-primary-600"></i>
            </div>
            <div *ngIf="!loading && balanceSheet" class="space-y-4">
            <p class="text-sm text-gray-600">
              {{ 'ACCOUNTING.REPORTS.AS_OF' | translate }}: {{ dateTo | date: 'fullDate' }}
            </p>

            <div class="grid grid-cols-2 gap-4">
              <!-- Assets -->
              <p-card [header]="'ACCOUNTING.REPORTS.ASSETS' | translate">
                <p-table [value]="balanceSheet.assets" styleClass="p-datatable-sm">
                  <ng-template pTemplate="header">
                    <tr>
                      <th>{{ 'ACCOUNTING.REPORTS.ACCOUNT' | translate }}</th>
                      <th class="text-right">{{ 'ACCOUNTING.REPORTS.BALANCE' | translate }}</th>
                    </tr>
                  </ng-template>
                  <ng-template pTemplate="body" let-asset>
                    <tr>
                      <td>{{ asset.accountCode }} - {{ asset.accountName }}</td>
                      <td class="text-right font-mono">{{ asset.balance | number: '1.2-2' }}</td>
                    </tr>
                  </ng-template>
                  <ng-template pTemplate="footer">
                    <tr class="font-bold">
                      <td>{{ 'ACCOUNTING.REPORTS.TOTAL_ASSETS' | translate }}</td>
                      <td class="text-right font-mono">{{ balanceSheet.totalAssets | number: '1.2-2' }}</td>
                    </tr>
                  </ng-template>
                </p-table>
              </p-card>

              <!-- Liabilities & Equity -->
              <p-card [header]="'ACCOUNTING.REPORTS.LIABILITIES_EQUITY' | translate">
                <p-table [value]="getLiabilitiesAndEquity()" styleClass="p-datatable-sm">
                  <ng-template pTemplate="header">
                    <tr>
                      <th>{{ 'ACCOUNTING.REPORTS.ACCOUNT' | translate }}</th>
                      <th class="text-right">{{ 'ACCOUNTING.REPORTS.BALANCE' | translate }}</th>
                    </tr>
                  </ng-template>
                  <ng-template pTemplate="body" let-item>
                    <tr>
                      <td>{{ item.accountCode }} - {{ item.accountName }}</td>
                      <td class="text-right font-mono">{{ item.balance | number: '1.2-2' }}</td>
                    </tr>
                  </ng-template>
                  <ng-template pTemplate="footer">
                    <tr class="font-bold">
                      <td>{{ 'ACCOUNTING.REPORTS.TOTAL_LIABILITIES_EQUITY' | translate }}</td>
                      <td class="text-right font-mono">
                        {{ balanceSheet.totalLiabilitiesAndEquity | number: '1.2-2' }}
                      </td>
                    </tr>
                  </ng-template>
                </p-table>
              </p-card>
            </div>

            <!-- Balance Check -->
            <div
              [class]="
                'p-4 rounded-lg ' + (balanceSheet.isBalanced ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200')
              "
            >
              <div class="flex justify-between items-center">
                <span class="font-semibold">{{ 'ACCOUNTING.REPORTS.BALANCE_CHECK' | translate }}</span>
                <span [class]="'font-bold ' + (balanceSheet.isBalanced ? 'text-green-600' : 'text-red-600')">
                  {{ balanceSheet.isBalanced ? '✓ ' : '✗ ' }}
                  {{ balanceSheet.isBalanced ? ('ACCOUNTING.REPORTS.BALANCED' | translate) : ('ACCOUNTING.REPORTS.NOT_BALANCED' | translate) }}
                </span>
              </div>
              <div class="mt-2 text-sm text-gray-600">
                {{ 'ACCOUNTING.REPORTS.ASSETS' | translate }}: {{ balanceSheet.totalAssets | number: '1.2-2' }} | {{ 'ACCOUNTING.REPORTS.LIABILITIES_EQUITY' | translate }}:
                {{ balanceSheet.totalLiabilitiesAndEquity | number: '1.2-2' }}
              </div>
            </div>
          </div>
          </p-tabpanel>

          <!-- Cash Flow Statement -->
          <p-tabpanel value="4">
            <div *ngIf="loading" class="flex justify-center items-center py-8">
              <i class="pi pi-spin pi-spinner text-2xl text-primary-600"></i>
            </div>
            <div *ngIf="!loading && cashFlow" class="space-y-4">
            <div class="bg-surface-50 p-4 rounded-lg">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="text-sm font-medium text-gray-600">{{ 'ACCOUNTING.REPORTS.OPENING_CASH' | translate }}</label>
                  <div class="font-mono font-semibold text-lg">{{ cashFlow.openingCash | number: '1.2-2' }}</div>
                </div>
                <div>
                  <label class="text-sm font-medium text-gray-600">{{ 'ACCOUNTING.REPORTS.CLOSING_CASH' | translate }}</label>
                  <div class="font-mono font-semibold text-lg">{{ cashFlow.closingCash | number: '1.2-2' }}</div>
                </div>
              </div>
            </div>

            <!-- Operating Activities -->
            <p-card [header]="'ACCOUNTING.REPORTS.OPERATING_ACTIVITIES' | translate">
              <div class="space-y-2">
                <div class="flex justify-between">
                  <span>{{ 'ACCOUNTING.REPORTS.CASH_INFLOW' | translate }}</span>
                  <span class="font-mono font-semibold text-green-600">{{ cashFlow.operating.cashInflow | number: '1.2-2' }}</span>
                </div>
                <div class="flex justify-between">
                  <span>{{ 'ACCOUNTING.REPORTS.CASH_OUTFLOW' | translate }}</span>
                  <span class="font-mono font-semibold text-red-600">{{ cashFlow.operating.cashOutflow | number: '1.2-2' }}</span>
                </div>
                <div class="flex justify-between border-t pt-2 font-bold">
                  <span>{{ 'ACCOUNTING.REPORTS.NET_CASH' | translate }}</span>
                  <span class="font-mono" [class.text-green-600]="cashFlow.operating.netCash > 0" [class.text-red-600]="cashFlow.operating.netCash < 0">
                    {{ cashFlow.operating.netCash | number: '1.2-2' }}
                  </span>
                </div>
              </div>
            </p-card>

            <!-- Investing Activities -->
            <p-card [header]="'ACCOUNTING.REPORTS.INVESTING_ACTIVITIES' | translate">
              <div class="space-y-2">
                <div class="flex justify-between">
                  <span>{{ 'ACCOUNTING.REPORTS.CASH_INFLOW' | translate }}</span>
                  <span class="font-mono font-semibold text-green-600">{{ cashFlow.investing.cashInflow | number: '1.2-2' }}</span>
                </div>
                <div class="flex justify-between">
                  <span>{{ 'ACCOUNTING.REPORTS.CASH_OUTFLOW' | translate }}</span>
                  <span class="font-mono font-semibold text-red-600">{{ cashFlow.investing.cashOutflow | number: '1.2-2' }}</span>
                </div>
                <div class="flex justify-between border-t pt-2 font-bold">
                  <span>{{ 'ACCOUNTING.REPORTS.NET_CASH' | translate }}</span>
                  <span class="font-mono" [class.text-green-600]="cashFlow.investing.netCash > 0" [class.text-red-600]="cashFlow.investing.netCash < 0">
                    {{ cashFlow.investing.netCash | number: '1.2-2' }}
                  </span>
                </div>
              </div>
            </p-card>

            <!-- Financing Activities -->
            <p-card [header]="'ACCOUNTING.REPORTS.FINANCING_ACTIVITIES' | translate">
              <div class="space-y-2">
                <div class="flex justify-between">
                  <span>{{ 'ACCOUNTING.REPORTS.CASH_INFLOW' | translate }}</span>
                  <span class="font-mono font-semibold text-green-600">{{ cashFlow.financing.cashInflow | number: '1.2-2' }}</span>
                </div>
                <div class="flex justify-between">
                  <span>{{ 'ACCOUNTING.REPORTS.CASH_OUTFLOW' | translate }}</span>
                  <span class="font-mono font-semibold text-red-600">{{ cashFlow.financing.cashOutflow | number: '1.2-2' }}</span>
                </div>
                <div class="flex justify-between border-t pt-2 font-bold">
                  <span>{{ 'ACCOUNTING.REPORTS.NET_CASH' | translate }}</span>
                  <span class="font-mono" [class.text-green-600]="cashFlow.financing.netCash > 0" [class.text-red-600]="cashFlow.financing.netCash < 0">
                    {{ cashFlow.financing.netCash | number: '1.2-2' }}
                  </span>
                </div>
              </div>
            </p-card>

            <!-- Summary -->
            <div class="bg-surface-100 p-4 rounded-lg">
              <div class="flex justify-between items-center">
                <span class="text-lg font-bold">{{ 'ACCOUNTING.REPORTS.NET_CASH_FLOW' | translate }}</span>
                <span
                  class="text-2xl font-bold font-mono"
                  [class.text-green-600]="cashFlow.netCashFlow > 0"
                  [class.text-red-600]="cashFlow.netCashFlow < 0"
                >
                  {{ cashFlow.netCashFlow | number: '1.2-2' }}
                </span>
              </div>
              <div class="mt-4 text-sm text-gray-600">
                <div>{{ 'ACCOUNTING.REPORTS.OPENING_CASH' | translate }}: {{ cashFlow.openingCash | number: '1.2-2' }}</div>
                <div>{{ 'ACCOUNTING.REPORTS.NET_CASH_FLOW' | translate }}: {{ cashFlow.netCashFlow | number: '1.2-2' }}</div>
                <div class="font-semibold">{{ 'ACCOUNTING.REPORTS.CALCULATED_CLOSING' | translate }}: {{ cashFlow.reconciliation.calculatedClosingCash | number: '1.2-2' }}</div>
                <div class="font-semibold">{{ 'ACCOUNTING.REPORTS.ACTUAL_CLOSING' | translate }}: {{ cashFlow.reconciliation.actualClosingCash | number: '1.2-2' }}</div>
                <div
                  *ngIf="cashFlow.reconciliation.difference > 0.01"
                  class="text-red-600 font-semibold mt-2"
                >
                  {{ 'ACCOUNTING.REPORTS.RECONCILIATION_DIFFERENCE' | translate }}: {{ cashFlow.reconciliation.difference | number: '1.2-2' }}
                </div>
              </div>
            </div>
          </div>
          </p-tabpanel>

          <!-- General Ledger -->
          <p-tabpanel value="5">
            <div class="space-y-4">
            <div class="flex gap-4">
              <p-select
                [options]="accountOptions"
                [(ngModel)]="selectedAccountId"
                [placeholder]="'ACCOUNTING.REPORTS.SELECT_ACCOUNT' | translate"
                (selectionChange)="loadGeneralLedger()"
                [filter]="true"
                styleClass="w-full"
              ></p-select>
            </div>

            <div *ngIf="loading" class="flex justify-center items-center py-8">
              <i class="pi pi-spin pi-spinner text-2xl text-primary-600"></i>
            </div>
            <div *ngIf="!loading && generalLedger" class="space-y-4">
              <div class="bg-surface-50 p-4 rounded-lg">
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="text-sm font-medium text-gray-600">{{ 'ACCOUNTING.REPORTS.ACCOUNT' | translate }}</label>
                    <div class="font-semibold">{{ generalLedger.account.code }} - {{ generalLedger.account.name }}</div>
                  </div>
                  <div>
                    <label class="text-sm font-medium text-gray-600">{{ 'ACCOUNTING.REPORTS.OPENING_BALANCE' | translate }}</label>
                    <div class="font-mono font-semibold">{{ generalLedger.openingBalance | number: '1.2-2' }}</div>
                  </div>
                  <div>
                    <label class="text-sm font-medium text-gray-600">{{ 'ACCOUNTING.REPORTS.CLOSING_BALANCE' | translate }}</label>
                    <div class="font-mono font-semibold">{{ generalLedger.closingBalance | number: '1.2-2' }}</div>
                  </div>
                </div>
              </div>

              <p-table [value]="generalLedger.transactions" styleClass="p-datatable-sm" [scrollable]="true" scrollHeight="500px">
                <ng-template pTemplate="header">
                  <tr>
                    <th style="width: 120px">{{ 'ACCOUNTING.REPORTS.ENTRY_NUMBER' | translate }}</th>
                    <th style="width: 120px">{{ 'ACCOUNTING.REPORTS.DATE' | translate }}</th>
                    <th>{{ 'ACCOUNTING.REPORTS.DESCRIPTION' | translate }}</th>
                    <th class="text-right" style="width: 120px">{{ 'ACCOUNTING.REPORTS.DEBIT' | translate }}</th>
                    <th class="text-right" style="width: 120px">{{ 'ACCOUNTING.REPORTS.CREDIT' | translate }}</th>
                    <th class="text-right" style="width: 120px">{{ 'ACCOUNTING.REPORTS.BALANCE' | translate }}</th>
                  </tr>
                </ng-template>
                <ng-template pTemplate="body" let-transaction>
                  <tr>
                    <td class="font-mono text-sm">{{ transaction.entryNumber }}</td>
                    <td>{{ transaction.entryDate | date: 'shortDate' }}</td>
                    <td>{{ transaction.description || '-' }}</td>
                    <td class="text-right font-mono">{{ transaction.debit | number: '1.2-2' }}</td>
                    <td class="text-right font-mono">{{ transaction.credit | number: '1.2-2' }}</td>
                    <td class="text-right font-mono" [class.text-red-600]="transaction.balance < 0">
                      {{ transaction.balance | number: '1.2-2' }}
                    </td>
                  </tr>
                </ng-template>
              </p-table>
            </div>
          </div>
          </p-tabpanel>
        </p-tabpanels>
      </p-tabs>
    </div>
  `,
})
export class FinancialReportsComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['accounting-financial-reports'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  loading = false;
  dateFrom: Date = new Date(new Date().getFullYear(), 0, 1); // Start of year
  dateTo: Date = new Date();

  trialBalance: any = null;
  journalBook: any = null;
  incomeStatement: any = null;
  balanceSheet: any = null;
  cashFlow: any = null;
  generalLedger: any = null;

  accountOptions: Array<{ label: string; value: string }> = [];
  selectedAccountId: string = '';
  businessId: string | null = null;
  private orgService = inject(OrganizationService);

  getLiabilitiesAndEquity() {
    if (!this.balanceSheet) return [];
    return [...this.balanceSheet.liabilities, ...this.balanceSheet.equity];
  }

  async ngOnInit() {
    // Get business ID from organization service
    this.orgService.getMyBusiness().subscribe({
      next: (business) => {
        if (business?.id) {
          this.businessId = business.id;
          Promise.all([this.loadAccounts(), this.loadReports()]);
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

  async loadAccounts() {
    try {
      const accounts = await this.trpc.client.accounting.findAllAccounts.query();
      this.accountOptions = (accounts as any[]).map((acc) => ({
        label: `${acc.code} - ${acc.name}`,
        value: acc.id,
      }));
    } catch (error: any) {
      console.error('Failed to load accounts:', error);
    }
  }

  async loadReports() {
    if (!this.dateFrom || !this.dateTo) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('WARNING'),
        detail: this.translate.instant('ACCOUNTING.REPORTS.DATES_REQUIRED'),
      });
      return;
    }

    this.loading = true;
    try {
      // Load all reports in parallel
      const [trialBalance, journalBook, incomeStatement, balanceSheet, cashFlow] = await Promise.all([
        this.trpc.client.financialReports.trialBalance.query({
          dateFrom: this.dateFrom,
          dateTo: this.dateTo,
          includeZeroBalances: false,
        }),
        this.trpc.client.financialReports.journalBook.query({
          dateFrom: this.dateFrom,
          dateTo: this.dateTo,
          limit: 1000,
          offset: 0,
        }),
        this.trpc.client.financialReports.incomeStatement.query({
          dateFrom: this.dateFrom,
          dateTo: this.dateTo,
        }),
        this.trpc.client.financialReports.balanceSheet.query({
          asOfDate: this.dateTo,
        }),
        this.trpc.client.financialReports.cashFlowStatement.query({
          dateFrom: this.dateFrom,
          dateTo: this.dateTo,
        }),
      ]);

      this.trialBalance = trialBalance as any;
      this.journalBook = journalBook as any;
      this.incomeStatement = incomeStatement as any;
      this.balanceSheet = balanceSheet as any;
      this.cashFlow = cashFlow as any;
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

  async loadGeneralLedger() {
    if (!this.selectedAccountId) {
      return;
    }

    if (!this.businessId) return;
    this.loading = true;
    try {
      this.generalLedger = await this.trpc.client.financialReports.generalLedger.query({
        accountId: this.selectedAccountId,
        dateFrom: this.dateFrom,
        dateTo: this.dateTo,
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

  exportExcel() {
    // TODO: Implement Excel export
    this.messageService.add({
      severity: 'info',
      summary: this.translate.instant('INFO'),
      detail: this.translate.instant('ACCOUNTING.REPORTS.EXPORT_PENDING'),
    });
  }

  exportPDF() {
    // TODO: Implement PDF export
    this.messageService.add({
      severity: 'info',
      summary: this.translate.instant('INFO'),
      detail: this.translate.instant('ACCOUNTING.REPORTS.EXPORT_PENDING'),
    });
  }
}

