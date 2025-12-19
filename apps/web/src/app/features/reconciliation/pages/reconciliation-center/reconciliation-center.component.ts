import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TransactionListComponent } from '../../components/transaction-list/transaction-list.component';
import { ReconciliationBasketComponent } from '../../components/reconciliation-basket/reconciliation-basket.component';
import { HttpClient } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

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
  private http = inject(HttpClient);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);

  debitTransactions: Transaction[] = [];
  creditTransactions: Transaction[] = [];
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  basketItems: any[] = [];
  basketStats: BasketStats = { totalDebit: 0, totalCredit: 0, difference: 0 };

  ngOnInit() {
    this.loadTransactions();
    this.loadBasket();
  }

  loadTransactions() {
      // Mock loading logic or real API
      this.http.get<Transaction[]>('/api/reconciliation/transactions/pending').subscribe({
          next: (data) => {
             this.debitTransactions = data.filter(t => Number(t.amount) > 0);
             this.creditTransactions = data.filter(t => Number(t.amount) < 0);
          },
          error: () => {
             this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load transactions' });
          }
      });
  }

  loadBasket() {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      this.http.get<any>('/api/reconciliation/basket').subscribe(data => {
          this.basketItems = data.items;
          this.basketStats = {
              totalDebit: data.totalDebit,
              totalCredit: data.totalCredit,
              difference: data.difference
          };
      });
  }

  addToBasket(transaction: Transaction, side: 'debit' | 'credit') {
      this.http.post('/api/reconciliation/basket', { transactionId: transaction.id, side }).subscribe(() => {
          this.loadBasket();
          this.messageService.add({ severity: 'success', summary: this.translate.instant('RECONCILIATION.CENTER.MESSAGES.ADDED_TITLE'), detail: this.translate.instant('RECONCILIATION.CENTER.MESSAGES.ADDED_MSG') });
      });
  }

  addMultipleToBasket(transactions: Transaction[], side: 'debit' | 'credit') {
      // API should support bulk or we loop
      transactions.forEach(t => this.addToBasket(t, side));
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
  removeItem(_item: any) { // item might be different structure in basket
      this.http.delete('/api/reconciliation/basket').subscribe(() => this.loadBasket());
  }

  clearBasket() {
      this.http.delete('/api/reconciliation/basket').subscribe(() => {
          this.loadBasket();
          this.messageService.add({ severity: 'info', summary: this.translate.instant('RECONCILIATION.CENTER.MESSAGES.CLEARED_TITLE'), detail: this.translate.instant('RECONCILIATION.CENTER.MESSAGES.CLEARED_MSG') });
      });
  }

  executeReconciliation() {
      this.http.post('/api/reconciliation/execute', {}).subscribe({
          next: () => {
              this.messageService.add({ severity: 'success', summary: this.translate.instant('RECONCILIATION.CENTER.MESSAGES.SUCCESS_TITLE'), detail: this.translate.instant('RECONCILIATION.CENTER.MESSAGES.MATCHED_MSG') });
              this.loadBasket();
              this.loadTransactions();
          },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          error: (err: any) => {
              this.messageService.add({ severity: 'error', summary: this.translate.instant('RECONCILIATION.CENTER.MESSAGES.ERROR'), detail: err.error?.message || 'Error occurred' });
          }
      });
  }
}
