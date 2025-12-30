import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { OrganizationService } from '../../../../core/organization/organization.service';
import { ActivatedRoute, Router } from '@angular/router';

import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
@Component({
  selector: 'app-journal-entry-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    SelectModule,
    DatePickerModule,
    ToastModule,
    TranslateModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-4">
      <p-toast></p-toast>
      <div class="flex items-center gap-2 mb-4">
        <h2 class="text-xl font-bold">{{ 'ACCOUNTING.JOURNAL.TITLE' | translate }}</h2>
        <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        <div class="flex flex-col">
          <label class="mb-2 text-sm font-medium">{{ 'ACCOUNTING.JOURNAL.DATE' | translate }}</label>
          <p-datepicker
            [(ngModel)]="entryDate"
            [showIcon]="true"
            [showButtonBar]="true"
            dateFormat="yy-mm-dd"
            class="w-full"
          ></p-datepicker>
        </div>
        <div class="flex flex-col md:col-span-2">
          <label class="mb-2 text-sm font-medium">{{ 'ACCOUNTING.JOURNAL.DESCRIPTION' | translate }}</label>
          <input pInputText [(ngModel)]="description" class="w-full" />
        </div>
        <div class="flex flex-col">
          <label class="mb-2 text-sm font-medium">{{ 'ACCOUNTING.JOURNAL.REFERENCE' | translate }}</label>
          <input pInputText [(ngModel)]="reference" class="w-full" />
        </div>
      </div>

      <p-table [value]="lines" styleClass="p-datatable-sm">
        <ng-template pTemplate="header">
          <tr class="bg-surface-50 dark:bg-surface-900/20 text-surface-900">
            <th style="width: 200px">{{ 'ACCOUNTING.JOURNAL.TABLE.ACCOUNT' | translate }}</th>
            <th style="width: 120px">{{ 'ACCOUNTING.JOURNAL.TABLE.DEBIT' | translate }}</th>
            <th style="width: 120px">{{ 'ACCOUNTING.JOURNAL.TABLE.CREDIT' | translate }}</th>
            <th style="width: 200px">{{ 'ACCOUNTING.JOURNAL.TABLE.COST_CENTER' | translate }}</th>
            <th>{{ 'ACCOUNTING.JOURNAL.TABLE.DESCRIPTION' | translate }}</th>
            <th style="width: 80px">{{ 'ACCOUNTING.JOURNAL.TABLE.ACTIONS' | translate }}</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-line let-i="rowIndex">
          <tr class="hover:bg-surface-50 dark:hover:bg-surface-900/10 text-surface-900">
            <td>
              <p-select
                [options]="accountOptions"
                [(ngModel)]="line.accountId"
                [placeholder]="'ACCOUNTING.JOURNAL.TABLE.SELECT_ACCOUNT' | translate"
                [filter]="true"
                [showClear]="true"
                class="w-full"
                optionLabel="label"
                optionValue="value"
              ></p-select>
            </td>
            <td>
              <input
                pInputText
                type="number"
                [(ngModel)]="line.debit"
                (change)="calculateTotals()"
                class="w-full text-right"
                min="0"
                step="0.01"
              />
            </td>
            <td>
              <input
                pInputText
                type="number"
                [(ngModel)]="line.credit"
                (change)="calculateTotals()"
                class="w-full text-right"
                min="0"
                step="0.01"
              />
            </td>
            <td>
              <p-select
                [options]="costCenterOptions"
                [(ngModel)]="line.costCenterId"
                [placeholder]="'ACCOUNTING.JOURNAL.TABLE.SELECT_COST_CENTER' | translate"
                [filter]="true"
                [showClear]="true"
                class="w-full"
                optionLabel="label"
                optionValue="value"
              ></p-select>
            </td>
            <td>
              <input pInputText [(ngModel)]="line.description" class="w-full" />
            </td>
            <td>
              <p-button
                icon="pi pi-trash"
                styleClass="p-button-danger p-button-text p-button-sm"
                (click)="removeLine(i)"
              ></p-button>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="footer">
          <tr>
            <td class="text-end font-bold">{{ 'ACCOUNTING.JOURNAL.TABLE.TOTALS' | translate }}</td>
            <td class="font-bold text-right">{{ totalDebit | number: '1.2-2' }}</td>
            <td class="font-bold text-right">{{ totalCredit | number: '1.2-2' }}</td>
            <td></td>
            <td></td>
            <td></td>
          </tr>
          <tr>
            <td colspan="6" class="text-center">
              <p-button
                [label]="'ACCOUNTING.JOURNAL.ADD_LINE' | translate"
                icon="pi pi-plus"
                (click)="addLine()"
                styleClass="p-button-secondary"
              ></p-button>
            </td>
          </tr>
        </ng-template>
      </p-table>
      
      <div class="mt-4 flex justify-between items-center">
        <div *ngIf="!isBalanced" class="text-red-600 font-semibold">
          {{ 'ACCOUNTING.JOURNAL.NOT_BALANCED' | translate }}:
          {{ (totalDebit - totalCredit) | number: '1.2-2' }}
        </div>
        <div *ngIf="isBalanced" class="text-green-600 font-semibold">
          ✓ {{ 'ACCOUNTING.JOURNAL.BALANCED' | translate }}
        </div>
        <div class="flex gap-2">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="cancel()"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'ACCOUNTING.JOURNAL.SAVE_DRAFT' | translate"
            icon="pi pi-save"
            (click)="save('draft')"
            styleClass="p-button-outlined"
          ></p-button>
          <p-button
            [label]="'ACCOUNTING.JOURNAL.POST' | translate"
            icon="pi pi-check"
            [disabled]="!isBalanced"
            (click)="save('posted')"
          ></p-button>
        </div>
      </div>
    </div>
  `
})
export class JournalEntryFormComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['accounting-journal-entry-form'];
  private trpc = inject(TrpcService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);

  entryId: string | null = null;
  entryDate: Date = new Date();
  description = '';
  reference = '';

  lines: any[] = [
    { accountId: '', debit: 0, credit: 0, description: '', costCenterId: null },
    { accountId: '', debit: 0, credit: 0, description: '', costCenterId: null },
  ];

  totalDebit = 0;
  totalCredit = 0;
  loading = false;
  saving = false;
  businessId: string | null = null;
  private orgService = inject(OrganizationService);

  accountOptions: Array<{ label: string; value: string }> = [];
  costCenterOptions: Array<{ label: string; value: string }> = [];

  async ngOnInit() {
    // Get business ID from organization service
    this.orgService.getMyBusiness().subscribe({
      next: (business) => {
        if (business?.id) {
          this.businessId = business.id;
          Promise.all([this.loadAccounts(), this.loadCostCenters()]).then(() => {
            this.entryId = this.route.snapshot.params['id'] || null;
            if (this.entryId) {
              this.loadEntry();
            }
          });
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
    try {
      const accounts = await this.trpc.client.accounting.findAllAccounts.query({});
      this.accountOptions = (accounts as any[]).map((acc) => ({
        label: `${acc.code} - ${acc.name}`,
        value: acc.id,
      }));
    } catch (error: any) {
      console.error('Failed to load accounts:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message || 'Failed to load accounts',
      });
    }
  }

  async loadCostCenters() {
    try {
      const costCenters = await this.trpc.client.accounting.costCenters.findAll.query({});
      this.costCenterOptions = (costCenters as any[]).map((cc) => ({
        label: `${cc.code} - ${cc.name}`,
        value: cc.id,
      }));
    } catch (error: any) {
      console.error('Failed to load cost centers:', error);
    }
  }

  async loadEntry() {
    if (!this.entryId) return;

    this.loading = true;
    try {
      const entry = await this.trpc.client.journalEntries.findOne.query({ id: this.entryId });
      this.entryDate = new Date(entry.entryDate);
      this.description = entry.description || '';
      this.reference = entry.referenceType || '';

      this.lines = entry.lines.map((line: any) => ({
        accountId: line.accountId,
        debit: Number(line.debit),
        credit: Number(line.credit),
        description: line.description || '',
        costCenterId: line.costCenterId || null,
      }));

      this.calculateTotals();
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

  get isBalanced() {
    return Math.abs(this.totalDebit - this.totalCredit) < 0.01 && this.totalDebit > 0;
  }

  addLine() {
    this.lines.push({ accountId: '', debit: 0, credit: 0, description: '', costCenterId: null });
  }

  removeLine(index: number) {
    if (this.lines.length > 2) {
      this.lines.splice(index, 1);
      this.calculateTotals();
    } else {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('WARNING'),
        detail: this.translate.instant('ACCOUNTING.JOURNAL.MIN_LINES'),
      });
    }
  }

  calculateTotals() {
    this.totalDebit = this.lines.reduce((sum, line) => sum + Number(line.debit || 0), 0);
    this.totalCredit = this.lines.reduce((sum, line) => sum + Number(line.credit || 0), 0);
  }

  async save(status: 'draft' | 'posted') {
    if (!this.isBalanced && status === 'posted') {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('ACCOUNTING.JOURNAL.MUST_BE_BALANCED'),
      });
      return;
    }

    if (!this.businessId) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('ORGANIZATION.NO_BUSINESS'),
      });
      return;
    }

    this.saving = true;
    try {
      const createdBy = 'current-user-id'; // TODO: Get from auth/service

      const entryData = {
        businessId: this.businessId,
        entryDate: this.entryDate,
        description: this.description,
        referenceType: this.reference ? 'manual' : undefined,
        referenceId: this.reference || undefined,
        sourceSystem: 'manual',
        lines: this.lines
          .filter((l) => l.accountId)
          .map((l) => ({
            accountId: l.accountId,
            debit: Number(l.debit || 0),
            credit: Number(l.credit || 0),
            description: l.description,
            costCenterId: l.costCenterId || undefined,
          })),
        createdBy,
      };

      if (this.entryId) {
        // Update existing entry
        await this.trpc.client.journalEntries.update.mutate({
          id: this.entryId,
          data: entryData,
        });

        // If posting, call post API
        if (status === 'posted') {
          await this.trpc.client.journalEntries.post.mutate({
            id: this.entryId,
            postedBy: createdBy,
          });
        }
      } else {
        // Create new entry
        const entry = await this.trpc.client.journalEntries.create.mutate(entryData);

        // If posting, call post API
        if (status === 'posted') {
          await this.trpc.client.journalEntries.post.mutate({
            id: entry.id,
            postedBy: createdBy,
          });
        }
      }

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('ACCOUNTING.JOURNAL.SAVED'),
      });

      this.router.navigate(['/accounting/journal-entries']);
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

  cancel() {
    this.router.navigate(['/accounting/journal-entries']);
  }
}
