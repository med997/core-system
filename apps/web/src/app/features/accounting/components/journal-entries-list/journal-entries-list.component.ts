import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { TableModule } from 'primeng/table';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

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
    ButtonModule,
    DialogModule,
    ToastModule,
    TableModule,
    TranslateModule,
    ScreenInfoDialogComponent,
    BaseTableComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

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
      <app-base-table #baseTable [config]="tableConfig"></app-base-table>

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
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['accounting-journal-entries'];
  entries: JournalEntry[] | null = null;
  loadingSummary = false;
  totalRecords = 0;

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

  tableConfig!: BaseTableConfig;

  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit() {
    this.initializeTableConfig();
    this.loadSummary();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-book',
        title: 'ACCOUNTING.JOURNAL_ENTRIES.TITLE',
        subtitle: '',
        addButton: {
          label: 'ACCOUNTING.JOURNAL_ENTRIES.NEW_ENTRY',
          handler: () => this.navigateToCreate(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'entryNumber',
          header: 'ACCOUNTING.JOURNAL_ENTRIES.TABLE.ENTRY_NUMBER',
          type: 'custom',
          sortable: true,
          template: (row: any) => `<span class="font-mono font-semibold">${row.entryNumber}</span>`,
        },
        {
          field: 'entryDate',
          header: 'ACCOUNTING.JOURNAL_ENTRIES.TABLE.DATE',
          type: 'date',
          sortable: true,
        },
        {
          field: 'description',
          header: 'ACCOUNTING.JOURNAL_ENTRIES.TABLE.DESCRIPTION',
          type: 'text',
          sortable: false,
        },
        {
          field: 'status',
          header: 'ACCOUNTING.JOURNAL_ENTRIES.TABLE.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              draft: 'warn',
              posted: 'success',
              void: 'danger',
            };
            return map[value] || 'info';
          },
        },
        {
          field: 'totalDebit',
          header: 'ACCOUNTING.JOURNAL_ENTRIES.TABLE.DEBIT',
          type: 'number',
          sortable: true,
        },
        {
          field: 'totalCredit',
          header: 'ACCOUNTING.JOURNAL_ENTRIES.TABLE.CREDIT',
          type: 'number',
          sortable: true,
        },
        {
          field: 'sourceSystem',
          header: 'ACCOUNTING.JOURNAL_ENTRIES.TABLE.SOURCE',
          type: 'text',
          sortable: false,
        },
      ],
      filters: [
        {
          field: 'status',
          type: 'select',
          label: 'ACCOUNTING.JOURNAL_ENTRIES.FILTERS.STATUS',
          placeholder: 'ACCOUNTING.JOURNAL_ENTRIES.FILTERS.ALL_STATUSES',
          options: this.statusOptions.map((o: any) => ({
            label: o.label,
            value: o.value,
          })),
        },
        {
          field: 'dateFrom',
          type: 'date',
          label: 'ACCOUNTING.JOURNAL_ENTRIES.FILTERS.DATE_FROM',
          placeholder: 'ACCOUNTING.JOURNAL_ENTRIES.FILTERS.DATE_FROM',
        },
        {
          field: 'dateTo',
          type: 'date',
          label: 'ACCOUNTING.JOURNAL_ENTRIES.FILTERS.DATE_TO',
          placeholder: 'ACCOUNTING.JOURNAL_ENTRIES.FILTERS.DATE_TO',
        },
        {
          field: 'search',
          type: 'text',
          label: 'ACCOUNTING.JOURNAL_ENTRIES.FILTERS.SEARCH',
          placeholder: 'ACCOUNTING.JOURNAL_ENTRIES.FILTERS.SEARCH_PLACEHOLDER',
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'ACCOUNTING.JOURNAL_ENTRIES.VIEW',
          handler: (row: any) => this.viewEntry(row),
        },
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'ACCOUNTING.JOURNAL_ENTRIES.EDIT',
          handler: (row: any) => this.editEntry(row),
          visible: (row: any) => row.status === 'draft',
        },
        {
          type: 'custom',
          icon: 'pi pi-check',
          severity: 'success',
          tooltip: 'ACCOUNTING.JOURNAL_ENTRIES.POST',
          handler: (row: any) => this.postEntry(row),
          visible: (row: any) => row.status === 'draft',
        },
        {
          type: 'custom',
          icon: 'pi pi-undo',
          severity: 'warn',
          tooltip: 'ACCOUNTING.JOURNAL_ENTRIES.REVERSE',
          handler: (row: any) => this.reverseEntry(row),
          visible: (row: any) => row.status === 'posted',
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const result: any = await this.trpc.client.journalEntries.findAll.query({
            businessId: undefined,
            stationId: params.stationId || undefined,
            status: params.status || undefined,
            dateFrom: params.dateFrom || undefined,
            dateTo: params.dateTo || undefined,
            sourceSystem: params.sourceSystem || undefined,
            limit: params.limit || 20,
            offset: (params.page - 1) * (params.limit || 20),
          });
          this.entries = result.entries as any;
          this.totalRecords = result.total;
          this.cdr.detectChanges();
          return {
            items: this.entries || [],
            total: this.totalRecords,
          };
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: error.message,
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'ACCOUNTING.JOURNAL_ENTRIES.NO_ENTRIES',
    };
    this.cdr.detectChanges();
  }


  async loadSummary() {
    this.loadingSummary = true;
    try {
      // Get filter values from base table's filter state
      const dateFrom = this.baseTable?.filterValues['dateFrom'] || undefined;
      const dateTo = this.baseTable?.filterValues['dateTo'] || undefined;
      const result = await this.trpc.client.journalEntries.summary.query({
        dateFrom: dateFrom,
        dateTo: dateTo,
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
      await Promise.all([this.baseTable?.reload(), this.loadSummary()]);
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
      await Promise.all([this.baseTable?.reload(), this.loadSummary()]);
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

