import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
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
import { FileUploadModule } from 'primeng/fileupload';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { OrganizationService } from '../../../../core/organization/organization.service';
import { ContextService } from '../../../../core/services/context.service';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-financial-custody-management',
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
    FileUploadModule,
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
          <p-tab value="0">{{ 'CUSTODY.ALL_CUSTODIES' | translate }}</p-tab>
          <p-tab value="1">{{ 'CUSTODY.OPEN_CUSTODIES' | translate }}</p-tab>
        </p-tablist>
        <p-tabpanels>
          <!-- All Custodies Tab -->
          <p-tabpanel value="0">
            <div class="mb-4 flex gap-2">
              <p-select
                [options]="statusOptions"
                [(ngModel)]="selectedStatus"
                [placeholder]="'CUSTODY.FILTER_BY_STATUS' | translate"
                [showClear]="true"
                (selectionChange)="allCustodiesTable?.reload()"
              ></p-select>
              <p-select
                [options]="typeOptions"
                [(ngModel)]="selectedType"
                [placeholder]="'CUSTODY.FILTER_BY_TYPE' | translate"
                [showClear]="true"
                (selectionChange)="allCustodiesTable?.reload()"
              ></p-select>
              <p-datepicker
                [(ngModel)]="dateFrom"
                [showIcon]="true"
                dateFormat="yy-mm-dd"
                [placeholder]="'CUSTODY.DATE_FROM' | translate"
                (dateChange)="allCustodiesTable?.reload()"
              ></p-datepicker>
              <p-datepicker
                [(ngModel)]="dateTo"
                [showIcon]="true"
                dateFormat="yy-mm-dd"
                [placeholder]="'CUSTODY.DATE_TO' | translate"
                (dateChange)="allCustodiesTable?.reload()"
              ></p-datepicker>
            </div>

            <app-base-table #allCustodiesTable [config]="allCustodiesTableConfig"></app-base-table>
          </p-tabpanel>

          <!-- Open Custodies Tab -->
          <p-tabpanel value="1">
            <div class="mb-4 flex gap-2">
              <p-button
                [label]="'CUSTODY.SHOW_OVERDUE' | translate"
                icon="pi pi-exclamation-triangle"
                (click)="showOverdue = true; openCustodiesTable?.reload()"
                [outlined]="!showOverdue"
              ></p-button>
              <p-button
                [label]="'CUSTODY.SHOW_ALL' | translate"
                icon="pi pi-list"
                (click)="showOverdue = false; openCustodiesTable?.reload()"
                [outlined]="showOverdue"
              ></p-button>
            </div>

            <app-base-table #openCustodiesTable [config]="openCustodiesTableConfig"></app-base-table>
          </p-tabpanel>
        </p-tabpanels>
      </p-tabs>

      <!-- Custody Request Dialog -->
      <p-dialog
        [(visible)]="custodyDialog"
        [header]="'CUSTODY.NEW_CUSTODY' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '800px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.TYPE' | translate }} *</label>
              <p-select
                [options]="typeOptions"
                [(ngModel)]="custodyForm.custodyType"
                [placeholder]="'CUSTODY.SELECT_TYPE' | translate"
                class="w-full"
                optionLabel="label"
                optionValue="value"
                required
              ></p-select>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.EMPLOYEE_NAME' | translate }} *</label>
              <input pInputText [(ngModel)]="custodyForm.employeeName" class="w-full" required />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.REQUEST_DATE' | translate }} *</label>
              <p-datepicker [(ngModel)]="custodyForm.requestDate" [showIcon]="true" dateFormat="yy-mm-dd" class="w-full"></p-datepicker>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.EXPECTED_SETTLEMENT_DATE' | translate }}</label>
              <p-datepicker
                [(ngModel)]="custodyForm.expectedSettlementDate"
                [showIcon]="true"
                dateFormat="yy-mm-dd"
                class="w-full"
              ></p-datepicker>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.REQUESTED_AMOUNT' | translate }} *</label>
              <p-inputNumber
                [(ngModel)]="custodyForm.requestedAmount"
                [showButtons]="true"
                [min]="0"
                
                class="w-full"
                required
              ></p-inputNumber>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.CURRENCY' | translate }}</label>
              <p-select
                [options]="currencyOptions"
                [(ngModel)]="custodyForm.currency"
                class="w-full"
                optionLabel="label"
                optionValue="value"
              ></p-select>
            </div>
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.PURPOSE' | translate }} *</label>
            <textarea pInputTextarea [(ngModel)]="custodyForm.purpose" rows="3" class="w-full" required></textarea>
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.NOTES' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="custodyForm.notes" rows="2" class="w-full"></textarea>
          </div>
        </div>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="custodyDialog = false"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'COMMON.SAVE' | translate"
            icon="pi pi-check"
            (click)="saveCustody()"
            [loading]="saving"
            [disabled]="!custodyForm.custodyType || !custodyForm.employeeName || !custodyForm.requestedAmount || !custodyForm.purpose"
          ></p-button>
        </ng-template>
      </p-dialog>

      <!-- Settlement Dialog -->
      <p-dialog
        [(visible)]="settlementDialog"
        [header]="'CUSTODY.SETTLE_CUSTODY' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '1000px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div *ngIf="selectedCustody" class="space-y-4">
          <!-- Custody Info -->
          <div class="bg-surface-50 p-4 rounded-lg">
            <div class="grid grid-cols-3 gap-4">
              <div>
                <label class="text-sm font-medium text-gray-600">{{ 'CUSTODY.NUMBER' | translate }}</label>
                <div class="font-mono font-semibold">{{ selectedCustody.custodyNumber }}</div>
              </div>
              <div>
                <label class="text-sm font-medium text-gray-600">{{ 'CUSTODY.EMPLOYEE' | translate }}</label>
                <div class="font-semibold">{{ selectedCustody.employeeName }}</div>
              </div>
              <div>
                <label class="text-sm font-medium text-gray-600">{{ 'CUSTODY.APPROVED_AMOUNT' | translate }}</label>
                <div class="font-mono font-semibold text-lg">
                  {{ (selectedCustody.approvedAmount || selectedCustody.requestedAmount) | number: '1.2-2' }}
                </div>
              </div>
            </div>
          </div>

          <!-- Settlement Amounts -->
          <div class="grid grid-cols-3 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.SPENT_AMOUNT' | translate }} *</label>
              <p-inputNumber
                [(ngModel)]="settlementForm.spentAmount"
                [showButtons]="true"
                [min]="0"
                
                class="w-full"
                (onInput)="calculateSettlement()"
                required
              ></p-inputNumber>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.RETURNED_AMOUNT' | translate }} *</label>
              <p-inputNumber
                [(ngModel)]="settlementForm.returnedAmount"
                [showButtons]="true"
                [min]="0"
                
                class="w-full"
                (onInput)="calculateSettlement()"
                required
              ></p-inputNumber>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.DEDUCTED_AMOUNT' | translate }}</label>
              <p-inputNumber
                [(ngModel)]="settlementForm.deductedAmount"
                [showButtons]="true"
                [min]="0"
                
                class="w-full"
                (onInput)="calculateSettlement()"
              ></p-inputNumber>
            </div>
          </div>

          <div
            *ngIf="!isSettlementBalanced"
            class="bg-red-50 border border-red-200 rounded p-3 text-red-800 font-semibold"
          >
            {{ 'CUSTODY.SETTLEMENT_NOT_BALANCED' | translate }}:
            {{ settlementDifference | number: '1.2-2' }}
          </div>
          <div
            *ngIf="isSettlementBalanced"
            class="bg-green-50 border border-green-200 rounded p-3 text-green-800 font-semibold"
          >
            ✓ {{ 'CUSTODY.SETTLEMENT_BALANCED' | translate }}
          </div>

          <!-- Settlement Documents -->
          <div>
            <label class="mb-2 text-sm font-medium block">{{ 'CUSTODY.SETTLEMENT_DOCUMENTS' | translate }}</label>
            <p-table [value]="settlementForm.documents" styleClass="p-datatable-sm">
              <ng-template pTemplate="header">
                <tr>
                  <th style="width: 120px">{{ 'CUSTODY.DOC_TYPE' | translate }}</th>
                  <th style="width: 100px">{{ 'CUSTODY.DOC_DATE' | translate }}</th>
                  <th>{{ 'CUSTODY.VENDOR' | translate }}</th>
                  <th class="text-right" style="width: 120px">{{ 'CUSTODY.AMOUNT' | translate }}</th>
                  <th style="width: 80px">{{ 'CUSTODY.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-doc let-i="rowIndex">
                <tr>
                  <td>
                    <span class="px-2 py-1 rounded text-xs font-semibold bg-blue-100 text-blue-800">
                      {{ 'CUSTODY.DOC_TYPE_VALUES.' + doc.documentType.toUpperCase() | translate }}
                    </span>
                  </td>
                  <td>{{ doc.documentDate | date: 'shortDate' }}</td>
                  <td>{{ doc.vendorName || '-' }}</td>
                  <td class="text-right font-mono">{{ doc.totalAmount | number: '1.2-2' }}</td>
                  <td>
                    <p-button
                      icon="pi pi-trash"
                      styleClass="p-button-text p-button-sm p-button-danger"
                      (click)="removeDocument(i)"
                    ></p-button>
                  </td>
                </tr>
              </ng-template>
            </p-table>
            <p-button
              [label]="'CUSTODY.ADD_DOCUMENT' | translate"
              icon="pi pi-plus"
              (click)="openDocumentDialog()"
              styleClass="p-button-secondary mt-2"
            ></p-button>
          </div>

          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.NOTES' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="settlementForm.notes" rows="2" class="w-full"></textarea>
          </div>
        </div>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="settlementDialog = false"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'CUSTODY.SETTLE' | translate"
            icon="pi pi-check"
            (click)="saveSettlement()"
            [loading]="saving"
            [disabled]="!isSettlementBalanced"
          ></p-button>
        </ng-template>
      </p-dialog>

      <!-- Document Dialog -->
      <p-dialog
        [(visible)]="documentDialog"
        [header]="'CUSTODY.ADD_DOCUMENT' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '700px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.DOC_TYPE' | translate }} *</label>
              <p-select
                [options]="documentTypeOptions"
                [(ngModel)]="documentForm.documentType"
                [placeholder]="'CUSTODY.SELECT_DOC_TYPE' | translate"
                class="w-full"
                optionLabel="label"
                optionValue="value"
                required
              ></p-select>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.DOC_DATE' | translate }} *</label>
              <p-datepicker [(ngModel)]="documentForm.documentDate" [showIcon]="true" dateFormat="yy-mm-dd" class="w-full"></p-datepicker>
            </div>
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.DOC_NUMBER' | translate }}</label>
            <input pInputText [(ngModel)]="documentForm.documentNumber" class="w-full" />
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.VENDOR' | translate }}</label>
            <input pInputText [(ngModel)]="documentForm.vendorName" class="w-full" />
          </div>
          <div class="grid grid-cols-3 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.AMOUNT' | translate }} *</label>
              <p-inputNumber
                [(ngModel)]="documentForm.amount"
                [showButtons]="true"
                [min]="0"
                
                class="w-full"
                (onInput)="calculateDocumentTotal()"
                required
              ></p-inputNumber>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.VAT' | translate }}</label>
              <p-inputNumber
                [(ngModel)]="documentForm.vatAmount"
                [showButtons]="true"
                [min]="0"
                
                class="w-full"
                (onInput)="calculateDocumentTotal()"
              ></p-inputNumber>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.TOTAL' | translate }}</label>
              <p-inputNumber
                [(ngModel)]="documentForm.totalAmount"
                [showButtons]="true"
                [min]="0"
                
                class="w-full"
                [readonly]="true"
              ></p-inputNumber>
            </div>
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'CUSTODY.DESCRIPTION' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="documentForm.description" rows="2" class="w-full"></textarea>
          </div>
        </div>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="documentDialog = false"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'COMMON.ADD' | translate"
            icon="pi pi-check"
            (click)="addDocument()"
            [disabled]="!documentForm.documentType || !documentForm.documentDate || !documentForm.amount"
          ></p-button>
        </ng-template>
      </p-dialog>
    </div>
  `,
})
export class FinancialCustodyManagementComponent implements OnInit {
  @ViewChild('allCustodiesTable') allCustodiesTable!: BaseTableComponent;
  @ViewChild('openCustodiesTable') openCustodiesTable!: BaseTableComponent;

  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  // Data
  custodies: any[] | null = null;
  openCustodies: any[] | null = null;
  selectedCustody: any = null;
  
  // Table configs
  allCustodiesTableConfig!: BaseTableConfig;
  openCustodiesTableConfig!: BaseTableConfig;

  // Filters
  selectedStatus: string = '';
  selectedType: string = '';
  dateFrom: Date | null = null;
  dateTo: Date | null = null;
  showOverdue = false;

  // Options
  statusOptions = [
    { label: 'Pending', value: 'pending' },
    { label: 'Approved', value: 'approved' },
    { label: 'Issued', value: 'issued' },
    { label: 'Settled', value: 'settled' },
    { label: 'Rejected', value: 'rejected' },
  ];

  typeOptions = [
    { label: 'Travel', value: 'travel' },
    { label: 'Petty Cash', value: 'petty_cash' },
    { label: 'Purchase', value: 'purchase' },
    { label: 'Project', value: 'project' },
    { label: 'Salary Advance', value: 'salary_advance' },
  ];

  currencyOptions = [
    { label: 'YER', value: 'YER' },
    { label: 'SAR', value: 'SAR' },
    { label: 'USD', value: 'USD' },
  ];

  documentTypeOptions = [
    { label: 'Invoice', value: 'invoice' },
    { label: 'Receipt', value: 'receipt' },
    { label: 'Ticket', value: 'ticket' },
    { label: 'Hotel Bill', value: 'hotel_bill' },
    { label: 'Fuel Receipt', value: 'fuel_receipt' },
    { label: 'Other', value: 'other' },
  ];

  // Loading states
  loading = false;
  loadingOpen = false;
  saving = false;

  // Dialogs
  custodyDialog = false;
  settlementDialog = false;
  documentDialog = false;

  // Forms
  custodyForm = {
    custodyType: '',
    employeeName: '',
    requestedAmount: 0,
    currency: 'YER',
    requestDate: new Date(),
    expectedSettlementDate: null as Date | null,
    purpose: '',
    notes: '',
  };

  settlementForm = {
    spentAmount: 0,
    returnedAmount: 0,
    deductedAmount: 0,
    documents: [] as any[],
    notes: '',
  };

  documentForm = {
    documentType: '',
    documentNumber: '',
    documentDate: new Date(),
    vendorName: '',
    description: '',
    amount: 0,
    vatAmount: 0,
    totalAmount: 0,
  };

  get isSettlementBalanced() {
    if (!this.selectedCustody) return false;
    const approvedAmount = Number(this.selectedCustody.approvedAmount || this.selectedCustody.requestedAmount);
    const total = Number(this.settlementForm.spentAmount) + Number(this.settlementForm.returnedAmount) + Number(this.settlementForm.deductedAmount);
    return Math.abs(total - approvedAmount) < 0.01;
  }

  get settlementDifference() {
    if (!this.selectedCustody) return 0;
    const approvedAmount = Number(this.selectedCustody.approvedAmount || this.selectedCustody.requestedAmount);
    const total = Number(this.settlementForm.spentAmount) + Number(this.settlementForm.returnedAmount) + Number(this.settlementForm.deductedAmount);
    return total - approvedAmount;
  }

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
        this.allCustodiesTable?.reload();
      }
    });
  }

  initializeTableConfigs() {
    // All Custodies table config
    this.allCustodiesTableConfig = {
      header: {
        icon: 'pi pi-wallet',
        title: 'CUSTODY.ALL_CUSTODIES',
        subtitle: '',
        addButton: {
          label: 'CUSTODY.NEW_CUSTODY',
          handler: () => this.openCustodyDialog(),
        },
      },
      columns: [
        {
          field: 'custodyNumber',
          header: 'CUSTODY.NUMBER',
          type: 'text',
          sortable: true,
        },
        {
          field: 'requestDate',
          header: 'CUSTODY.DATE',
          type: 'date',
          sortable: true,
        },
        {
          field: 'employeeName',
          header: 'CUSTODY.EMPLOYEE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'custodyType',
          header: 'CUSTODY.TYPE',
          type: 'tag',
          sortable: false,
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              cash: 'info',
              invoice: 'warn',
              receipt: 'success',
              ticket: 'info',
              hotel_bill: 'warn',
              fuel_receipt: 'success',
              other: 'secondary',
            };
            return map[value] || 'secondary';
          },
        },
        {
          field: 'approvedAmount',
          header: 'CUSTODY.AMOUNT',
          type: 'number',
          sortable: true,
        },
        {
          field: 'spentAmount',
          header: 'CUSTODY.SPENT',
          type: 'number',
          sortable: true,
        },
        {
          field: 'returnedAmount',
          header: 'CUSTODY.RETURNED',
          type: 'number',
          sortable: true,
        },
        {
          field: 'status',
          header: 'CUSTODY.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              pending: 'warn',
              approved: 'info',
              issued: 'info',
              settled: 'success',
              rejected: 'danger',
            };
            return map[value] || 'secondary';
          },
        },
      ],
      filters: [
        {
          field: 'status',
          type: 'select',
          label: 'CUSTODY.STATUS',
          placeholder: 'CUSTODY.FILTER_BY_STATUS',
          options: this.statusOptions.map((o: any) => ({
            label: o.label,
            value: o.value,
          })),
        },
        {
          field: 'custodyType',
          type: 'select',
          label: 'CUSTODY.TYPE',
          placeholder: 'CUSTODY.FILTER_BY_TYPE',
          options: this.typeOptions.map((o: any) => ({
            label: o.label,
            value: o.value,
          })),
        },
        {
          field: 'dateFrom',
          type: 'date',
          label: 'CUSTODY.DATE_FROM',
          placeholder: 'CUSTODY.DATE_FROM',
        },
        {
          field: 'dateTo',
          type: 'date',
          label: 'CUSTODY.DATE_TO',
          placeholder: 'CUSTODY.DATE_TO',
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'CUSTODY.VIEW',
          handler: (row: any) => this.viewCustody(row),
        },
        {
          type: 'custom',
          icon: 'pi pi-check',
          severity: 'success',
          tooltip: 'CUSTODY.APPROVE',
          visible: (row: any) => row.status === 'pending',
          handler: (row: any) => this.approveCustody(row),
        },
        {
          type: 'custom',
          icon: 'pi pi-money-bill',
          severity: 'info',
          tooltip: 'CUSTODY.ISSUE',
          visible: (row: any) => row.status === 'approved',
          handler: (row: any) => this.issueCustody(row),
        },
        {
          type: 'custom',
          icon: 'pi pi-check-circle',
          severity: 'success',
          tooltip: 'CUSTODY.SETTLE',
          visible: (row: any) => row.status === 'issued',
          handler: (row: any) => this.openSettlementDialog(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const result = await this.trpc.client.financialCustody.findAll.query({
            branchId: this.branchId || undefined,
            status: params.status || undefined,
            custodyType: params.custodyType || undefined,
            dateFrom: params.dateFrom || undefined,
            dateTo: params.dateTo || undefined,
          });
          this.custodies = Array.isArray(result) ? result : (result?.items || result || []);
          this.cdr.detectChanges();
          return {
            items: this.custodies || [],
            total: Array.isArray(result) ? result.length : (result?.total || (this.custodies?.length || 0)),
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
      emptyMessage: 'CUSTODY.NO_CUSTODIES',
    };

    // Open Custodies table config
    this.openCustodiesTableConfig = {
      header: {
        icon: 'pi pi-clock',
        title: 'CUSTODY.OPEN_CUSTODIES',
        subtitle: '',
      },
      columns: [
        {
          field: 'custodyNumber',
          header: 'CUSTODY.NUMBER',
          type: 'text',
          sortable: true,
        },
        {
          field: 'employeeName',
          header: 'CUSTODY.EMPLOYEE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'custodyType',
          header: 'CUSTODY.TYPE',
          type: 'tag',
          sortable: false,
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              cash: 'info',
              invoice: 'warn',
              receipt: 'success',
              ticket: 'info',
              hotel_bill: 'warn',
              fuel_receipt: 'success',
              other: 'secondary',
            };
            return map[value] || 'secondary';
          },
        },
        {
          field: 'approvedAmount',
          header: 'CUSTODY.AMOUNT',
          type: 'number',
          sortable: true,
        },
        {
          field: 'issueDate',
          header: 'CUSTODY.ISSUE_DATE',
          type: 'date',
          sortable: true,
        },
        {
          field: 'expectedSettlementDate',
          header: 'CUSTODY.EXPECTED_SETTLEMENT',
          type: 'date',
          sortable: true,
        },
        {
          field: 'daysOutstanding',
          header: 'CUSTODY.DAYS_OUTSTANDING',
          type: 'custom',
          sortable: false,
          template: (row: any) => this.getDaysOutstanding(row).toString(),
        },
      ],
      filters: [],
      actions: [
        {
          type: 'custom',
          icon: 'pi pi-check-circle',
          severity: 'success',
          tooltip: 'CUSTODY.SETTLE',
          handler: (row: any) => this.openSettlementDialog(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const result = await this.trpc.client.financialCustody.getOpen.query({
            overdue: this.showOverdue,
          });
          this.openCustodies = Array.isArray(result) ? result : (result?.items || result || []);
          this.cdr.detectChanges();
          return {
            items: this.openCustodies || [],
            total: Array.isArray(result) ? result.length : (result?.total || (this.openCustodies?.length || 0)),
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
      emptyMessage: 'CUSTODY.NO_OPEN_CUSTODIES',
    };
    this.cdr.detectChanges();
  }

  openCustodyDialog() {
    this.custodyForm = {
      custodyType: '',
      employeeName: '',
      requestedAmount: 0,
      currency: 'YER',
      requestDate: new Date(),
      expectedSettlementDate: null,
      purpose: '',
      notes: '',
    };
    this.custodyDialog = true;
  }

  async saveCustody() {
    if (!this.custodyForm.custodyType || !this.custodyForm.employeeName || !this.custodyForm.requestedAmount || !this.custodyForm.purpose) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('CUSTODY.REQUIRED_FIELDS'),
      });
      return;
    }

    this.saving = true;
    try {
      // businessId already defined in component
      const createdBy = 'current-user-id'; // TODO: Get from auth/service

      if (!this.businessId) {
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('ERROR'),
          detail: this.translate.instant('ORGANIZATION.NO_BUSINESS'),
        });
        return;
      }
      await this.trpc.client.financialCustody.create.mutate({
        branchId: this.branchId || undefined,
        custodyType: this.custodyForm.custodyType as any,
        employeeName: this.custodyForm.employeeName,
        requestedAmount: this.custodyForm.requestedAmount,
        currency: this.custodyForm.currency,
        requestDate: this.custodyForm.requestDate,
        expectedSettlementDate: this.custodyForm.expectedSettlementDate || undefined,
        purpose: this.custodyForm.purpose,
        notes: this.custodyForm.notes,
        createdBy,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('CUSTODY.CUSTODY_CREATED'),
      });

      this.custodyDialog = false;
      if (this.businessId) {
        this.allCustodiesTable?.reload();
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

  async approveCustody(custody: any) {
    if (!confirm(this.translate.instant('CUSTODY.CONFIRM_APPROVE'))) {
      return;
    }

    try {
      const approvedBy = 'current-user-id'; // TODO: Get from auth/service
      await this.trpc.client.financialCustody.approve.mutate({
        id: custody.id,
        approvedBy,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('CUSTODY.CUSTODY_APPROVED'),
      });

      if (this.businessId) {
        this.allCustodiesTable?.reload();
      }
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    }
  }

  async issueCustody(custody: any) {
    if (!confirm(this.translate.instant('CUSTODY.CONFIRM_ISSUE'))) {
      return;
    }

    try {
      const issuedBy = 'current-user-id'; // TODO: Get from auth/service
      await this.trpc.client.financialCustody.issue.mutate({
        id: custody.id,
        issuedBy,
        paymentMethod: 'cash',
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('CUSTODY.CUSTODY_ISSUED'),
      });

      if (this.businessId) {
        this.allCustodiesTable?.reload();
      }
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    }
  }

  openSettlementDialog(custody: any) {
    this.selectedCustody = custody;
    this.settlementForm = {
      spentAmount: 0,
      returnedAmount: 0,
      deductedAmount: 0,
      documents: [],
      notes: '',
    };
    this.settlementDialog = true;
  }

  calculateSettlement() {
    // Auto-calculate if needed
  }

  openDocumentDialog() {
    this.documentForm = {
      documentType: '',
      documentNumber: '',
      documentDate: new Date(),
      vendorName: '',
      description: '',
      amount: 0,
      vatAmount: 0,
      totalAmount: 0,
    };
    this.documentDialog = true;
  }

  calculateDocumentTotal() {
    this.documentForm.totalAmount = Number(this.documentForm.amount) + Number(this.documentForm.vatAmount);
  }

  addDocument() {
    if (!this.documentForm.documentType || !this.documentForm.documentDate || !this.documentForm.amount) {
      return;
    }

    this.settlementForm.documents.push({ ...this.documentForm });
    this.documentDialog = false;
    this.openDocumentDialog(); // Reset for next document
  }

  removeDocument(index: number) {
    this.settlementForm.documents.splice(index, 1);
  }

  async saveSettlement() {
    if (!this.isSettlementBalanced) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('CUSTODY.SETTLEMENT_MUST_BE_BALANCED'),
      });
      return;
    }

    this.saving = true;
    try {
      const settledBy = 'current-user-id'; // TODO: Get from auth/service

      await this.trpc.client.financialCustody.settle.mutate({
        id: this.selectedCustody.id,
        spentAmount: this.settlementForm.spentAmount,
        returnedAmount: this.settlementForm.returnedAmount,
        deductedAmount: this.settlementForm.deductedAmount,
        documents: this.settlementForm.documents.map((doc) => ({
          documentType: doc.documentType as any,
          documentNumber: doc.documentNumber,
          documentDate: doc.documentDate,
          vendorName: doc.vendorName,
          description: doc.description,
          amount: doc.amount,
          vatAmount: doc.vatAmount,
          totalAmount: doc.totalAmount,
          attachmentUrl: undefined,
          attachmentName: undefined,
        })),
        settledBy,
        notes: this.settlementForm.notes,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('CUSTODY.CUSTODY_SETTLED'),
      });

      this.settlementDialog = false;
      // businessId already defined in component
      if (this.businessId) {
        this.allCustodiesTable?.reload();
        this.openCustodiesTable?.reload();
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

  viewCustody(custody: any) {
    // TODO: Open detail dialog
    console.log('View custody:', custody);
  }

  isOverdue(custody: any): boolean {
    if (!custody.expectedSettlementDate) return false;
    return new Date(custody.expectedSettlementDate) < new Date();
  }

  getDaysOutstanding(custody: any): number {
    if (!custody.issueDate) return 0;
    const days = Math.floor((new Date().getTime() - new Date(custody.issueDate).getTime()) / (1000 * 60 * 60 * 24));
    return days;
  }
}

