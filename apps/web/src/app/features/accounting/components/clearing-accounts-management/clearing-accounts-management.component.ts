import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-clearing-accounts-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    CardModule,
    TableModule,
    DialogModule,
    SelectModule,
    ToastModule,
    TranslateModule,
    ScreenInfoDialogComponent,
    BaseTableComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <!-- Summary Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <p-card>
          <div class="text-center">
            <div class="text-3xl font-bold text-blue-600">{{ clearingAccounts?.length || 0 }}</div>
            <div class="text-sm text-gray-600 mt-2">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.TOTAL_ACCOUNTS' | translate }}</div>
          </div>
        </p-card>
        <p-card>
          <div class="text-center">
            <div class="text-3xl font-bold text-orange-600">{{ totalPendingTransactions }}</div>
            <div class="text-sm text-gray-600 mt-2">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.PENDING_TRANSACTIONS' | translate }}</div>
          </div>
        </p-card>
        <p-card>
          <div class="text-center">
            <div class="text-3xl font-bold text-green-600">{{ totalMatched }}</div>
            <div class="text-sm text-gray-600 mt-2">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.MATCHED' | translate }}</div>
          </div>
        </p-card>
        <p-card>
          <div class="text-center">
            <div class="text-3xl font-bold text-purple-600">{{ totalReconciled }}</div>
            <div class="text-sm text-gray-600 mt-2">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.RECONCILED' | translate }}</div>
          </div>
        </p-card>
      </div>

      <!-- Clearing Accounts Table -->
      <app-base-table #baseTable [config]="tableConfig"></app-base-table>

      <!-- Account Details Dialog -->
      <p-dialog
        [(visible)]="showAccountDialog"
        [header]="'ACCOUNTING.CLEARING_ACCOUNTS.ACCOUNT_DETAILS' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '900px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div *ngIf="selectedAccount" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-gray-600">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.CODE' | translate }}</label>
              <div class="font-mono font-semibold">{{ selectedAccount.code }}</div>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-600">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.NAME' | translate }}</label>
              <div class="font-semibold">{{ selectedAccount.name }}</div>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-600">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.TYPE' | translate }}</label>
              <div>{{ selectedAccount.type }}</div>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-600">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.NATURE' | translate }}</label>
              <div>{{ selectedAccount.nature }}</div>
            </div>
          </div>

          <div *ngIf="selectedAccount.linkedPermanentAccount" class="p-4 bg-blue-50 rounded-lg">
            <label class="text-sm font-medium text-gray-600 mb-2 block">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.PERMANENT_ACCOUNT' | translate }}</label>
            <div class="font-mono">{{ selectedAccount.linkedPermanentAccount.code }}</div>
            <div>{{ selectedAccount.linkedPermanentAccount.name }}</div>
          </div>

          <div *ngIf="selectedAccount.summary" class="grid grid-cols-3 gap-4 p-4 bg-surface-50 rounded-lg">
            <div>
              <label class="text-sm font-medium text-gray-600">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.PENDING_DEBIT' | translate }}</label>
              <div class="text-xl font-bold font-mono">{{ selectedAccount.summary.pendingDebitTotal | number: '1.2-2' }}</div>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-600">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.PENDING_CREDIT' | translate }}</label>
              <div class="text-xl font-bold font-mono">{{ selectedAccount.summary.pendingCreditTotal | number: '1.2-2' }}</div>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-600">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.NET_BALANCE' | translate }}</label>
              <div
                class="text-xl font-bold font-mono"
                [class.text-red-600]="selectedAccount.summary.netBalance < 0"
                [class.text-green-600]="selectedAccount.summary.netBalance > 0"
              >
                {{ selectedAccount.summary.netBalance | number: '1.2-2' }}
              </div>
            </div>
            <div class="col-span-3">
              <label class="text-sm font-medium text-gray-600">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.PENDING_COUNT' | translate }}</label>
              <div class="text-lg font-semibold">{{ selectedAccount.summary.pendingCount }}</div>
            </div>
          </div>
        </div>
      </p-dialog>

      <!-- Transactions Dialog -->
      <p-dialog
        [(visible)]="showTransactionsDialog"
        [header]="'ACCOUNTING.CLEARING_ACCOUNTS.PENDING_TRANSACTIONS' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '1000px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div *ngIf="selectedAccount">
          <p-table [value]="pendingTransactions || []" styleClass="p-datatable-sm" [loading]="loadingTransactions">
            <ng-template pTemplate="header">
              <tr>
                <th style="width: 120px">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.DATE' | translate }}</th>
                <th>{{ 'ACCOUNTING.CLEARING_ACCOUNTS.DESCRIPTION' | translate }}</th>
                <th>{{ 'ACCOUNTING.CLEARING_ACCOUNTS.REFERENCE' | translate }}</th>
                <th class="text-right" style="width: 120px">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.AMOUNT' | translate }}</th>
                <th style="width: 100px">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.SIDE' | translate }}</th>
                <th style="width: 100px">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.STATUS' | translate }}</th>
              </tr>
            </ng-template>
            <ng-template pTemplate="body" let-transaction>
              <tr>
                <td>{{ transaction.transactionDate | date: 'shortDate' }}</td>
                <td>{{ transaction.description || '-' }}</td>
                <td class="font-mono text-sm">{{ transaction.referenceNumber || '-' }}</td>
                <td class="text-right font-mono">{{ transaction.amount | number: '1.2-2' }}</td>
                <td>
                  <span
                    [class]="
                      'px-2 py-1 rounded text-xs font-semibold ' +
                      (transaction.debitClearingAccountId === selectedAccount.id
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-green-100 text-green-800')
                    "
                  >
                    {{ transaction.debitClearingAccountId === selectedAccount.id ? 'Debit' : 'Credit' }}
                  </span>
                </td>
                <td>
                  <span
                    [class]="
                      'px-2 py-1 rounded text-xs font-semibold ' +
                      (transaction.reconciliationStatus === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : transaction.reconciliationStatus === 'matched'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-green-100 text-green-800')
                    "
                  >
                    {{ transaction.reconciliationStatus }}
                  </span>
                </td>
              </tr>
            </ng-template>
            <ng-template pTemplate="emptymessage">
              <tr>
                <td colspan="6" class="text-center py-8 text-gray-500">
                  {{ 'ACCOUNTING.CLEARING_ACCOUNTS.NO_PENDING_TRANSACTIONS' | translate }}
                </td>
              </tr>
            </ng-template>
          </p-table>
        </div>
      </p-dialog>

      <!-- Create Clearing Account Dialog -->
      <p-dialog
        [(visible)]="showCreateDialog"
        [header]="'ACCOUNTING.CLEARING_ACCOUNTS.CREATE_CLEARING' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '600px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div class="space-y-4">
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.SELECT_PERMANENT_ACCOUNT' | translate }} *</label>
            <p-select
              [options]="permanentAccountOptions"
              [(ngModel)]="selectedPermanentAccountId"
              [placeholder]="'ACCOUNTING.CLEARING_ACCOUNTS.SELECT_ACCOUNT' | translate"
              [filter]="true"
              class="w-full"
              optionLabel="label"
              optionValue="value"
            ></p-select>
          </div>
          <p class="text-sm text-gray-600">
            {{ 'ACCOUNTING.CLEARING_ACCOUNTS.CREATE_DESCRIPTION' | translate }}
          </p>
        </div>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="showCreateDialog = false"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'ACCOUNTING.CLEARING_ACCOUNTS.CREATE' | translate"
            icon="pi pi-check"
            (click)="createClearingAccount()"
            [disabled]="!selectedPermanentAccountId"
            [loading]="creating"
          ></p-button>
        </ng-template>
      </p-dialog>
    </div>
  `,
})
export class ClearingAccountsManagementComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['accounting-clearing-accounts'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  clearingAccounts: any[] | null = null;
  permanentAccountOptions: Array<{ label: string; value: string }> = [];
  pendingTransactions: any[] | null = null;
  selectedAccount: any = null;
  selectedPermanentAccountId: string = '';

  loadingTransactions = false;
  creating = false;

  showAccountDialog = false;
  showTransactionsDialog = false;
  showCreateDialog = false;

  totalPendingTransactions = 0;
  totalMatched = 0;
  totalReconciled = 0;

  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    await this.loadPermanentAccounts();
    this.initializeTableConfig();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-sitemap',
        title: 'ACCOUNTING.CLEARING_ACCOUNTS.TITLE',
        subtitle: '',
        addButton: {
          label: 'ACCOUNTING.CLEARING_ACCOUNTS.CREATE_CLEARING',
          handler: () => this.openCreateDialog(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'code',
          header: 'ACCOUNTING.CLEARING_ACCOUNTS.CODE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'name',
          header: 'ACCOUNTING.CLEARING_ACCOUNTS.NAME',
          type: 'text',
          sortable: true,
        },
        {
          field: 'linkedPermanentAccount',
          header: 'ACCOUNTING.CLEARING_ACCOUNTS.PERMANENT_ACCOUNT',
          type: 'custom',
          sortable: false,
          template: (row: any) => {
            if (row.linkedPermanentAccount) {
              return `<div class="text-sm">
                <div class="font-mono">${row.linkedPermanentAccount.code}</div>
                <div class="text-gray-600">${row.linkedPermanentAccount.name}</div>
              </div>`;
            }
            return '<span class="text-gray-400">-</span>';
          },
        },
        {
          field: 'summary',
          header: 'ACCOUNTING.CLEARING_ACCOUNTS.PENDING_DEBIT',
          type: 'custom',
          sortable: false,
          template: (row: any) => (row.summary?.pendingDebitTotal || 0).toFixed(2),
        },
        {
          field: 'summary',
          header: 'ACCOUNTING.CLEARING_ACCOUNTS.PENDING_CREDIT',
          type: 'custom',
          sortable: false,
          template: (row: any) => (row.summary?.pendingCreditTotal || 0).toFixed(2),
        },
        {
          field: 'summary',
          header: 'ACCOUNTING.CLEARING_ACCOUNTS.NET_BALANCE',
          type: 'custom',
          sortable: false,
          template: (row: any) => {
            const balance = row.summary?.netBalance || 0;
            const colorClass = balance < 0 ? 'text-red-600' : '';
            return `<span class="font-mono ${colorClass}">${balance.toFixed(2)}</span>`;
          },
        },
      ],
      filters: [],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'ACCOUNTING.CLEARING_ACCOUNTS.VIEW',
          handler: (row: any) => this.viewAccount(row),
        },
        {
          type: 'custom',
          icon: 'pi pi-list',
          severity: 'info',
          tooltip: 'ACCOUNTING.CLEARING_ACCOUNTS.VIEW_TRANSACTIONS',
          handler: (row: any) => this.viewTransactions(row),
        },
        {
          type: 'custom',
          icon: 'pi pi-sitemap',
          severity: 'info',
          tooltip: 'ACCOUNTING.CLEARING_ACCOUNTS.RECONCILE',
          handler: (row: any) => this.goToReconciliation(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const accounts: any = await this.trpc.client.accounting.clearingAccounts.findAll.query({
            businessId: undefined,
          });
          
          // Load summary for each account
          const accountsWithSummary = await Promise.all(
            (Array.isArray(accounts) ? accounts : (accounts?.items || accounts || [])).map(async (account: any) => {
              try {
                const summary = await this.trpc.client.accounting.clearingAccounts.getBalanceSummary.query({
                  clearingAccountId: account.id,
                });
                return { ...account, summary };
              } catch (error) {
                return { ...account, summary: null };
              }
            })
          );

          this.clearingAccounts = accountsWithSummary;
          this.calculateTotals();
          this.cdr.detectChanges();
          
          return {
            items: this.clearingAccounts,
            total: Array.isArray(accounts) ? accounts.length : (accounts?.total || this.clearingAccounts.length),
          };
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ERROR'),
            detail: error.message,
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'ACCOUNTING.CLEARING_ACCOUNTS.NO_ACCOUNTS',
    };
    this.cdr.detectChanges();
  }


  async loadPermanentAccounts() {
    try {
      const accounts = await this.trpc.client.accounting.findAllAccounts.query();
      this.permanentAccountOptions = (accounts as any[])
        .filter((acc) => !acc.isClearingAccount)
        .map((acc) => ({
          label: `${acc.code} - ${acc.name}`,
          value: acc.id,
        }));
    } catch (error: any) {
      console.error('Failed to load permanent accounts:', error);
    }
  }

  calculateTotals() {
    if (!this.clearingAccounts) {
      this.totalPendingTransactions = 0;
      this.totalMatched = 0;
      this.totalReconciled = 0;
      return;
    }
    this.totalPendingTransactions = this.clearingAccounts.reduce(
      (sum, acc) => sum + (acc.summary?.pendingCount || 0),
      0
    );
    // TODO: Calculate matched and reconciled from reconciliation groups
  }

  async viewAccount(account: any) {
    this.selectedAccount = account;
    this.showAccountDialog = true;
  }

  async viewTransactions(account: any) {
    this.selectedAccount = account;
    this.loadingTransactions = true;
    this.showTransactionsDialog = true;

    try {
      this.pendingTransactions = await this.trpc.client.accounting.clearingAccounts.getPendingTransactions.query({
        clearingAccountId: account.id,
      });
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loadingTransactions = false;
      this.cdr.detectChanges();
    }
  }

  goToReconciliation(account: any) {
    window.location.href = `/reconciliation?clearingAccount=${account.id}`;
  }

  openCreateDialog() {
    this.selectedPermanentAccountId = '';
    this.showCreateDialog = true;
  }

  async createClearingAccount() {
    if (!this.selectedPermanentAccountId) {
      return;
    }

    this.creating = true;
    try {
      await this.trpc.client.accounting.createClearingAccount.mutate({
        parentId: this.selectedPermanentAccountId,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('ACCOUNTING.CLEARING_ACCOUNTS.CREATED'),
      });

      this.showCreateDialog = false;
      this.baseTable?.reload();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.creating = false;
    }
  }
}

