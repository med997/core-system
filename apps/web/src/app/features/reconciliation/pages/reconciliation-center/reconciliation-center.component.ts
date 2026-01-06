import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TransactionListComponent } from '../../components/transaction-list/transaction-list.component';
import { ReconciliationBasketComponent } from '../../components/reconciliation-basket/reconciliation-basket.component';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';

export interface Transaction {
  id: string;
  transactionDate: Date | string;
  description: string;
  amount: number;
}

export interface BasketStats {
    totalDebit: number;
    totalCredit: number;
    difference: number;
}

@Component({
  selector: 'app-reconciliation-center',
  standalone: true,
  imports: [CommonModule, TransactionListComponent, ReconciliationBasketComponent, ToastModule, TranslateModule],
  providers: [MessageService],
  template: `
    <div class="h-screen flex flex-col p-4 bg-gray-50">
      <p-toast></p-toast>
      <header class="mb-4">
          <h1 class="text-2xl font-bold text-gray-800">{{ 'RECONCILIATION.CENTER.TITLE' | translate }}</h1>
      </header>

      <div class="flex-1 grid grid-cols-12 gap-4 h-full overflow-hidden">
        <!-- Left: Incoming (Debit Side usually, or Bank) -->
        <div class="col-span-4 h-full overflow-hidden">
            <app-transaction-list 
                [title]="'RECONCILIATION.CENTER.INCOMING_TITLE' | translate" 
                [transactions]="debitTransactions" 
                side="debit"
                (addToBasket)="addToBasket($event, 'debit')"
                (addMultipleToBasket)="addMultipleToBasket($event, 'debit')">
            </app-transaction-list>
        </div>

        <!-- Center: Basket -->
        <div class="col-span-4 h-full overflow-hidden">
            <app-reconciliation-basket
                [items]="basketItems"
                [totalDebit]="basketStats.totalDebit"
                [totalCredit]="basketStats.totalCredit"
                [difference]="basketStats.difference"
                (removeItem)="removeItem($event)"
                (clearBasket)="clearBasket()"
                (reconcile)="executeReconciliation()">
            </app-reconciliation-basket>
        </div>

        <!-- Right: Outgoing (Credit Side usually, or System) -->
        <div class="col-span-4 h-full overflow-hidden">
            <app-transaction-list 
                [title]="'RECONCILIATION.CENTER.OUTGOING_TITLE' | translate" 
                [transactions]="creditTransactions" 
                side="credit"
                (addToBasket)="addToBasket($event, 'credit')"
                (addMultipleToBasket)="addMultipleToBasket($event, 'credit')">
            </app-transaction-list>
        </div>
      </div>
    </div>
  `
})
export class ReconciliationCenterComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);

  debitTransactions: Transaction[] = [];
  creditTransactions: Transaction[] = [];
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  basketItems: any[] = [];
  basketStats: BasketStats = { totalDebit: 0, totalCredit: 0, difference: 0 };
  
  // Temporary userId - in production, get from auth service
  private userId = 'current-user-id'; // TODO: Get from auth service

  ngOnInit() {
    this.loadTransactions();
    this.loadBasket();
  }

  async loadTransactions() {
      try {
          const data = await this.trpc.client.reconciliation.getPendingTransactions.query();
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const transactions = data as any[];
          this.debitTransactions = transactions.filter(t => Number(t.amount) > 0);
          this.creditTransactions = transactions.filter(t => Number(t.amount) < 0);
      } catch (error: any) {
          this.messageService.add({ 
              severity: 'error', 
              summary: this.translate.instant('ERROR'), 
              detail: error.message || 'Failed to load transactions' 
          });
      }
  }

  async loadBasket() {
      try {
          const data = await this.trpc.client.reconciliation.getBasket.query({ userId: this.userId });
          this.basketItems = data.items || [];
          this.basketStats = {
              totalDebit: data.totalDebit || 0,
              totalCredit: data.totalCredit || 0,
              difference: data.difference || 0
          };
      } catch (error: any) {
          // If basket is empty or doesn't exist, initialize empty
          this.basketItems = [];
          this.basketStats = { totalDebit: 0, totalCredit: 0, difference: 0 };
      }
  }

  async addToBasket(transaction: Transaction, side: 'debit' | 'credit') {
      try {
          await this.trpc.client.reconciliation.addToBasket.mutate({
              userId: this.userId,
              transactionId: transaction.id,
              side
          });
          await this.loadBasket();
          this.messageService.add({ 
              severity: 'success', 
              summary: this.translate.instant('RECONCILIATION.CENTER.MESSAGES.ADDED_TITLE'), 
              detail: this.translate.instant('RECONCILIATION.CENTER.MESSAGES.ADDED_MSG') 
          });
      } catch (error: any) {
          this.messageService.add({ 
              severity: 'error', 
              summary: this.translate.instant('ERROR'), 
              detail: error.message || 'Failed to add to basket' 
          });
      }
  }

  async addMultipleToBasket(transactions: Transaction[], side: 'debit' | 'credit') {
      // Add transactions sequentially
      for (const t of transactions) {
          await this.addToBasket(t, side);
      }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async removeItem(item: any) {
      try {
          await this.trpc.client.reconciliation.removeFromBasket.mutate({
              userId: this.userId,
              transactionId: item.transaction?.id || item.transactionId
          });
          await this.loadBasket();
      } catch (error: any) {
          this.messageService.add({ 
              severity: 'error', 
              summary: this.translate.instant('ERROR'), 
              detail: error.message || 'Failed to remove item' 
          });
      }
  }

  async clearBasket() {
      try {
          await this.trpc.client.reconciliation.clearBasket.mutate({ userId: this.userId });
          await this.loadBasket();
          this.messageService.add({ 
              severity: 'info', 
              summary: this.translate.instant('RECONCILIATION.CENTER.MESSAGES.CLEARED_TITLE'), 
              detail: this.translate.instant('RECONCILIATION.CENTER.MESSAGES.CLEARED_MSG') 
          });
      } catch (error: any) {
          this.messageService.add({ 
              severity: 'error', 
              summary: this.translate.instant('ERROR'), 
              detail: error.message || 'Failed to clear basket' 
          });
      }
  }

  async executeReconciliation() {
      try {
          await this.trpc.client.reconciliation.executeMatch.mutate({
              userId: this.userId,
              notes: 'Reconciled from center'
          });
          this.messageService.add({ 
              severity: 'success', 
              summary: this.translate.instant('RECONCILIATION.CENTER.MESSAGES.SUCCESS_TITLE'), 
              detail: this.translate.instant('RECONCILIATION.CENTER.MESSAGES.MATCHED_MSG') 
          });
          await this.loadBasket();
          await this.loadTransactions();
      } catch (error: any) {
          this.messageService.add({ 
              severity: 'error', 
              summary: this.translate.instant('RECONCILIATION.CENTER.MESSAGES.ERROR'), 
              detail: error.message || 'Error occurred' 
          });
      }
  }
}
