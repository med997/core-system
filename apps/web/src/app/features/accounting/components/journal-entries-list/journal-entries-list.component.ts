import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

interface JournalEntry {
  id: string;
  entryNumber: string;
  entryDate: Date;
  description: string;
  status: 'draft' | 'posted' | 'void';
  totalDebit: number;
  totalCredit: number;
  sourceSystem: string;
  referenceType: string;
  referenceNumber: string;
  business: { id: string; name: string };
  station: { id: string; name: string } | null;
  lines: Array<{
    id: string;
    account: { code: string; name: string };
    debit: number;
    credit: number;
    description: string;
  }>;
  createdAt: Date;
  postedAt: Date | null;
  postedBy: string | null;
}

@Component({
  selector: 'app-journal-entries-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    DatePickerModule,
    SelectModule,
    DialogModule,
    ToastModule,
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
          <h2 class="text-2xl font-bold">{{ 'ACCOUNTING.JOURNAL_ENTRIES.TITLE' | translate }}</h2>
          <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
        </div>
        <p-button
          [label]="'ACCOUNTING.JOURNAL_ENTRIES.NEW_ENTRY' | translate"
          icon="pi pi-plus"
          (click)="navigateToCreate()"
        ></p-button>
      </div>

      <!-- Filters -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 p-4 bg-surface-50 rounded-lg">
        <div class="flex flex-col">
          <label class="mb-2 text-sm font-medium">{{ 'ACCOUNTING.JOURNAL_ENTRIES.FILTERS.STATUS' | translate }}</label>
          <p-select
            [options]="statusOptions"
            [(ngModel)]="filters.status"
            [placeholder]="'ACCOUNTING.JOURNAL_ENTRIES.FILTERS.ALL_STATUSES' | translate"
            (selectionChange)="loadEntries()"
            [showClear]="true"
          ></p-select>
        </div>

        <div class="flex flex-col">
          <label class="mb-2 text-sm font-medium">{{ 'ACCOUNTING.JOURNAL_ENTRIES.FILTERS.DATE_FROM' | translate }}</label>
          <p-datepicker
            [(ngModel)]="filters.dateFrom"
            [showIcon]="true"
            [showButtonBar]="true"
            (dateChange)="loadEntries()"
            dateFormat="yy-mm-dd"
            [showClear]="true"
          ></p-datepicker>
        </div>

        <div class="flex flex-col">
          <label class="mb-2 text-sm font-medium">{{ 'ACCOUNTING.JOURNAL_ENTRIES.FILTERS.DATE_TO' | translate }}</label>
          <p-datepicker
            [(ngModel)]="filters.dateTo"
            [showIcon]="true"
            [showButtonBar]="true"
            (dateChange)="loadEntries()"
            dateFormat="yy-mm-dd"
            [showClear]="true"
          ></p-datepicker>
        </div>

        <div class="flex flex-col">
          <label class="mb-2 text-sm font-medium">{{ 'ACCOUNTING.JOURNAL_ENTRIES.FILTERS.SEARCH' | translate }}</label>
          <input
            pInputText
            [(ngModel)]="filters.search"
            [placeholder]="'ACCOUNTING.JOURNAL_ENTRIES.FILTERS.SEARCH_PLACEHOLDER' | translate"
            (input)="onSearchChange()"
          />
        </div>
      </div>

      <!-- Summary Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div class="text-sm text-blue-600 font-medium">{{ 'ACCOUNTING.JOURNAL_ENTRIES.SUMMARY.TOTAL' | translate }}</div>
          <div class="text-2xl font-bold text-blue-900">{{ summary.totalEntries }}</div>
        </div>
        <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div class="text-sm text-yellow-600 font-medium">{{ 'ACCOUNTING.JOURNAL_ENTRIES.SUMMARY.DRAFT' | translate }}</div>
          <div class="text-2xl font-bold text-yellow-900">{{ summary.draftEntries }}</div>
        </div>
        <div class="bg-green-50 border border-green-200 rounded-lg p-4">
          <div class="text-sm text-green-600 font-medium">{{ 'ACCOUNTING.JOURNAL_ENTRIES.SUMMARY.POSTED' | translate }}</div>
          <div class="text-2xl font-bold text-green-900">{{ summary.postedEntries }}</div>
        </div>
        <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div class="text-sm text-gray-600 font-medium">{{ 'ACCOUNTING.JOURNAL_ENTRIES.SUMMARY.TOTAL_AMOUNT' | translate }}</div>
          <div class="text-2xl font-bold text-gray-900">{{ summary.totalDebit | currency }}</div>
        </div>
      </div>

      <!-- Table -->
      <p-table
        [value]="entries || []"
        [loading]="loading"
        [paginator]="true"
        [rows]="pageSize"
        [totalRecords]="totalRecords"
        [lazy]="true"
        (onLazyLoad)="onLazyLoad($event)"
        [rowHover]="true"
        styleClass="p-datatable-sm"
        [scrollable]="true"
        scrollHeight="600px"
      >
        <ng-template pTemplate="header">
          <tr>
            <th style="width: 120px">{{ 'ACCOUNTING.JOURNAL_ENTRIES.TABLE.ENTRY_NUMBER' | translate }}</th>
            <th style="width: 120px">{{ 'ACCOUNTING.JOURNAL_ENTRIES.TABLE.DATE' | translate }}</th>
            <th>{{ 'ACCOUNTING.JOURNAL_ENTRIES.TABLE.DESCRIPTION' | translate }}</th>
            <th style="width: 100px">{{ 'ACCOUNTING.JOURNAL_ENTRIES.TABLE.STATUS' | translate }}</th>
            <th style="width: 120px" class="text-right">{{ 'ACCOUNTING.JOURNAL_ENTRIES.TABLE.DEBIT' | translate }}</th>
            <th style="width: 120px" class="text-right">{{ 'ACCOUNTING.JOURNAL_ENTRIES.TABLE.CREDIT' | translate }}</th>
            <th style="width: 100px">{{ 'ACCOUNTING.JOURNAL_ENTRIES.TABLE.SOURCE' | translate }}</th>
            <th style="width: 150px">{{ 'ACCOUNTING.JOURNAL_ENTRIES.TABLE.ACTIONS' | translate }}</th>
          </tr>
        </ng-template>

        <ng-template pTemplate="body" let-entry>
          <tr [class.bg-yellow-50]="entry.status === 'draft'" [class.bg-red-50]="entry.status === 'void'">
            <td>
              <span class="font-mono font-semibold">{{ entry.entryNumber }}</span>
            </td>
            <td>{{ entry.entryDate | date: 'shortDate' }}</td>
            <td>
              <div class="truncate max-w-md" [title]="entry.description">
                {{ entry.description || '-' }}
              </div>
            </td>
            <td>
              <span
                [class]="
                  'px-2 py-1 rounded text-xs font-semibold ' +
                  (entry.status === 'posted'
                    ? 'bg-green-100 text-green-800'
                    : entry.status === 'draft'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800')
                "
              >
                {{ 'ACCOUNTING.JOURNAL_ENTRIES.STATUS.' + entry.status.toUpperCase() | translate }}
              </span>
            </td>
            <td class="text-right font-mono">{{ entry.totalDebit | number: '1.2-2' }}</td>
            <td class="text-right font-mono">{{ entry.totalCredit | number: '1.2-2' }}</td>
            <td>
              <span class="text-xs text-gray-600">{{ entry.sourceSystem || 'manual' }}</span>
            </td>
            <td>
              <div class="flex gap-2">
                <p-button
                  icon="pi pi-eye"
                  styleClass="p-button-text p-button-sm"
                  [title]="'ACCOUNTING.JOURNAL_ENTRIES.VIEW' | translate"
                  (click)="viewEntry(entry)"
                ></p-button>
                <p-button
                  *ngIf="entry.status === 'draft'"
                  icon="pi pi-pencil"
                  styleClass="p-button-text p-button-sm"
                  [title]="'ACCOUNTING.JOURNAL_ENTRIES.EDIT' | translate"
                  (click)="editEntry(entry)"
                ></p-button>
                <p-button
                  *ngIf="entry.status === 'draft'"
                  icon="pi pi-check"
                  styleClass="p-button-text p-button-sm p-button-success"
                  [title]="'ACCOUNTING.JOURNAL_ENTRIES.POST' | translate"
                  (click)="postEntry(entry)"
                ></p-button>
                <p-button
                  *ngIf="entry.status === 'posted'"
                  icon="pi pi-undo"
                  styleClass="p-button-text p-button-sm p-button-warning"
                  [title]="'ACCOUNTING.JOURNAL_ENTRIES.REVERSE' | translate"
                  (click)="reverseEntry(entry)"
                ></p-button>
              </div>
            </td>
          </tr>
        </ng-template>

        <ng-template pTemplate="emptymessage">
          <tr>
            <td colspan="8" class="text-center py-8 text-gray-500">
              {{ 'ACCOUNTING.JOURNAL_ENTRIES.NO_ENTRIES' | translate }}
            </td>
          </tr>
        </ng-template>
      </p-table>

      <!-- Entry Details Dialog -->
      <p-dialog
        [(visible)]="showDetailsDialog"
        [header]="'ACCOUNTING.JOURNAL_ENTRIES.DETAILS.TITLE' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '900px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
        [draggable]="false"
        [resizable]="false"
      >
        <div *ngIf="selectedEntry" class="space-y-4">
          <!-- Entry Info -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-gray-600">{{ 'ACCOUNTING.JOURNAL_ENTRIES.DETAILS.ENTRY_NUMBER' | translate }}</label>
              <div class="font-mono font-semibold">{{ selectedEntry.entryNumber }}</div>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-600">{{ 'ACCOUNTING.JOURNAL_ENTRIES.DETAILS.DATE' | translate }}</label>
              <div>{{ selectedEntry.entryDate | date: 'fullDate' }}</div>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-600">{{ 'ACCOUNTING.JOURNAL_ENTRIES.DETAILS.STATUS' | translate }}</label>
              <div>
                <span
                  [class]="
                    'px-2 py-1 rounded text-xs font-semibold ' +
                    (selectedEntry.status === 'posted'
                      ? 'bg-green-100 text-green-800'
                      : selectedEntry.status === 'draft'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800')
                  "
                >
                  {{ 'ACCOUNTING.JOURNAL_ENTRIES.STATUS.' + selectedEntry.status.toUpperCase() | translate }}
                </span>
              </div>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-600">{{ 'ACCOUNTING.JOURNAL_ENTRIES.DETAILS.SOURCE' | translate }}</label>
              <div>{{ selectedEntry.sourceSystem || 'manual' }}</div>
            </div>
            <div class="col-span-2">
              <label class="text-sm font-medium text-gray-600">{{ 'ACCOUNTING.JOURNAL_ENTRIES.DETAILS.DESCRIPTION' | translate }}</label>
              <div>{{ selectedEntry.description || '-' }}</div>
            </div>
          </div>

          <!-- Lines Table -->
          <div>
            <label class="text-sm font-medium text-gray-600 mb-2 block">{{ 'ACCOUNTING.JOURNAL_ENTRIES.DETAILS.LINES' | translate }}</label>
            <p-table [value]="selectedEntry.lines" styleClass="p-datatable-sm">
              <ng-template pTemplate="header">
                <tr>
                  <th>{{ 'ACCOUNTING.JOURNAL_ENTRIES.DETAILS.ACCOUNT' | translate }}</th>
                  <th class="text-right">{{ 'ACCOUNTING.JOURNAL_ENTRIES.DETAILS.DEBIT' | translate }}</th>
                  <th class="text-right">{{ 'ACCOUNTING.JOURNAL_ENTRIES.DETAILS.CREDIT' | translate }}</th>
                  <th>{{ 'ACCOUNTING.JOURNAL_ENTRIES.DETAILS.DESCRIPTION' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-line>
                <tr>
                  <td>
                    <div class="font-mono text-sm">{{ line.account.code }}</div>
                    <div class="text-xs text-gray-600">{{ line.account.name }}</div>
                  </td>
                  <td class="text-right font-mono">{{ line.debit | number: '1.2-2' }}</td>
                  <td class="text-right font-mono">{{ line.credit | number: '1.2-2' }}</td>
                  <td class="text-xs">{{ line.description || '-' }}</td>
                </tr>
              </ng-template>
              <ng-template pTemplate="footer">
                <tr>
                  <td class="font-bold text-right">{{ 'ACCOUNTING.JOURNAL_ENTRIES.DETAILS.TOTALS' | translate }}</td>
                  <td class="text-right font-bold font-mono">{{ selectedEntry.totalDebit | number: '1.2-2' }}</td>
                  <td class="text-right font-bold font-mono">{{ selectedEntry.totalCredit | number: '1.2-2' }}</td>
                  <td></td>
                </tr>
              </ng-template>
            </p-table>
          </div>
        </div>
      </p-dialog>
    </div>
  `,
})
export class JournalEntriesListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['accounting-journal-entries'];
  entries: JournalEntry[] | null = null;
  loading = false;
  loadingSummary = false;
  totalRecords = 0;
  pageSize = 20;
  currentPage = 0;

  filters = {
    status: null as 'draft' | 'posted' | 'void' | null,
    dateFrom: null as Date | null,
    dateTo: null as Date | null,
    search: '',
  };

  statusOptions = [
    { label: 'Draft', value: 'draft' },
    { label: 'Posted', value: 'posted' },
    { label: 'Void', value: 'void' },
  ];

  summary = {
    totalEntries: 0,
    draftEntries: 0,
    postedEntries: 0,
    totalDebit: 0,
    totalCredit: 0,
  };

  showDetailsDialog = false;
  selectedEntry: JournalEntry | null = null;

  searchTimeout: any;

  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit() {
    this.loadEntries();
    this.loadSummary();
  }

  async loadEntries() {
    this.loading = true;
    try {
      const result = await this.trpc.client.journalEntries.findAll.query({
        status: this.filters.status || undefined,
        dateFrom: this.filters.dateFrom || undefined,
        dateTo: this.filters.dateTo || undefined,
        limit: this.pageSize,
        offset: this.currentPage * this.pageSize,
      });
      this.entries = result.entries as any;
      this.totalRecords = result.total;
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message,
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async loadSummary() {
    this.loadingSummary = true;
    try {
      const result = await this.trpc.client.journalEntries.summary.query({
        dateFrom: this.filters.dateFrom || undefined,
        dateTo: this.filters.dateTo || undefined,
      });
      this.summary = result as any;
      this.cdr.detectChanges();
    } catch (error: any) {
      console.error('Failed to load summary:', error);
    } finally {
      this.loadingSummary = false;
      this.cdr.detectChanges();
    }
  }

  onLazyLoad(event: any) {
    this.currentPage = event.first / event.rows;
    this.loadEntries();
  }

  onSearchChange() {
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    this.searchTimeout = setTimeout(() => {
      this.currentPage = 0;
      this.loadEntries();
    }, 500);
  }

  viewEntry(entry: JournalEntry) {
    this.selectedEntry = entry;
    this.showDetailsDialog = true;
  }

  editEntry(entry: JournalEntry) {
    // Navigate to edit page
    window.location.href = `/accounting/journal-entry/${entry.id}`;
  }

  async postEntry(entry: JournalEntry) {
    if (!confirm(this.translate.instant('ACCOUNTING.JOURNAL_ENTRIES.CONFIRM_POST'))) {
      return;
    }

    try {
      await this.trpc.client.journalEntries.post.mutate({
        id: entry.id,
        postedBy: 'current-user-id', // TODO: Get from auth service
      });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('ACCOUNTING.JOURNAL_ENTRIES.POSTED_SUCCESS'),
      });
      await Promise.all([this.loadEntries(), this.loadSummary()]);
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message,
      });
    }
  }

  async reverseEntry(entry: JournalEntry) {
    if (!confirm(this.translate.instant('ACCOUNTING.JOURNAL_ENTRIES.CONFIRM_REVERSE'))) {
      return;
    }

    try {
      await this.trpc.client.journalEntries.reverse.mutate({
        id: entry.id,
        reverseDate: new Date(),
        description: `Reversal of ${entry.entryNumber}`,
        createdBy: 'current-user-id', // TODO: Get from auth service
      });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('ACCOUNTING.JOURNAL_ENTRIES.REVERSED_SUCCESS'),
      });
      await Promise.all([this.loadEntries(), this.loadSummary()]);
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message,
      });
    }
  }

  navigateToCreate() {
    window.location.href = '/accounting/journal-entry';
  }
}

