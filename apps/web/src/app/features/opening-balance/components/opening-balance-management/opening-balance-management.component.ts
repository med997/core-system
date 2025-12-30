import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { OrganizationService } from '../../../../core/organization/organization.service';

@Component({
  selector: 'app-opening-balance-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    TableModule,
    TabsModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    InputNumberModule,
    DatePickerModule,
    SelectModule,
    ToastModule,
    TranslateModule,
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">{{ 'OPENING_BALANCE.TITLE' | translate }}</h2>
        <p-button
          [label]="'OPENING_BALANCE.NEW_ENTRY' | translate"
          icon="pi pi-plus"
          (click)="openEntryDialog()"
        ></p-button>
      </div>

      <!-- Filters -->
      <div class="mb-4 flex gap-2 flex-wrap">
        <p-select
          [options]="entryTypeOptions"
          [(ngModel)]="selectedEntryType"
          [placeholder]="'OPENING_BALANCE.FILTER_BY_TYPE' | translate"
          [showClear]="true"
          (selectionChange)="loadEntries()"
        ></p-select>
        <p-select
          [options]="statusOptions"
          [(ngModel)]="selectedStatus"
          [placeholder]="'OPENING_BALANCE.FILTER_BY_STATUS' | translate"
          [showClear]="true"
          (selectionChange)="loadEntries()"
        ></p-select>
        <p-datepicker
          [(ngModel)]="dateFrom"
          [showIcon]="true"
          dateFormat="yy-mm-dd"
          [placeholder]="'OPENING_BALANCE.DATE_FROM' | translate"
          (onSelect)="loadEntries()"
        ></p-datepicker>
        <p-datepicker
          [(ngModel)]="dateTo"
          [showIcon]="true"
          dateFormat="yy-mm-dd"
          [placeholder]="'OPENING_BALANCE.DATE_TO' | translate"
          (onSelect)="loadEntries()"
        ></p-datepicker>
      </div>

      <!-- Entries Table -->
      <p-table [value]="entries" styleClass="p-datatable-sm" [loading]="loading">
        <ng-template pTemplate="header">
          <tr>
            <th style="width: 120px">{{ 'OPENING_BALANCE.NUMBER' | translate }}</th>
            <th style="width: 100px">{{ 'OPENING_BALANCE.DATE' | translate }}</th>
            <th style="width: 120px">{{ 'OPENING_BALANCE.TYPE' | translate }}</th>
            <th>{{ 'OPENING_BALANCE.DESCRIPTION' | translate }}</th>
            <th class="text-right" style="width: 120px">{{ 'OPENING_BALANCE.DEBIT' | translate }}</th>
            <th class="text-right" style="width: 120px">{{ 'OPENING_BALANCE.CREDIT' | translate }}</th>
            <th style="width: 100px">{{ 'OPENING_BALANCE.STATUS' | translate }}</th>
            <th style="width: 200px">{{ 'OPENING_BALANCE.ACTIONS' | translate }}</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-entry>
          <tr>
            <td class="font-mono text-sm">{{ entry.entryNumber }}</td>
            <td>{{ entry.entryDate | date: 'shortDate' }}</td>
            <td>
              <span class="px-2 py-1 rounded text-xs font-semibold bg-blue-100 text-blue-800">
                {{ 'OPENING_BALANCE.TYPE_VALUES.' + entry.entryType.toUpperCase() | translate }}
              </span>
            </td>
            <td>{{ entry.description || '-' }}</td>
            <td class="text-right font-mono">{{ entry.totalDebit | number: '1.2-2' }}</td>
            <td class="text-right font-mono">{{ entry.totalCredit | number: '1.2-2' }}</td>
            <td>
              <span
                [class]="
                  'px-2 py-1 rounded text-xs font-semibold ' +
                  (entry.status === 'draft'
                    ? 'bg-gray-100 text-gray-800'
                    : entry.status === 'pending_approval'
                    ? 'bg-yellow-100 text-yellow-800'
                    : entry.status === 'approved'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-green-100 text-green-800')
                "
              >
                {{ 'OPENING_BALANCE.STATUS_VALUES.' + entry.status.toUpperCase() | translate }}
              </span>
            </td>
            <td>
              <div class="flex gap-2">
                <p-button
                  icon="pi pi-eye"
                  styleClass="p-button-text p-button-sm"
                  (click)="viewEntry(entry)"
                ></p-button>
                <p-button
                  *ngIf="entry.status === 'draft'"
                  icon="pi pi-pencil"
                  styleClass="p-button-text p-button-sm"
                  (click)="editEntry(entry)"
                ></p-button>
                <p-button
                  *ngIf="entry.status === 'draft' || entry.status === 'pending_approval'"
                  icon="pi pi-check"
                  styleClass="p-button-text p-button-sm"
                  (click)="approveEntry(entry)"
                  [title]="'OPENING_BALANCE.APPROVE' | translate"
                ></p-button>
                <p-button
                  *ngIf="entry.status === 'approved'"
                  icon="pi pi-send"
                  styleClass="p-button-text p-button-sm"
                  (click)="postEntry(entry)"
                  [title]="'OPENING_BALANCE.POST' | translate"
                ></p-button>
                <p-button
                  *ngIf="entry.status === 'draft'"
                  icon="pi pi-trash"
                  styleClass="p-button-text p-button-sm p-button-danger"
                  (click)="deleteEntry(entry)"
                ></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>

      <!-- Entry Dialog -->
      <p-dialog
        [(visible)]="entryDialog"
        [header]="(selectedEntry ? 'OPENING_BALANCE.EDIT_ENTRY' : 'OPENING_BALANCE.NEW_ENTRY') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '1000px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'OPENING_BALANCE.TYPE' | translate }} *</label>
              <p-select
                [options]="entryTypeOptions"
                [(ngModel)]="entryForm.entryType"
                [placeholder]="'OPENING_BALANCE.SELECT_TYPE' | translate"
                class="w-full"
                optionLabel="label"
                optionValue="value"
                [disabled]="!!selectedEntry"
                required
              ></p-select>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'OPENING_BALANCE.DATE' | translate }} *</label>
              <p-datepicker [(ngModel)]="entryForm.entryDate" [showIcon]="true" dateFormat="yy-mm-dd" class="w-full"></p-datepicker>
            </div>
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'OPENING_BALANCE.DESCRIPTION' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="entryForm.description" rows="2" class="w-full"></textarea>
          </div>

          <!-- Details Table -->
          <div>
            <div class="flex justify-between items-center mb-2">
              <label class="text-sm font-medium">{{ 'OPENING_BALANCE.DETAILS' | translate }} *</label>
              <p-button
                [label]="'OPENING_BALANCE.ADD_DETAIL' | translate"
                icon="pi pi-plus"
                (click)="addDetail()"
                styleClass="p-button-secondary p-button-sm"
              ></p-button>
            </div>
            <p-table [value]="entryForm.details" styleClass="p-datatable-sm">
              <ng-template pTemplate="header">
                <tr>
                  <th style="width: 250px">{{ 'OPENING_BALANCE.ACCOUNT' | translate }}</th>
                  <th class="text-right" style="width: 150px">{{ 'OPENING_BALANCE.DEBIT' | translate }}</th>
                  <th class="text-right" style="width: 150px">{{ 'OPENING_BALANCE.CREDIT' | translate }}</th>
                  <th>{{ 'OPENING_BALANCE.DESCRIPTION' | translate }}</th>
                  <th style="width: 80px">{{ 'OPENING_BALANCE.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-detail let-i="rowIndex">
                <tr>
                  <td>
                    <p-select
                      [options]="accounts"
                      [(ngModel)]="detail.accountId"
                      [placeholder]="'OPENING_BALANCE.SELECT_ACCOUNT' | translate"
                      class="w-full"
                      optionLabel="name"
                      optionValue="id"
                      [filter]="true"
                      calculateTotals($event)
                    ></p-select>
                  </td>
                  <td>
                    <p-inputNumber
                      [(ngModel)]="detail.debitAmount"
                      [showButtons]="true"
                      [min]="0"
                      
                      class="w-full"
                      (onInput)="calculateTotals()"
                    ></p-inputNumber>
                  </td>
                  <td>
                    <p-inputNumber
                      [(ngModel)]="detail.creditAmount"
                      [showButtons]="true"
                      [min]="0"
                      
                      class="w-full"
                      (onInput)="calculateTotals()"
                    ></p-inputNumber>
                  </td>
                  <td>
                    <input pInputText [(ngModel)]="detail.description" class="w-full" />
                  </td>
                  <td>
                    <p-button
                      icon="pi pi-trash"
                      styleClass="p-button-text p-button-sm p-button-danger"
                      (click)="removeDetail(i)"
                    ></p-button>
                  </td>
                </tr>
              </ng-template>
            </p-table>
          </div>

          <!-- Balance Summary -->
          <div class="bg-surface-50 p-4 rounded-lg">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="text-sm font-medium text-gray-600">{{ 'OPENING_BALANCE.TOTAL_DEBIT' | translate }}</label>
                <div class="font-mono font-semibold text-lg">{{ totalDebit | number: '1.2-2' }}</div>
              </div>
              <div>
                <label class="text-sm font-medium text-gray-600">{{ 'OPENING_BALANCE.TOTAL_CREDIT' | translate }}</label>
                <div class="font-mono font-semibold text-lg">{{ totalCredit | number: '1.2-2' }}</div>
              </div>
            </div>
            <div
              *ngIf="!isBalanced"
              class="mt-2 bg-red-50 border border-red-200 rounded p-2 text-red-800 font-semibold text-sm"
            >
              {{ 'OPENING_BALANCE.NOT_BALANCED' | translate }}: {{ balanceDifference | number: '1.2-2' }}
            </div>
            <div
              *ngIf="isBalanced"
              class="mt-2 bg-green-50 border border-green-200 rounded p-2 text-green-800 font-semibold text-sm"
            >
              ✓ {{ 'OPENING_BALANCE.BALANCED' | translate }}
            </div>
          </div>
        </div>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="entryDialog = false"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'COMMON.SAVE' | translate"
            icon="pi pi-check"
            (click)="saveEntry()"
            [loading]="saving"
            [disabled]="!isBalanced || !entryForm.entryType || !entryForm.entryDate || entryForm.details.length === 0"
          ></p-button>
        </ng-template>
      </p-dialog>
    </div>
  `,
})
export class OpeningBalanceManagementComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);

  // Data
  entries: any[] = [];
  accounts: any[] = [];
  selectedEntry: any = null;

  // Filters
  selectedEntryType: string = '';
  selectedStatus: string = '';
  dateFrom: Date | null = null;
  dateTo: Date | null = null;

  // Loading states
  loading = false;
  saving = false;

  // Dialogs
  entryDialog = false;

  // Options
  entryTypeOptions = [
    { label: 'Fixed Assets', value: 'fixed_assets' },
    { label: 'Inventory', value: 'inventory' },
    { label: 'Receivables', value: 'receivables' },
    { label: 'Payables', value: 'payables' },
    { label: 'Cash', value: 'cash' },
    { label: 'Comprehensive', value: 'comprehensive' },
  ];

  statusOptions = [
    { label: 'Draft', value: 'draft' },
    { label: 'Pending Approval', value: 'pending_approval' },
    { label: 'Approved', value: 'approved' },
    { label: 'Posted', value: 'posted' },
  ];

  // Forms
  entryForm = {
    entryType: '',
    entryDate: new Date(),
    description: '',
    details: [] as any[],
  };

  get totalDebit() {
    return this.entryForm.details.reduce((sum, d) => sum + (Number(d.debitAmount) || 0), 0);
  }

  get totalCredit() {
    return this.entryForm.details.reduce((sum, d) => sum + (Number(d.creditAmount) || 0), 0);
  }

  get isBalanced() {
    return Math.abs(this.totalDebit - this.totalCredit) < 0.01;
  }

  get balanceDifference() {
    return this.totalDebit - this.totalCredit;
  }

  businessId: string | null = null;
  private orgService = inject(OrganizationService);

  async ngOnInit() {
    // Get business ID from organization service
    this.orgService.getMyBusiness().subscribe({
      next: (business) => {
        if (business?.id) {
          this.businessId = business.id;
          Promise.all([this.loadEntries(this.businessId!), this.loadAccounts(this.businessId!)]);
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

  async loadEntries(businessId?: string) {
    if (!businessId && !this.businessId) return;
    const id = businessId || this.businessId!;
    this.loading = true;
    try {
      this.entries = await this.trpc.client.openingBalance.findAll.query({
        entryType: this.selectedEntryType || undefined,
        status: this.selectedStatus || undefined,
        dateFrom: this.dateFrom || undefined,
        dateTo: this.dateTo || undefined,
      });
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loading = false;
    }
  }

  async loadAccounts(businessId?: string) {
    // TODO: Load accounts from accounts router
    // Accounts don't need businessId filter for now
    this.accounts = []; // Placeholder
  }

  openEntryDialog() {
    this.selectedEntry = null;
    this.entryForm = {
      entryType: '',
      entryDate: new Date(),
      description: '',
      details: [],
    };
    this.entryDialog = true;
  }

  addDetail() {
    this.entryForm.details.push({
      accountId: '',
      debitAmount: 0,
      creditAmount: 0,
      description: '',
    });
  }

  removeDetail(index: number) {
    this.entryForm.details.splice(index, 1);
    this.calculateTotals();
  }

  calculateTotals() {
    // Totals are calculated automatically via getters
  }

  async saveEntry() {
    if (!this.isBalanced) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('OPENING_BALANCE.MUST_BE_BALANCED'),
      });
      return;
    }

    if (!this.entryForm.entryType || !this.entryForm.entryDate || this.entryForm.details.length === 0) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('OPENING_BALANCE.REQUIRED_FIELDS'),
      });
      return;
    }

    this.saving = true;
    try {
      // businessId already defined in component
      const preparedBy = 'current-user-id'; // TODO: Get from auth/service

      if (this.selectedEntry) {
        // Update existing entry
        await this.trpc.client.openingBalance.update.mutate({
          id: this.selectedEntry.id,
          entryDate: this.entryForm.entryDate,
          description: this.entryForm.description,
          details: this.entryForm.details.map((d) => ({
            accountId: d.accountId,
            debitAmount: d.debitAmount || 0,
            creditAmount: d.creditAmount || 0,
            description: d.description,
          })),
        });
      } else {
        // Create new entry
        if (!this.businessId) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ERROR'),
            detail: this.translate.instant('ORGANIZATION.NO_BUSINESS'),
          });
          return;
        }
        await this.trpc.client.openingBalance.create.mutate({
          entryType: this.entryForm.entryType as any,
          entryDate: this.entryForm.entryDate,
          description: this.entryForm.description,
          details: this.entryForm.details.map((d) => ({
            accountId: d.accountId,
            debitAmount: d.debitAmount || 0,
            creditAmount: d.creditAmount || 0,
            description: d.description,
          })),
          preparedBy,
        });
      }

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant(this.selectedEntry ? 'OPENING_BALANCE.ENTRY_UPDATED' : 'OPENING_BALANCE.ENTRY_CREATED'),
      });

      this.entryDialog = false;
      if (this.businessId) {
        await this.loadEntries(this.businessId);
      }
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.saving = false;
    }
  }

  async approveEntry(entry: any) {
    if (!confirm(this.translate.instant('OPENING_BALANCE.CONFIRM_APPROVE'))) {
      return;
    }

    try {
      const approvedBy = 'current-user-id'; // TODO: Get from auth/service
      await this.trpc.client.openingBalance.approve.mutate({
        id: entry.id,
        approvedBy,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('OPENING_BALANCE.ENTRY_APPROVED'),
      });

      if (this.businessId) {
        await this.loadEntries(this.businessId);
      }
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    }
  }

  async postEntry(entry: any) {
    if (!confirm(this.translate.instant('OPENING_BALANCE.CONFIRM_POST'))) {
      return;
    }

    try {
      const postedBy = 'current-user-id'; // TODO: Get from auth/service
      await this.trpc.client.openingBalance.post.mutate({
        id: entry.id,
        postedBy,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('OPENING_BALANCE.ENTRY_POSTED'),
      });

      if (this.businessId) {
        await this.loadEntries(this.businessId);
      }
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    }
  }

  async deleteEntry(entry: any) {
    if (!confirm(this.translate.instant('OPENING_BALANCE.CONFIRM_DELETE'))) {
      return;
    }

    try {
      await this.trpc.client.openingBalance.delete.mutate({
        id: entry.id,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('OPENING_BALANCE.ENTRY_DELETED'),
      });

      if (this.businessId) {
        await this.loadEntries(this.businessId);
      }
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    }
  }

  editEntry(entry: any) {
    this.selectedEntry = entry;
    this.entryForm = {
      entryType: entry.entryType,
      entryDate: new Date(entry.entryDate),
      description: entry.description || '',
      details: entry.details.map((d: any) => ({
        accountId: d.accountId,
        debitAmount: Number(d.debitAmount),
        creditAmount: Number(d.creditAmount),
        description: d.description || '',
      })),
    };
    this.entryDialog = true;
  }

  viewEntry(entry: any) {
    // TODO: Open detail dialog
    console.log('View entry:', entry);
  }
}

