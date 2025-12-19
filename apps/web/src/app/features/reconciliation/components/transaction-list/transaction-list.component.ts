import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-transaction-list',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, CardModule, TranslateModule],
  template: `
    <p-card [header]="title" styleClass="h-full">
      <p-table [value]="transactions" [scrollable]="true" scrollHeight="400px" selectionMode="multiple" [(selection)]="selectedTransactions">
        <ng-template pTemplate="header">
          <tr>
            <th style="width: 3rem"><p-tableHeaderCheckbox></p-tableHeaderCheckbox></th>
            <th>{{ 'RECONCILIATION.TRANSACTIONS.TABLE.DATE' | translate }}</th>
            <th>{{ 'RECONCILIATION.TRANSACTIONS.TABLE.DESC' | translate }}</th>
            <th>{{ 'RECONCILIATION.TRANSACTIONS.TABLE.AMOUNT' | translate }}</th>
            <th>{{ 'RECONCILIATION.TRANSACTIONS.TABLE.ACTION' | translate }}</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-tx>
          <tr>
            <td><p-tableCheckbox [value]="tx"></p-tableCheckbox></td>
            <td>{{ tx.transactionDate | date:'shortDate' }}</td>
            <td>{{ tx.description }}</td>
            <td>{{ tx.amount | currency }}</td>
            <td>
                @if (side === 'debit') {
                    <p-button icon="pi pi-arrow-right" (click)="addToBasket.emit(tx)" styleClass="p-button-sm p-button-rounded p-button-text"></p-button>
                }
                @if (side === 'credit') {
                    <p-button icon="pi pi-arrow-left" (click)="addToBasket.emit(tx)" styleClass="p-button-sm p-button-rounded p-button-text"></p-button>
                }
            </td>
          </tr>
        </ng-template>
      </p-table>
      <div class="p-2">
          <p-button [label]="'RECONCILIATION.TRANSACTIONS.ADD_SELECTED' | translate" (click)="addSelected()" [disabled]="!selectedTransactions.length" styleClass="w-full"></p-button>
      </div>
    </p-card>
  `
})
export class TransactionListComponent {
  @Input() title = 'Transactions';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  @Input() transactions: any[] = [];
  @Input() side: 'debit' | 'credit' = 'debit';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  @Output() addToBasket = new EventEmitter<any>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  @Output() addMultipleToBasket = new EventEmitter<any[]>();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  selectedTransactions: any[] = [];

  addSelected() {
      this.addMultipleToBasket.emit(this.selectedTransactions);
      this.selectedTransactions = [];
  }
}
