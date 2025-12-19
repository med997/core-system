import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { HttpClient } from '@angular/common/http';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-journal-entry-form',
  standalone: true,
  imports: [CommonModule, FormsModule, TableModule, ButtonModule, InputTextModule, ToastModule, TranslateModule],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-4">
      <p-toast></p-toast>
      <h2 class="text-xl font-bold mb-4">{{ 'ACCOUNTING.JOURNAL.TITLE' | translate }}</h2>
      
      <div class="grid grid-cols-3 gap-4 mb-4">
        <div class="flex flex-col">
           <label>{{ 'ACCOUNTING.JOURNAL.DATE' | translate }}</label>
           <input type="date" [(ngModel)]="entryDate" class="p-inputtext p-component w-full bg-surface-50 dark:bg-surface-900/20 text-surface-900 border-surface-200" />
        </div>
        <div class="flex flex-col">
           <label>{{ 'ACCOUNTING.JOURNAL.DESCRIPTION' | translate }}</label>
           <input pInputText [(ngModel)]="description" class="w-full bg-surface-50 dark:bg-surface-900/20 text-surface-900 border-surface-200" />
        </div>
        <div class="flex flex-col">
            <label>{{ 'ACCOUNTING.JOURNAL.REFERENCE' | translate }}</label>
            <input pInputText [(ngModel)]="reference" class="w-full bg-surface-50 dark:bg-surface-900/20 text-surface-900 border-surface-200" />
        </div>
      </div>

      <p-table [value]="lines" styleClass="p-datatable-sm">
        <ng-template pTemplate="header">
          <tr class="bg-surface-50 dark:bg-surface-900/20 text-surface-900">
            <th>{{ 'ACCOUNTING.JOURNAL.TABLE.ACCOUNT' | translate }}</th>
            <th>{{ 'ACCOUNTING.JOURNAL.TABLE.DEBIT' | translate }}</th>
            <th>{{ 'ACCOUNTING.JOURNAL.TABLE.CREDIT' | translate }}</th>
            <th>{{ 'ACCOUNTING.JOURNAL.TABLE.DESCRIPTION' | translate }}</th>
            <th>{{ 'ACCOUNTING.JOURNAL.TABLE.ACTIONS' | translate }}</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-line let-i="rowIndex">
          <tr class="hover:bg-surface-50 dark:hover:bg-surface-900/10 text-surface-900">
            <td>
                <!-- Account Selector Mockup -->
                <input pInputText [(ngModel)]="line.accountId" [placeholder]="'ACCOUNTING.JOURNAL.TABLE.ACCOUNT_PLACEHOLDER' | translate" class="w-full bg-surface-50 dark:bg-surface-900/20 text-surface-900 border-surface-200" />
            </td>
            <td><input pInputText type="number" [(ngModel)]="line.debit" (change)="calculateTotals()" /></td>
            <td><input pInputText type="number" [(ngModel)]="line.credit" (change)="calculateTotals()" /></td>
            <td><input pInputText [(ngModel)]="line.description" /></td>
            <td>
                <p-button icon="pi pi-trash" styleClass="p-button-danger p-button-text" (click)="removeLine(i)"></p-button>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="footer">
            <tr>
                <td class="text-end font-bold">{{ 'ACCOUNTING.JOURNAL.TABLE.TOTALS' | translate }}</td>
                <td class="font-bold">{{ totalDebit | currency }}</td>
                <td class="font-bold">{{ totalCredit | currency }}</td>
                <td></td>
                <td></td>
            </tr>
             <tr>
                <td colspan="5" class="text-center">
                    <p-button [label]="'ACCOUNTING.JOURNAL.ADD_LINE' | translate" icon="pi pi-plus" (click)="addLine()" styleClass="p-button-secondary"></p-button>
                </td>
            </tr>
        </ng-template>
      </p-table>
      
      <div class="mt-4 flex justify-end gap-2">
         <p-button [label]="'ACCOUNTING.JOURNAL.SAVE_DRAFT' | translate" styleClass="p-button-outlined" (click)="save('draft')"></p-button>
         <p-button [label]="'ACCOUNTING.JOURNAL.POST' | translate" [disabled]="!isBalanced" (click)="save('posted')"></p-button>
      </div>
      <div *ngIf="!isBalanced" class="text-red-500 text-end mt-2">{{ 'ACCOUNTING.JOURNAL.NOT_BALANCED' | translate }} {{ totalDebit - totalCredit | currency }}</div>
    </div>
  `
})
export class JournalEntryFormComponent {
  entryDate = new Date();
  description = '';
  reference = '';
  
  lines: any[] = [
      { accountId: '', debit: 0, credit: 0, description: '' },
      { accountId: '', debit: 0, credit: 0, description: '' }
  ];

  totalDebit = 0;
  totalCredit = 0;

  constructor(private http: HttpClient, private messageService: MessageService, private translate: TranslateService) {}

  get isBalanced() {
      return Math.abs(this.totalDebit - this.totalCredit) < 0.01 && this.totalDebit > 0;
  }

  addLine() {
      this.lines.push({ accountId: '', debit: 0, credit: 0, description: '' });
  }

  removeLine(index: number) {
      this.lines.splice(index, 1);
      this.calculateTotals();
  }

  calculateTotals() {
      this.totalDebit = this.lines.reduce((sum, line) => sum + Number(line.debit || 0), 0);
      this.totalCredit = this.lines.reduce((sum, line) => sum + Number(line.credit || 0), 0);
  }

  save(status: string) {
      const payload = {
          entryDate: this.entryDate,
          description: this.description,
          referenceNumber: this.reference,
          status, // Technically creating 'draft' then posting, but for UI simplicity
          lines: {
              create: this.lines.map(l => ({
                  accountId: l.accountId,
                  debit: l.debit,
                  credit: l.credit,
                  description: l.description
              }))
          },
          totalDebit: this.totalDebit,
          totalCredit: this.totalCredit,
          type: 'Manual',
          createdBy: 'system-user-uuid' // Should be from Auth Service
      };
      
      this.http.post('/api/accounting/journals', payload).subscribe({
          next: () => this.messageService.add({severity:'success', summary: this.translate.instant('ACCOUNTING.JOURNAL.SAVED')}),
          error: (err) => this.messageService.add({severity:'error', summary: this.translate.instant('ACCOUNTING.JOURNAL.ERROR') + err.message})
      });
  }
}
