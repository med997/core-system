import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-reconciliation-basket',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, TranslateModule],
  template: `
    <div class="bg-gray-50 border rounded p-4 h-full flex flex-col">
      <h3 class="text-lg font-bold mb-2 text-center">{{ 'RECONCILIATION.BASKET.TITLE' | translate }}</h3>
      
      <div class="flex-1 overflow-auto">
          <table class="w-full text-sm">
              <thead>
                  <tr class="border-b">
                      <th class="text-left p-2">{{ 'RECONCILIATION.BASKET.TABLE.SIDE' | translate }}</th>
                      <th class="text-left p-2">{{ 'RECONCILIATION.BASKET.TABLE.DESC' | translate }}</th>
                      <th class="text-right p-2">{{ 'RECONCILIATION.BASKET.TABLE.AMOUNT' | translate }}</th>
                      <th></th>
                  </tr>
              </thead>
              <tbody>
                  <tr *ngFor="let item of items" class="border-b hover:bg-white">
                      <td class="p-2">
                          <span [class]="item.side === 'debit' ? 'text-green-600' : 'text-blue-600'">
                              {{ 'RECONCILIATION.BASKET.SIDES.' + (item.side | uppercase) | translate }}
                          </span>
                      </td>
                      <td class="p-2 truncate max-w-[150px]">{{ item.transaction?.description }}</td>
                      <td class="p-2 text-end">{{ item.amount | currency }}</td>
                      <td class="p-2 text-end">
                          <button class="text-red-500 hover:text-red-700" (click)="removeItem.emit(item)">
                              <i class="pi pi-times"></i>
                          </button>
                      </td>
                  </tr>
              </tbody>
          </table>
      </div>

      <div class="mt-4 border-t pt-4">
          <div class="flex justify-between mb-1">
              <span>{{ 'RECONCILIATION.BASKET.TOTAL_DEBIT' | translate }}</span>
              <span class="font-bold text-green-600">{{ totalDebit | currency }}</span>
          </div>
          <div class="flex justify-between mb-1">
              <span>{{ 'RECONCILIATION.BASKET.TOTAL_CREDIT' | translate }}</span>
              <span class="font-bold text-blue-600">{{ totalCredit | currency }}</span>
          </div>
          <div class="flex justify-between text-lg font-bold border-t pt-2">
              <span>{{ 'RECONCILIATION.BASKET.DIFFERENCE' | translate }}</span>
              <span [class.text-red-600]="difference !== 0" [class.text-green-600]="difference === 0">
                  {{ difference | currency }}
              </span>
          </div>
          
          <div class="mt-4 grid grid-cols-2 gap-2">
              <p-button [label]="'RECONCILIATION.BASKET.CLEAR' | translate" styleClass="p-button-outlined p-button-danger w-full" (click)="clearBasket.emit()"></p-button>
              <p-button [label]="'RECONCILIATION.BASKET.RECONCILE' | translate" styleClass="p-button-success w-full" [disabled]="difference !== 0 || items.length === 0" (click)="reconcile.emit()"></p-button>
          </div>
      </div>
    </div>
  `
})
export class ReconciliationBasketComponent {
  @Input() items: any[] = [];
  @Input() totalDebit = 0;
  @Input() totalCredit = 0;
  @Input() difference = 0;

  @Output() removeItem = new EventEmitter<any>();
  @Output() clearBasket = new EventEmitter<void>();
  @Output() reconcile = new EventEmitter<void>();
}
