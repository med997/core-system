import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TreeTableModule } from 'primeng/treetable';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TreeNode } from 'primeng/api';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { OrganizationService } from '../../../../core/organization/organization.service';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TranslateService } from '@ngx-translate/core';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-chart-of-accounts',
  standalone: true,
  imports: [
    CommonModule,
    TreeTableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    SelectModule,
    FormsModule,
    TranslateModule,
    ToastModule,
    ConfirmDialogModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-4">
      <div class="flex justify-between items-center mb-4">
        <div class="flex items-center gap-2">
          <h2 class="text-xl font-bold">{{ 'ACCOUNTING.COA.TITLE' | translate }}</h2>
          <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
        </div>
        <p-button [label]="'ACCOUNTING.COA.ADD_ACCOUNT' | translate" icon="pi pi-plus" (click)="addAccount()"></p-button>
      </div>

      <p-toast></p-toast>
      <p-confirmDialog></p-confirmDialog>
      <p-treeTable [value]="accounts || []" [scrollable]="true" scrollHeight="600px" [loading]="loading">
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
              <p-button
                icon="pi pi-pencil"
                styleClass="p-button-rounded p-button-text p-button-sm"
                (click)="editAccount(rowData)"
              ></p-button>
              <p-button
                icon="pi pi-plus"
                styleClass="p-button-rounded p-button-text p-button-sm"
                (click)="addChild(rowData)"
              ></p-button>
              <p-button
                icon="pi pi-trash"
                styleClass="p-button-rounded p-button-text p-button-sm p-button-danger"
                (click)="deleteAccount(rowData)"
              ></p-button>
            </td>
          </tr>
        </ng-template>
      </p-treeTable>
    </div>

    <p-dialog
      [(visible)]="accountDialog"
      [header]="(selectedAccount ? ('ACCOUNTING.COA.EDIT_ACCOUNT' | translate) : ('ACCOUNTING.COA.ADD_ACCOUNT' | translate))"
      [modal]="true"
      [style]="{ width: '90vw', maxWidth: '600px', maxHeight: '90vh' }"
      [contentStyle]="{ overflow: 'auto' }"
      (onHide)="resetForm()"
    >
      <form class="p-fluid" (ngSubmit)="saveAccount()">
        <div class="field mb-4">
          <label for="code">{{ 'ACCOUNTING.COA.FORM.CODE' | translate }} *</label>
          <input id="code" type="text" pInputText [(ngModel)]="accountForm.code" name="code" required />
        </div>

        <div class="field mb-4">
          <label for="name">{{ 'ACCOUNTING.COA.FORM.NAME' | translate }} *</label>
          <input id="name" type="text" pInputText [(ngModel)]="accountForm.name" name="name" required />
        </div>

        <div class="field mb-4">
          <label for="type">{{ 'ACCOUNTING.COA.FORM.TYPE' | translate }}</label>
          <p-select
            id="type"
            [options]="accountTypes"
            [(ngModel)]="accountForm.type"
            name="type"
            [optionLabel]="'label'"
            [optionValue]="'value'"
            [placeholder]="'ACCOUNTING.COA.FORM.SELECT_TYPE' | translate"
          ></p-select>
        </div>

        <div class="field mb-4" *ngIf="!selectedAccount">
          <label for="parentId">{{ 'ACCOUNTING.COA.FORM.PARENT' | translate }}</label>
          <p-select
            id="parentId"
            [options]="parentAccounts"
            [(ngModel)]="accountForm.parentId"
            name="parentId"
            [optionLabel]="'name'"
            [optionValue]="'id'"
            [placeholder]="'ACCOUNTING.COA.FORM.SELECT_PARENT' | translate"
            [showClear]="true"
          ></p-select>
        </div>

        <div class="flex justify-end gap-2 mt-4">
          <p-button
            type="button"
            [label]="'CANCEL' | translate"
            icon="pi pi-times"
            styleClass="p-button-text"
            (click)="accountDialog = false"
          ></p-button>
          <p-button
            type="submit"
            [label]="'SAVE' | translate"
            icon="pi pi-check"
            [disabled]="!accountForm.code || !accountForm.name"
          ></p-button>
        </div>
      </form>
    </p-dialog>
  `,
})
export class ChartOfAccountsComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['accounting-chart-of-accounts'];
  accounts: TreeNode[] | null = null;
  loading = false;
  businessId: string | null = null;
  accountDialog = false;
  selectedAccount: any = null;
  accountForm: any = {
    code: '',
    name: '',
    type: '',
    nature: '',
    parentId: null,
  };

  accountTypes = [
    { label: 'Asset', value: 'asset' },
    { label: 'Liability', value: 'liability' },
    { label: 'Equity', value: 'equity' },
    { label: 'Revenue', value: 'revenue' },
    { label: 'Expense', value: 'expense' },
  ];

  parentAccounts: any[] = [];

  private trpc = inject(TrpcService);
  private organizationService = inject(OrganizationService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  async ngOnInit() {
    this.organizationService.getMyBusiness().subscribe({
      next: async (business) => {
        if (business) {
          this.businessId = business.id;
          await this.loadAccounts();
          await this.loadParentAccounts();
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
    if (!this.businessId) return;

    this.loading = true;
    try {
      const data = await this.trpc.client.accounting.getAccountTree.query({
        businessId: this.businessId,
      });
      this.accounts = this.transformToTreeNodes(data as any[]);
      this.cdr.detectChanges();
    } catch (error: any) {
      console.error('Failed to load accounts:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message || 'Failed to load accounts',
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async loadParentAccounts() {
    if (!this.businessId) return;

    try {
      const data = await this.trpc.client.accounting.findAllAccounts.query({
        businessId: this.businessId,
      });
      this.parentAccounts = data.map((acc: any) => ({
        id: acc.id,
        name: `${acc.code} - ${acc.name}`,
      }));
    } catch (error: any) {
      console.error('Failed to load parent accounts:', error);
    }
  }

  transformToTreeNodes(data: any[]): TreeNode[] {
    return data.map((account) => ({
      data: account,
      children: account.children ? this.transformToTreeNodes(account.children) : [],
      expanded: true,
    }));
  }

  addAccount() {
    this.selectedAccount = null;
    this.resetForm();
    this.accountDialog = true;
  }

  addChild(parent: any) {
    this.selectedAccount = null;
    this.resetForm();
    this.accountForm.parentId = parent.id;
    this.accountForm.type = parent.type;
    this.accountDialog = true;
  }

  editAccount(account: any) {
    this.selectedAccount = account;
    this.accountForm = {
      code: account.code,
      name: account.name,
      type: account.type,
      nature: account.nature,
      parentId: account.parentId,
    };
    this.accountDialog = true;
  }

  async saveAccount() {
    if (!this.businessId) return;

    try {
      // Determine nature based on type
      let nature = 'debit'; // default
      if (this.accountForm.type === 'asset' || this.accountForm.type === 'expense') {
        nature = 'debit';
      } else if (this.accountForm.type === 'liability' || this.accountForm.type === 'equity' || this.accountForm.type === 'revenue') {
        nature = 'credit';
      }

      const accountData: any = {
        code: this.accountForm.code,
        name: this.accountForm.name,
        type: this.accountForm.type || undefined,
        nature: nature,
        businessId: this.businessId,
      };

      // Only include parentId if it's not null
      if (this.accountForm.parentId) {
        accountData.parentId = this.accountForm.parentId;
      }

      if (this.selectedAccount) {
        // Update
        await this.trpc.client.accounting.updateAccount.mutate({
          id: this.selectedAccount.id,
          data: accountData,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('SUCCESS'),
          detail: this.translate.instant('ACCOUNTING.COA.MESSAGES.UPDATED'),
        });
      } else {
        // Create
        await this.trpc.client.accounting.createAccount.mutate(accountData);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('SUCCESS'),
          detail: this.translate.instant('ACCOUNTING.COA.MESSAGES.CREATED'),
        });
      }

      this.accountDialog = false;
      await this.loadAccounts();
      await this.loadParentAccounts();
    } catch (error: any) {
      console.error('Failed to save account:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message || 'Failed to save account',
      });
    }
  }

  deleteAccount(account: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('ACCOUNTING.COA.MESSAGES.DELETE_CONFIRM', { name: account.name }),
      header: this.translate.instant('CONFIRM'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.accounting.deleteAccount.mutate({ id: account.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('SUCCESS'),
            detail: this.translate.instant('ACCOUNTING.COA.MESSAGES.DELETED'),
          });
          await this.loadAccounts();
          await this.loadParentAccounts();
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ERROR'),
            detail: error.message || 'Failed to delete account',
          });
        }
      },
    });
  }

  resetForm() {
    this.accountForm = {
      code: '',
      name: '',
      type: '',
      nature: '',
      parentId: null,
    };
    this.selectedAccount = null;
  }
}
