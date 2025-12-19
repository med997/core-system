import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { TreeTableModule } from 'primeng/treetable';
import { ButtonModule } from 'primeng/button';
import { TreeNode } from 'primeng/api';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-chart-of-accounts',
  standalone: true,
  imports: [CommonModule, TreeTableModule, ButtonModule, FormsModule, TranslateModule],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-4">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-xl font-bold">{{ 'ACCOUNTING.COA.TITLE' | translate }}</h2>
        <p-button [label]="'ACCOUNTING.COA.ADD_ACCOUNT' | translate" icon="pi pi-plus" (click)="addAccount()"></p-button>
      </div>

      <p-treeTable [value]="accounts" [scrollable]="true" scrollHeight="600px">
        <ng-template pTemplate="header">
          <tr class="bg-surface-50 dark:bg-surface-900/20 text-surface-900">
            <th>{{ 'ACCOUNTING.COA.TABLE.CODE' | translate }}</th>
            <th>{{ 'ACCOUNTING.COA.TABLE.NAME' | translate }}</th>
            <th>{{ 'ACCOUNTING.COA.TABLE.TYPE' | translate }}</th>
            <th>{{ 'ACCOUNTING.COA.TABLE.BALANCE' | translate }}</th>
            <th>{{ 'ACCOUNTING.COA.TABLE.ACTIONS' | translate }}</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-rowNode let-rowData="rowData">
          <tr [ttRow]="rowNode" class="hover:bg-surface-50 dark:hover:bg-surface-900/10 text-surface-900">
            <td>
              <p-treeTableToggler [rowNode]="rowNode"></p-treeTableToggler>
              {{ rowData.code }}
            </td>
            <td>{{ rowData.name }}</td>
            <td>{{ rowData.type }}</td>
            <td>{{ rowData.currentBalance | currency }}</td>
            <td>
              <p-button icon="pi pi-pencil" styleClass="p-button-rounded p-button-text p-button-sm"></p-button>
              <p-button icon="pi pi-plus" styleClass="p-button-rounded p-button-text p-button-sm" (click)="addChild(rowData)"></p-button>
            </td>
          </tr>
        </ng-template>
      </p-treeTable>
    </div>
  `
})
export class ChartOfAccountsComponent implements OnInit {
  accounts: TreeNode[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadAccounts();
  }

  loadAccounts() {
    this.http.get<any[]>('/api/accounting/accounts/tree').subscribe(data => {
        this.accounts = this.transformToTreeNodes(data);
    });
  }

  transformToTreeNodes(data: any[]): TreeNode[] {
      return data.map(account => ({
          data: account,
          children: account.children ? this.transformToTreeNodes(account.children) : [],
          expanded: true
      }));
  }

  addAccount() {
      // Logic to open dialog
      console.log('Add Root Account');
  }

  addChild(parent: any) {
      // Logic to open dialog with parent pre-selected
      console.log('Add Child to', parent.name);
  }
}
