import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { TabsModule } from 'primeng/tabs';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-clearing-accounts-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    CardModule,
    DialogModule,
    SelectModule,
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
          <h2 class="text-2xl font-bold">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.TITLE' | translate }}</h2>
          <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
        </div>
        <p-button
          [label]="'ACCOUNTING.CLEARING_ACCOUNTS.CREATE_CLEARING' | translate"
          icon="pi pi-plus"
          (click)="openCreateDialog()"
        ></p-button>
      </div>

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
      <p-table [value]="clearingAccounts || []" styleClass="p-datatable-sm" [loading]="loading">
        <ng-template pTemplate="header">
          <tr>
            <th style="width: 100px">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.CODE' | translate }}</th>
            <th>{{ 'ACCOUNTING.CLEARING_ACCOUNTS.NAME' | translate }}</th>
            <th>{{ 'ACCOUNTING.CLEARING_ACCOUNTS.PERMANENT_ACCOUNT' | translate }}</th>
            <th class="text-right" style="width: 150px">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.PENDING_DEBIT' | translate }}</th>
            <th class="text-right" style="width: 150px">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.PENDING_CREDIT' | translate }}</th>
            <th class="text-right" style="width: 150px">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.NET_BALANCE' | translate }}</th>
            <th style="width: 150px">{{ 'ACCOUNTING.CLEARING_ACCOUNTS.ACTIONS' | translate }}</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-account>
          <tr>
            <td class="font-mono text-sm">{{ account.code }}</td>
            <td class="font-semibold">{{ account.name }}</td>
            <td>
              <div *ngIf="account.linkedPermanentAccount" class="text-sm">
                <div class="font-mono">{{ account.linkedPermanentAccount.code }}</div>
                <div class="text-gray-600">{{ account.linkedPermanentAccount.name }}</div>
              </div>
              <span *ngIf="!account.linkedPermanentAccount" class="text-gray-400">-</span>
            </td>
            <td class="text-right font-mono">{{ (account.summary?.pendingDebitTotal || 0) | number: '1.2-2' }}</td>
            <td class="text-right font-mono">{{ (account.summary?.pendingCreditTotal || 0) | number: '1.2-2' }}</td>
            <td class="text-right font-mono" [class.text-red-600]="(account.summary?.netBalance || 0) < 0">
              {{ (account.summary?.netBalance || 0) | number: '1.2-2' }}
            </td>
            <td>
              <div class="flex gap-2">
                <p-button
                  icon="pi pi-eye"
                  styleClass="p-button-text p-button-sm"
                  (click)="viewAccount(account)"
                  [title]="'ACCOUNTING.CLEARING_ACCOUNTS.VIEW' | translate"
                ></p-button>
                <p-button
                  icon="pi pi-list"
                  styleClass="p-button-text p-button-sm"
                  (click)="viewTransactions(account)"
                  [title]="'ACCOUNTING.CLEARING_ACCOUNTS.VIEW_TRANSACTIONS' | translate"
                ></p-button>
                <p-button
                  icon="pi pi-sitemap"
                  styleClass="p-button-text p-button-sm"
                  (click)="goToReconciliation(account)"
                  [title]="'ACCOUNTING.CLEARING_ACCOUNTS.RECONCILE' | translate"
                ></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr>
            <td colspan="7" class="text-center py-8 text-gray-500">
              {{ 'ACCOUNTING.CLEARING_ACCOUNTS.NO_ACCOUNTS' | translate }}
            </td>
          </tr>
        </ng-template>
      </p-table>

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

  loading = false;
  loadingTransactions = false;
  creating = false;

  showAccountDialog = false;
  showTransactionsDialog = false;
  showCreateDialog = false;

  totalPendingTransactions = 0;
  totalMatched = 0;
  totalReconciled = 0;

  async ngOnInit() {
    await Promise.all([this.loadClearingAccounts(), this.loadPermanentAccounts()]);
  }

  async loadClearingAccounts() {
    this.loading = true;
    try {
      const accounts = await this.trpc.client.accounting.clearingAccounts.findAll.query({});
      
      // Load summary for each account
      const accountsWithSummary = await Promise.all(
        accounts.map(async (account: any) => {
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
      await this.loadClearingAccounts();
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

