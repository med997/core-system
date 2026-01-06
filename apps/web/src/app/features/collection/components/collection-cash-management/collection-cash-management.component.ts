import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { OrganizationService } from '../../../../core/organization/organization.service';
import { ContextService } from '../../../../core/services/context.service';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-collection-cash-management',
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
    InputNumberModule,
    DatePickerModule,
    SelectModule,
    ToastModule,
    TranslateModule,
    BaseTableComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <p-tabs value="0">
        <p-tablist>
          <p-tab value="0">{{ 'COLLECTION.COLLECTORS' | translate }}</p-tab>
          <p-tab value="1">{{ 'COLLECTION.SUBMISSIONS' | translate }}</p-tab>
          <p-tab value="2">{{ 'COLLECTION.DEPOSITS' | translate }}</p-tab>
        </p-tablist>
        <p-tabpanels>
          <!-- Collectors Tab -->
          <p-tabpanel value="0">
            <div class="mb-4 flex justify-end">
              <p-button
                [label]="'COLLECTION.NEW_COLLECTOR' | translate"
                icon="pi pi-plus"
                (click)="openCollectorDialog()"
              ></p-button>
            </div>

            <app-base-table #collectorsTable [config]="collectorsTableConfig"></app-base-table>
          </p-tabpanel>

          <!-- Submissions Tab -->
          <p-tabpanel value="1">
            <div class="mb-4 flex justify-between">
              <div class="flex gap-2">
                <p-datepicker
                  [(ngModel)]="submissionDateFrom"
                  [showIcon]="true"
                  dateFormat="yy-mm-dd"
                  [placeholder]="'COLLECTION.DATE_FROM' | translate"
                ></p-datepicker>
                <p-datepicker
                  [(ngModel)]="submissionDateTo"
                  [showIcon]="true"
                  dateFormat="yy-mm-dd"
                  [placeholder]="'COLLECTION.DATE_TO' | translate"
                ></p-datepicker>
                <p-button
                  [label]="'COLLECTION.FILTER' | translate"
                  icon="pi pi-filter"
                  (click)="submissionsTable?.reload()"
                ></p-button>
              </div>
              <p-button
                [label]="'COLLECTION.NEW_SUBMISSION' | translate"
                icon="pi pi-plus"
                (click)="openSubmissionDialog()"
              ></p-button>
            </div>

            <app-base-table #submissionsTable [config]="submissionsTableConfig"></app-base-table>
              <ng-template pTemplate="header">
                <tr>
                  <th style="width: 120px">{{ 'COLLECTION.SUBMISSION_NUMBER' | translate }}</th>
                  <th style="width: 100px">{{ 'COLLECTION.DATE' | translate }}</th>
                  <th>{{ 'COLLECTION.COLLECTOR' | translate }}</th>
                  <th class="text-right" style="width: 120px">{{ 'COLLECTION.AMOUNT' | translate }}</th>
                  <th style="width: 100px">{{ 'COLLECTION.INVOICES' | translate }}</th>
                  <th style="width: 100px">{{ 'COLLECTION.STATUS' | translate }}</th>
                  <th style="width: 150px">{{ 'COLLECTION.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-submission>
                <tr>
                  <td class="font-mono text-sm">{{ submission.submissionNumber }}</td>
                  <td>{{ submission.submissionDate | date: 'shortDate' }}</td>
                  <td>{{ submission.collector?.name }}</td>
                  <td class="text-right font-mono font-semibold">{{ submission.totalAmount | number: '1.2-2' }}</td>
                  <td class="text-center">{{ submission.invoicesCount }}</td>
                  <td>
                    <span
                      [class]="
                        'px-2 py-1 rounded text-xs font-semibold ' +
                        (submission.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : submission.status === 'received'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-green-100 text-green-800')
                      "
                    >
                      {{ 'COLLECTION.STATUS_VALUES.' + submission.status.toUpperCase() | translate }}
                    </span>
                  </td>
                  <td>
                    <div class="flex gap-2">
                      <p-button
                        icon="pi pi-eye"
                        styleClass="p-button-text p-button-sm"
                        (click)="viewSubmission(submission)"
                      ></p-button>
                      <p-button
                        *ngIf="submission.status === 'pending'"
                        icon="pi pi-check"
                        styleClass="p-button-text p-button-sm"
                        (click)="receiveSubmission(submission)"
                        [title]="'COLLECTION.RECEIVE' | translate"
                      ></p-button>
                    </div>
                  </td>
                </tr>
              </ng-template>
          </p-tabpanel>

          <!-- Deposits Tab -->
          <p-tabpanel value="2">
            <div class="mb-4 flex justify-between">
              <div class="flex gap-2">
                <p-datepicker
                  [(ngModel)]="depositDateFrom"
                  [showIcon]="true"
                  dateFormat="yy-mm-dd"
                  [placeholder]="'COLLECTION.DATE_FROM' | translate"
                ></p-datepicker>
                <p-datepicker
                  [(ngModel)]="depositDateTo"
                  [showIcon]="true"
                  dateFormat="yy-mm-dd"
                  [placeholder]="'COLLECTION.DATE_TO' | translate"
                ></p-datepicker>
                <p-button
                  [label]="'COLLECTION.FILTER' | translate"
                  icon="pi pi-filter"
                  (click)="depositsTable?.reload()"
                ></p-button>
              </div>
              <p-button
                [label]="'COLLECTION.NEW_DEPOSIT' | translate"
                icon="pi pi-plus"
                (click)="openDepositDialog()"
              ></p-button>
            </div>

            <app-base-table #depositsTable [config]="depositsTableConfig"></app-base-table>
              <ng-template pTemplate="header">
                <tr>
                  <th style="width: 100px">{{ 'COLLECTION.DATE' | translate }}</th>
                  <th>{{ 'COLLECTION.BANK_ACCOUNT' | translate }}</th>
                  <th class="text-right" style="width: 120px">{{ 'COLLECTION.AMOUNT' | translate }}</th>
                  <th style="width: 120px">{{ 'COLLECTION.SLIP_NUMBER' | translate }}</th>
                  <th style="width: 100px">{{ 'COLLECTION.CONFIRMED' | translate }}</th>
                  <th style="width: 150px">{{ 'COLLECTION.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-deposit>
                <tr>
                  <td>{{ deposit.depositDate | date: 'shortDate' }}</td>
                  <td>{{ deposit.bankAccount?.name }}</td>
                  <td class="text-right font-mono font-semibold">{{ deposit.amount | number: '1.2-2' }}</td>
                  <td class="font-mono text-sm">{{ deposit.depositSlipNumber || '-' }}</td>
                  <td>
                    <span
                      [class]="
                        'px-2 py-1 rounded text-xs font-semibold ' +
                        (deposit.confirmed ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800')
                      "
                    >
                      {{ deposit.confirmed ? ('COLLECTION.CONFIRMED' | translate) : ('COLLECTION.PENDING' | translate) }}
                    </span>
                  </td>
                  <td>
                    <div class="flex gap-2">
                      <p-button
                        icon="pi pi-eye"
                        styleClass="p-button-text p-button-sm"
                        (click)="viewDeposit(deposit)"
                      ></p-button>
                      <p-button
                        *ngIf="!deposit.confirmed"
                        icon="pi pi-check"
                        styleClass="p-button-text p-button-sm"
                        (click)="confirmDeposit(deposit)"
                        [title]="'COLLECTION.CONFIRM' | translate"
                      ></p-button>
                    </div>
                  </td>
                </tr>
              </ng-template>
          </p-tabpanel>
        </p-tabpanels>
      </p-tabs>

      <!-- Collector Dialog -->
      <p-dialog
        [(visible)]="collectorDialog"
        [header]="(editingCollector ? 'COLLECTION.EDIT_COLLECTOR' : 'COLLECTION.NEW_COLLECTOR') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '600px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div class="space-y-4">
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'COLLECTION.CODE' | translate }} *</label>
            <input
              pInputText
              [(ngModel)]="collectorForm.code"
              class="w-full"
              [disabled]="!!editingCollector"
              required
            />
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'COLLECTION.NAME' | translate }} *</label>
            <input pInputText [(ngModel)]="collectorForm.name" class="w-full" required />
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'COLLECTION.PHONE' | translate }}</label>
            <input pInputText [(ngModel)]="collectorForm.phone" class="w-full" />
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'COLLECTION.AREA' | translate }}</label>
            <input pInputText [(ngModel)]="collectorForm.assignedArea" class="w-full" />
          </div>
          <div class="flex items-center">
            <input type="checkbox" [(ngModel)]="collectorForm.isActive" id="isActive" class="w-4 h-4" />
            <label for="isActive" class="ml-2 text-sm">{{ 'COLLECTION.ACTIVE' | translate }}</label>
          </div>
        </div>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="collectorDialog = false"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'COMMON.SAVE' | translate"
            icon="pi pi-check"
            (click)="saveCollector()"
            [loading]="saving"
          ></p-button>
        </ng-template>
      </p-dialog>

      <!-- Submission Dialog -->
      <p-dialog
        [(visible)]="submissionDialog"
        [header]="'COLLECTION.NEW_SUBMISSION' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '800px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'COLLECTION.COLLECTOR' | translate }} *</label>
              <p-select
                [options]="collectorOptions"
                [(ngModel)]="submissionForm.collectorId"
                [placeholder]="'COLLECTION.SELECT_COLLECTOR' | translate"
                class="w-full"
                optionLabel="label"
                optionValue="value"
                required
              ></p-select>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'COLLECTION.DATE' | translate }} *</label>
              <p-datepicker [(ngModel)]="submissionForm.submissionDate" [showIcon]="true" dateFormat="yy-mm-dd" class="w-full"></p-datepicker>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'COLLECTION.REVENUE_TYPE' | translate }}</label>
              <p-select
                [options]="revenueTypeOptions"
                [(ngModel)]="submissionForm.revenueType"
                [placeholder]="'COLLECTION.SELECT_TYPE' | translate"
                class="w-full"
                optionLabel="label"
                optionValue="value"
              ></p-select>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'COLLECTION.TOTAL_AMOUNT' | translate }} *</label>
              <p-inputNumber
                [(ngModel)]="submissionForm.totalAmount"
                [showButtons]="true"
                [min]="0"
                
                class="w-full"
                required
              ></p-inputNumber>
            </div>
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'COLLECTION.NOTES' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="submissionForm.notes" rows="3" class="w-full"></textarea>
          </div>
          <div>
            <label class="mb-2 text-sm font-medium block">{{ 'COLLECTION.DETAILS' | translate }}</label>
            <p-table [value]="submissionForm.details" styleClass="p-datatable-sm">
              <ng-template pTemplate="header">
                <tr>
                  <th style="width: 120px">{{ 'COLLECTION.AMOUNT' | translate }}</th>
                  <th>{{ 'COLLECTION.DESCRIPTION' | translate }}</th>
                  <th style="width: 80px">{{ 'COLLECTION.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-detail let-i="rowIndex">
                <tr>
                  <td>
                    <p-inputNumber
                      [(ngModel)]="detail.amount"
                      [showButtons]="true"
                      [min]="0"
                      
                      class="w-full"
                    ></p-inputNumber>
                  </td>
                  <td>
                    <input pInputText [(ngModel)]="detail.description" class="w-full" />
                  </td>
                  <td>
                    <p-button
                      icon="pi pi-trash"
                      styleClass="p-button-text p-button-sm p-button-danger"
                      (click)="removeSubmissionDetail(i)"
                    ></p-button>
                  </td>
                </tr>
              </ng-template>
            </p-table>
            <p-button
              [label]="'COLLECTION.ADD_DETAIL' | translate"
              icon="pi pi-plus"
              (click)="addSubmissionDetail()"
              styleClass="p-button-secondary mt-2"
            ></p-button>
          </div>
        </div>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="submissionDialog = false"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'COMMON.SAVE' | translate"
            icon="pi pi-check"
            (click)="saveSubmission()"
            [loading]="saving"
            [disabled]="!submissionForm.collectorId || !submissionForm.submissionDate || submissionForm.details.length === 0"
          ></p-button>
        </ng-template>
      </p-dialog>

      <!-- Deposit Dialog -->
      <p-dialog
        [(visible)]="depositDialog"
        [header]="'COLLECTION.NEW_DEPOSIT' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '600px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'COLLECTION.DATE' | translate }} *</label>
              <p-datepicker [(ngModel)]="depositForm.depositDate" [showIcon]="true" dateFormat="yy-mm-dd" class="w-full"></p-datepicker>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'COLLECTION.AMOUNT' | translate }} *</label>
              <p-inputNumber
                [(ngModel)]="depositForm.amount"
                [showButtons]="true"
                [min]="0"
                
                class="w-full"
                required
              ></p-inputNumber>
            </div>
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'COLLECTION.BANK_ACCOUNT' | translate }} *</label>
            <p-select
              [options]="bankAccountOptions"
              [(ngModel)]="depositForm.bankAccountId"
              [placeholder]="'COLLECTION.SELECT_BANK' | translate"
              [filter]="true"
              class="w-full"
              optionLabel="label"
              optionValue="value"
              required
            ></p-select>
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'COLLECTION.SLIP_NUMBER' | translate }}</label>
            <input pInputText [(ngModel)]="depositForm.depositSlipNumber" class="w-full" />
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'COLLECTION.NOTES' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="depositForm.notes" rows="3" class="w-full"></textarea>
          </div>
        </div>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="depositDialog = false"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'COMMON.SAVE' | translate"
            icon="pi pi-check"
            (click)="saveDeposit()"
            [loading]="saving"
            [disabled]="!depositForm.depositDate || !depositForm.bankAccountId || !depositForm.amount"
          ></p-button>
        </ng-template>
      </p-dialog>
    </div>
  `,
})
export class CollectionCashManagementComponent implements OnInit {
  @ViewChild('collectorsTable') collectorsTable!: BaseTableComponent;
  @ViewChild('submissionsTable') submissionsTable!: BaseTableComponent;
  @ViewChild('depositsTable') depositsTable!: BaseTableComponent;

  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  // Data
  collectors: any[] | null = null;
  submissions: any[] | null = null;
  deposits: any[] | null = null;

  // Filters
  submissionDateFrom: Date | null = null;
  submissionDateTo: Date | null = null;
  depositDateFrom: Date | null = null;
  depositDateTo: Date | null = null;

  // Options
  collectorOptions: Array<{ label: string; value: string }> = [];
  bankAccountOptions: Array<{ label: string; value: string }> = [];
  revenueTypeOptions = [
    { label: 'Billing', value: 'billing' },
    { label: 'Prepaid', value: 'prepaid' },
    { label: 'Subsidy', value: 'subsidy' },
  ];

  // Loading states
  saving = false;

  collectorsTableConfig!: BaseTableConfig;
  submissionsTableConfig!: BaseTableConfig;
  depositsTableConfig!: BaseTableConfig;

  // Dialogs
  collectorDialog = false;
  submissionDialog = false;
  depositDialog = false;

  // Forms
  editingCollector: any = null;
  collectorForm = {
    code: '',
    name: '',
    phone: '',
    assignedArea: '',
    isActive: true,
  };

  submissionForm = {
    collectorId: '',
    submissionDate: new Date(),
    totalAmount: 0,
    revenueType: 'billing' as 'billing' | 'prepaid' | 'subsidy' | undefined,
    notes: '',
    details: [{ amount: 0, description: '' }],
  };

  depositForm = {
    depositDate: new Date(),
    bankAccountId: '',
    amount: 0,
    depositSlipNumber: '',
    notes: '',
  };

  businessId: string | null = null;
  branchId: string | null = null;
  private orgService = inject(OrganizationService);
  private contextService = inject(ContextService);

  async ngOnInit() {
    // Get business ID from organization service
    this.orgService.getMyBusiness().subscribe({
      next: (business) => {
        if (business?.id) {
          this.businessId = business.id;
          this.branchId = this.contextService.getCurrentBranchId();
          this.initializeTableConfigs();
          this.loadBankAccounts(this.businessId!);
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
    
    // Subscribe to context changes
    this.contextService.context$.subscribe(context => {
      this.branchId = context.branch?.id || null;
      if (this.businessId) {
        this.collectorsTable?.reload();
        this.submissionsTable?.reload();
        this.submissionsTable?.reload();
      }
    });
  }

  initializeTableConfigs() {
    // Collectors table config
    this.collectorsTableConfig = {
      header: {
        icon: 'pi pi-users',
        title: 'COLLECTION.COLLECTORS',
        subtitle: '',
        addButton: {
          label: 'COLLECTION.NEW_COLLECTOR',
          handler: () => this.openCollectorDialog(),
        },
      },
      columns: [
        {
          field: 'code',
          header: 'COLLECTION.CODE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'name',
          header: 'COLLECTION.NAME',
          type: 'text',
          sortable: true,
        },
        {
          field: 'phone',
          header: 'COLLECTION.PHONE',
          type: 'text',
          sortable: false,
        },
        {
          field: 'assignedArea',
          header: 'COLLECTION.AREA',
          type: 'text',
          sortable: false,
        },
        {
          field: 'submissions',
          header: 'COLLECTION.SUBMISSIONS',
          type: 'custom',
          sortable: false,
          template: (row: any) => (row._count?.submissions || 0).toString(),
        },
        {
          field: 'isActive',
          header: 'COLLECTION.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => value ? 'success' : 'secondary',
        },
      ],
      filters: [],
      actions: [
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'COLLECTION.EDIT',
          handler: (row: any) => this.editCollector(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'COLLECTION.DELETE',
          handler: (row: any) => this.deleteCollector(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const result = await this.trpc.client.collectionCash.collectors.findAll.query({
            branchId: this.branchId || undefined,
            isActive: params.isActive !== undefined ? params.isActive : undefined,
          });
          this.collectors = Array.isArray(result) ? result : (result?.items || result || []);
          this.collectorOptions = (this.collectors || []).map((c) => ({
            label: `${c.code} - ${c.name}`,
            value: c.id,
          }));
          this.cdr.detectChanges();
          return {
            items: this.collectors || [],
            total: Array.isArray(result) ? result.length : (result?.total || (this.collectors?.length || 0)),
          };
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ERROR'),
            detail: error.message,
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'COLLECTION.NO_COLLECTORS',
    };

    // Submissions table config
    this.submissionsTableConfig = {
      header: {
        icon: 'pi pi-file',
        title: 'COLLECTION.SUBMISSIONS',
        subtitle: '',
        addButton: {
          label: 'COLLECTION.NEW_SUBMISSION',
          handler: () => this.openSubmissionDialog(),
        },
      },
      columns: [
        {
          field: 'submissionNumber',
          header: 'COLLECTION.SUBMISSION_NUMBER',
          type: 'text',
          sortable: true,
        },
        {
          field: 'submissionDate',
          header: 'COLLECTION.DATE',
          type: 'date',
          sortable: true,
        },
        {
          field: 'collector',
          header: 'COLLECTION.COLLECTOR',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.collector?.name || '-',
        },
        {
          field: 'totalAmount',
          header: 'COLLECTION.AMOUNT',
          type: 'number',
          sortable: true,
        },
        {
          field: 'invoicesCount',
          header: 'COLLECTION.INVOICES',
          type: 'number',
          sortable: false,
        },
        {
          field: 'status',
          header: 'COLLECTION.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              pending: 'warn',
              received: 'info',
              processed: 'success',
            };
            return map[value] || 'secondary';
          },
        },
      ],
      filters: [
        {
          field: 'dateFrom',
          type: 'date',
          label: 'COLLECTION.DATE_FROM',
          placeholder: 'COLLECTION.DATE_FROM',
        },
        {
          field: 'dateTo',
          type: 'date',
          label: 'COLLECTION.DATE_TO',
          placeholder: 'COLLECTION.DATE_TO',
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'COLLECTION.VIEW',
          handler: (row: any) => this.viewSubmission(row),
        },
        {
          type: 'custom',
          icon: 'pi pi-check',
          severity: 'success',
          tooltip: 'COLLECTION.RECEIVE',
          visible: (row: any) => row.status === 'pending',
          handler: (row: any) => this.receiveSubmission(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const result = await this.trpc.client.collectionCash.submissions.findAll.query({
            branchId: this.branchId || undefined,
            collectorId: params.collectorId || undefined,
            status: params.status || undefined,
            dateFrom: params.dateFrom || undefined,
            dateTo: params.dateTo || undefined,
          });
          this.submissions = Array.isArray(result) ? result : (result?.items || result || []);
          this.cdr.detectChanges();
          return {
            items: this.submissions || [],
            total: Array.isArray(result) ? result.length : (result?.total || (this.submissions?.length || 0)),
          };
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ERROR'),
            detail: error.message,
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'COLLECTION.NO_SUBMISSIONS',
    };

    // Deposits table config
    this.depositsTableConfig = {
      header: {
        icon: 'pi pi-money-bill',
        title: 'COLLECTION.DEPOSITS',
        subtitle: '',
        addButton: {
          label: 'COLLECTION.NEW_DEPOSIT',
          handler: () => this.openDepositDialog(),
        },
      },
      columns: [
        {
          field: 'depositDate',
          header: 'COLLECTION.DATE',
          type: 'date',
          sortable: true,
        },
        {
          field: 'bankAccount',
          header: 'COLLECTION.BANK_ACCOUNT',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.bankAccount?.name || '-',
        },
        {
          field: 'amount',
          header: 'COLLECTION.AMOUNT',
          type: 'number',
          sortable: true,
        },
        {
          field: 'depositSlipNumber',
          header: 'COLLECTION.SLIP_NUMBER',
          type: 'text',
          sortable: false,
        },
        {
          field: 'confirmed',
          header: 'COLLECTION.CONFIRMED',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => value ? 'success' : 'warn',
        },
      ],
      filters: [
        {
          field: 'dateFrom',
          type: 'date',
          label: 'COLLECTION.DATE_FROM',
          placeholder: 'COLLECTION.DATE_FROM',
        },
        {
          field: 'dateTo',
          type: 'date',
          label: 'COLLECTION.DATE_TO',
          placeholder: 'COLLECTION.DATE_TO',
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'COLLECTION.VIEW',
          handler: (row: any) => this.viewDeposit(row),
        },
        {
          type: 'custom',
          icon: 'pi pi-check',
          severity: 'success',
          tooltip: 'COLLECTION.CONFIRM',
          visible: (row: any) => !row.confirmed,
          handler: (row: any) => this.confirmDeposit(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const result = await this.trpc.client.collectionCash.deposits.findAll.query({
            confirmed: params.confirmed !== undefined ? params.confirmed : undefined,
            dateFrom: params.dateFrom || undefined,
            dateTo: params.dateTo || undefined,
          });
          this.deposits = Array.isArray(result) ? result : (result?.items || result || []);
          this.cdr.detectChanges();
          return {
            items: this.deposits || [],
            total: Array.isArray(result) ? result.length : (result?.total || (this.deposits?.length || 0)),
          };
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ERROR'),
            detail: error.message,
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'COLLECTION.NO_DEPOSITS',
    };
    this.cdr.detectChanges();
  }

  async loadBankAccounts(businessId?: string) {
    // Bank accounts don't need businessId filter
    try {
      const accounts = await this.trpc.client.accounting.findAllAccounts.query();
      this.bankAccountOptions = (accounts as any[])
        .filter((acc) => acc.isClearingAccount && acc.name.includes('بنك'))
        .map((acc) => ({
          label: `${acc.code} - ${acc.name}`,
          value: acc.id,
        }));
    } catch (error: any) {
      console.error('Failed to load bank accounts:', error);
    }
  }

  openCollectorDialog() {
    this.editingCollector = null;
    this.collectorForm = {
      code: '',
      name: '',
      phone: '',
      assignedArea: '',
      isActive: true,
    };
    this.collectorDialog = true;
  }

  editCollector(collector: any) {
    this.editingCollector = collector;
    this.collectorForm = {
      code: collector.code,
      name: collector.name,
      phone: collector.phone || '',
      assignedArea: collector.assignedArea || '',
      isActive: collector.isActive,
    };
    this.collectorDialog = true;
  }

  async saveCollector() {
    if (!this.collectorForm.code || !this.collectorForm.name) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('COLLECTION.REQUIRED_FIELDS'),
      });
      return;
    }

    this.saving = true;
    try {
      // businessId already defined in component

      if (this.editingCollector) {
        await this.trpc.client.collectionCash.collectors.update.mutate({
          id: this.editingCollector.id,
          data: {
            name: this.collectorForm.name,
            phone: this.collectorForm.phone,
            assignedArea: this.collectorForm.assignedArea,
            isActive: this.collectorForm.isActive,
          },
        });
      } else {
        if (!this.businessId) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ERROR'),
            detail: this.translate.instant('ORGANIZATION.NO_BUSINESS'),
          });
          return;
        }
        await this.trpc.client.collectionCash.collectors.create.mutate({
          branchId: this.branchId || undefined,
          code: this.collectorForm.code,
          name: this.collectorForm.name,
          phone: this.collectorForm.phone,
          assignedArea: this.collectorForm.assignedArea,
        });
      }

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('COLLECTION.COLLECTOR_SAVED'),
      });

      this.collectorDialog = false;
      if (this.businessId) {
        this.collectorsTable?.reload();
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

  async deleteCollector(collector: any) {
    if (!confirm(this.translate.instant('COLLECTION.CONFIRM_DELETE_COLLECTOR'))) {
      return;
    }

    try {
      await this.trpc.client.collectionCash.collectors.delete.mutate({ id: collector.id });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('COLLECTION.COLLECTOR_DELETED'),
      });
      if (this.businessId) {
        this.collectorsTable?.reload();
      }
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    }
  }

  openSubmissionDialog() {
    this.submissionForm = {
      collectorId: '',
      submissionDate: new Date(),
      totalAmount: 0,
      revenueType: 'billing',
      notes: '',
      details: [{ amount: 0, description: '' }],
    };
    this.submissionDialog = true;
  }

  addSubmissionDetail() {
    this.submissionForm.details.push({ amount: 0, description: '' });
    this.calculateSubmissionTotal();
  }

  removeSubmissionDetail(index: number) {
    this.submissionForm.details.splice(index, 1);
    this.calculateSubmissionTotal();
  }

  calculateSubmissionTotal() {
    this.submissionForm.totalAmount = this.submissionForm.details.reduce(
      (sum, detail) => sum + Number(detail.amount || 0),
      0
    );
  }

  async saveSubmission() {
    if (!this.submissionForm.collectorId || this.submissionForm.details.length === 0) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('COLLECTION.REQUIRED_FIELDS'),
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
      await this.trpc.client.collectionCash.submissions.create.mutate({
        branchId: this.branchId || undefined,
        collectorId: this.submissionForm.collectorId,
        submissionDate: this.submissionForm.submissionDate,
        totalAmount: this.submissionForm.totalAmount,
        revenueType: this.submissionForm.revenueType,
        details: this.submissionForm.details.map((d) => ({
          amount: Number(d.amount),
          description: d.description,
        })),
        notes: this.submissionForm.notes,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('COLLECTION.SUBMISSION_SAVED'),
      });

      this.submissionDialog = false;
      this.submissionsTable?.reload();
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

  async receiveSubmission(submission: any) {
    if (!confirm(this.translate.instant('COLLECTION.CONFIRM_RECEIVE'))) {
      return;
    }

    try {
      const receivedBy = 'current-user-id'; // TODO: Get from auth/service
      await this.trpc.client.collectionCash.submissions.receive.mutate({
        id: submission.id,
        receivedBy,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('COLLECTION.SUBMISSION_RECEIVED'),
      });

      if (this.businessId) {
        this.submissionsTable?.reload();
      }
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    }
  }

  viewSubmission(submission: any) {
    // TODO: Open detail dialog
    console.log('View submission:', submission);
  }

  openDepositDialog() {
    this.depositForm = {
      depositDate: new Date(),
      bankAccountId: '',
      amount: 0,
      depositSlipNumber: '',
      notes: '',
    };
    this.depositDialog = true;
  }

  async saveDeposit() {
    if (!this.depositForm.depositDate || !this.depositForm.bankAccountId || !this.depositForm.amount) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('COLLECTION.REQUIRED_FIELDS'),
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
      const depositedBy = 'current-user-id'; // TODO: Get from auth/service

      await this.trpc.client.collectionCash.deposits.create.mutate({
        depositDate: this.depositForm.depositDate,
        bankAccountId: this.depositForm.bankAccountId,
        amount: this.depositForm.amount,
        depositSlipNumber: this.depositForm.depositSlipNumber,
        depositedBy,
        notes: this.depositForm.notes,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('COLLECTION.DEPOSIT_SAVED'),
      });

      this.depositDialog = false;
      this.depositsTable?.reload();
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

  async confirmDeposit(deposit: any) {
    if (!confirm(this.translate.instant('COLLECTION.CONFIRM_DEPOSIT'))) {
      return;
    }

    try {
      const confirmedBy = 'current-user-id'; // TODO: Get from auth/service
      await this.trpc.client.collectionCash.deposits.confirm.mutate({
        id: deposit.id,
        confirmedBy,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('COLLECTION.DEPOSIT_CONFIRMED'),
      });

      if (this.businessId) {
        this.depositsTable?.reload();
      }
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    }
  }

  viewDeposit(deposit: any) {
    // TODO: Open detail dialog
    console.log('View deposit:', deposit);
  }
}

