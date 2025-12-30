import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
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
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">{{ 'COLLECTION.TITLE' | translate }}</h2>
      </div>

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

            <p-table [value]="collectors || []" styleClass="p-datatable-sm" [loading]="loadingCollectors">
              <ng-template pTemplate="header">
                <tr>
                  <th style="width: 100px">{{ 'COLLECTION.CODE' | translate }}</th>
                  <th>{{ 'COLLECTION.NAME' | translate }}</th>
                  <th>{{ 'COLLECTION.PHONE' | translate }}</th>
                  <th>{{ 'COLLECTION.AREA' | translate }}</th>
                  <th>{{ 'COLLECTION.SUBMISSIONS' | translate }}</th>
                  <th>{{ 'COLLECTION.STATUS' | translate }}</th>
                  <th style="width: 150px">{{ 'COLLECTION.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-collector>
                <tr>
                  <td class="font-mono text-sm">{{ collector.code }}</td>
                  <td class="font-semibold">{{ collector.name }}</td>
                  <td>{{ collector.phone || '-' }}</td>
                  <td>{{ collector.assignedArea || '-' }}</td>
                  <td>{{ collector._count?.submissions || 0 }}</td>
                  <td>
                    <span
                      [class]="
                        'px-2 py-1 rounded text-xs font-semibold ' +
                        (collector.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800')
                      "
                    >
                      {{ collector.isActive ? ('COLLECTION.ACTIVE' | translate) : ('COLLECTION.INACTIVE' | translate) }}
                    </span>
                  </td>
                  <td>
                    <div class="flex gap-2">
                      <p-button
                        icon="pi pi-pencil"
                        styleClass="p-button-text p-button-sm"
                        (click)="editCollector(collector)"
                      ></p-button>
                      <p-button
                        icon="pi pi-trash"
                        styleClass="p-button-text p-button-sm p-button-danger"
                        (click)="deleteCollector(collector)"
                      ></p-button>
                    </div>
                  </td>
                </tr>
              </ng-template>
            </p-table>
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
                  (click)="loadSubmissions()"
                ></p-button>
              </div>
              <p-button
                [label]="'COLLECTION.NEW_SUBMISSION' | translate"
                icon="pi pi-plus"
                (click)="openSubmissionDialog()"
              ></p-button>
            </div>

            <p-table [value]="submissions || []" styleClass="p-datatable-sm" [loading]="loadingSubmissions">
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
            </p-table>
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
                  (click)="loadDeposits()"
                ></p-button>
              </div>
              <p-button
                [label]="'COLLECTION.NEW_DEPOSIT' | translate"
                icon="pi pi-plus"
                (click)="openDepositDialog()"
              ></p-button>
            </div>

            <p-table [value]="deposits || []" styleClass="p-datatable-sm" [loading]="loadingDeposits">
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
            </p-table>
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
  loadingCollectors = false;
  loadingSubmissions = false;
  loadingDeposits = false;
  saving = false;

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
          Promise.all([
            this.loadCollectors(this.businessId!),
            this.loadSubmissions(this.businessId!),
            this.loadDeposits(this.businessId!),
            this.loadBankAccounts(this.businessId!),
          ]);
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
        this.loadCollectors(this.businessId);
        this.loadSubmissions(this.businessId);
      }
    });
  }

  async loadCollectors(businessId?: string) {
    if (!businessId && !this.businessId) return;
    const id = businessId || this.businessId!;
    this.loadingCollectors = true;
    try {
      this.collectors = await this.trpc.client.collectionCash.collectors.findAll.query({
        branchId: this.branchId || undefined,
      });
      this.collectorOptions = (this.collectors || []).map((c) => ({
        label: `${c.code} - ${c.name}`,
        value: c.id,
      }));
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loadingCollectors = false;
      this.cdr.detectChanges();
    }
  }

  async loadSubmissions(businessId?: string) {
    if (!businessId && !this.businessId) return;
    const id = businessId || this.businessId!;
    this.loadingSubmissions = true;
    try {
      this.submissions = await this.trpc.client.collectionCash.submissions.findAll.query({
        branchId: this.branchId || undefined,
        dateFrom: this.submissionDateFrom || undefined,
        dateTo: this.submissionDateTo || undefined,
      });
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loadingSubmissions = false;
      this.cdr.detectChanges();
    }
  }

  async loadDeposits(businessId?: string) {
    if (!businessId && !this.businessId) return;
    const id = businessId || this.businessId!;
    this.loadingDeposits = true;
    try {
      this.deposits = await this.trpc.client.collectionCash.deposits.findAll.query({
        dateFrom: this.depositDateFrom || undefined,
        dateTo: this.depositDateTo || undefined,
      });
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loadingDeposits = false;
      this.cdr.detectChanges();
    }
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
        await this.loadCollectors(this.businessId);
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
        await this.loadCollectors(this.businessId);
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
      await this.loadSubmissions(this.businessId);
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
        await this.loadSubmissions(this.businessId);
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
      await this.loadDeposits(this.businessId);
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
        await this.loadDeposits(this.businessId);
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

