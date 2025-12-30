import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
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
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">{{ 'CUSTODY.TITLE' | translate }}</h2>
        <p-button
          [label]="'CUSTODY.NEW_CUSTODY' | translate"
          icon="pi pi-plus"
          (click)="openCustodyDialog()"
        ></p-button>
      </div>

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
                (selectionChange)="loadCustodies()"
              ></p-select>
              <p-select
                [options]="typeOptions"
                [(ngModel)]="selectedType"
                [placeholder]="'CUSTODY.FILTER_BY_TYPE' | translate"
                [showClear]="true"
                (selectionChange)="loadCustodies()"
              ></p-select>
              <p-datepicker
                [(ngModel)]="dateFrom"
                [showIcon]="true"
                dateFormat="yy-mm-dd"
                [placeholder]="'CUSTODY.DATE_FROM' | translate"
                (dateChange)="loadCustodies()"
              ></p-datepicker>
              <p-datepicker
                [(ngModel)]="dateTo"
                [showIcon]="true"
                dateFormat="yy-mm-dd"
                [placeholder]="'CUSTODY.DATE_TO' | translate"
                (dateChange)="loadCustodies()"
              ></p-datepicker>
            </div>

            <p-table [value]="custodies || []" styleClass="p-datatable-sm" [loading]="loading">
              <ng-template pTemplate="header">
                <tr>
                  <th style="width: 120px">{{ 'CUSTODY.NUMBER' | translate }}</th>
                  <th style="width: 100px">{{ 'CUSTODY.DATE' | translate }}</th>
                  <th>{{ 'CUSTODY.EMPLOYEE' | translate }}</th>
                  <th style="width: 120px">{{ 'CUSTODY.TYPE' | translate }}</th>
                  <th class="text-right" style="width: 120px">{{ 'CUSTODY.AMOUNT' | translate }}</th>
                  <th class="text-right" style="width: 120px">{{ 'CUSTODY.SPENT' | translate }}</th>
                  <th class="text-right" style="width: 120px">{{ 'CUSTODY.RETURNED' | translate }}</th>
                  <th style="width: 100px">{{ 'CUSTODY.STATUS' | translate }}</th>
                  <th style="width: 150px">{{ 'CUSTODY.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-custody>
                <tr>
                  <td class="font-mono text-sm">{{ custody.custodyNumber }}</td>
                  <td>{{ custody.requestDate | date: 'shortDate' }}</td>
                  <td class="font-semibold">{{ custody.employeeName }}</td>
                  <td>
                    <span class="px-2 py-1 rounded text-xs font-semibold bg-blue-100 text-blue-800">
                      {{ 'CUSTODY.TYPE_VALUES.' + custody.custodyType.toUpperCase() | translate }}
                    </span>
                  </td>
                  <td class="text-right font-mono font-semibold">
                    {{ (custody.approvedAmount || custody.requestedAmount) | number: '1.2-2' }}
                  </td>
                  <td class="text-right font-mono">{{ custody.spentAmount | number: '1.2-2' }}</td>
                  <td class="text-right font-mono">{{ custody.returnedAmount | number: '1.2-2' }}</td>
                  <td>
                    <span
                      [class]="
                        'px-2 py-1 rounded text-xs font-semibold ' +
                        (custody.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : custody.status === 'approved'
                          ? 'bg-blue-100 text-blue-800'
                          : custody.status === 'issued'
                          ? 'bg-purple-100 text-purple-800'
                          : custody.status === 'settled'
                          ? 'bg-green-100 text-green-800'
                          : custody.status === 'rejected'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-800')
                      "
                    >
                      {{ 'CUSTODY.STATUS_VALUES.' + custody.status.toUpperCase() | translate }}
                    </span>
                  </td>
                  <td>
                    <div class="flex gap-2">
                      <p-button
                        icon="pi pi-eye"
                        styleClass="p-button-text p-button-sm"
                        (click)="viewCustody(custody)"
                      ></p-button>
                      <p-button
                        *ngIf="custody.status === 'pending'"
                        icon="pi pi-check"
                        styleClass="p-button-text p-button-sm"
                        (click)="approveCustody(custody)"
                        [title]="'CUSTODY.APPROVE' | translate"
                      ></p-button>
                      <p-button
                        *ngIf="custody.status === 'approved'"
                        icon="pi pi-money-bill"
                        styleClass="p-button-text p-button-sm"
                        (click)="issueCustody(custody)"
                        [title]="'CUSTODY.ISSUE' | translate"
                      ></p-button>
                      <p-button
                        *ngIf="custody.status === 'issued'"
                        icon="pi pi-check-circle"
                        styleClass="p-button-text p-button-sm"
                        (click)="openSettlementDialog(custody)"
                        [title]="'CUSTODY.SETTLE' | translate"
                      ></p-button>
                    </div>
                  </td>
                </tr>
              </ng-template>
            </p-table>
          </p-tabpanel>

          <!-- Open Custodies Tab -->
          <p-tabpanel value="1">
            <div class="mb-4 flex gap-2">
              <p-button
                [label]="'CUSTODY.SHOW_OVERDUE' | translate"
                icon="pi pi-exclamation-triangle"
                (click)="loadOpenCustodies(true)"
                [outlined]="!showOverdue"
              ></p-button>
              <p-button
                [label]="'CUSTODY.SHOW_ALL' | translate"
                icon="pi pi-list"
                (click)="loadOpenCustodies(false)"
                [outlined]="showOverdue"
              ></p-button>
            </div>

            <p-table [value]="openCustodies || []" styleClass="p-datatable-sm" [loading]="loadingOpen">
              <ng-template pTemplate="header">
                <tr>
                  <th style="width: 120px">{{ 'CUSTODY.NUMBER' | translate }}</th>
                  <th>{{ 'CUSTODY.EMPLOYEE' | translate }}</th>
                  <th style="width: 120px">{{ 'CUSTODY.TYPE' | translate }}</th>
                  <th class="text-right" style="width: 120px">{{ 'CUSTODY.AMOUNT' | translate }}</th>
                  <th style="width: 120px">{{ 'CUSTODY.ISSUE_DATE' | translate }}</th>
                  <th style="width: 120px">{{ 'CUSTODY.EXPECTED_SETTLEMENT' | translate }}</th>
                  <th style="width: 100px">{{ 'CUSTODY.DAYS_OUTSTANDING' | translate }}</th>
                  <th style="width: 150px">{{ 'CUSTODY.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-custody>
                <tr [class.bg-red-50]="isOverdue(custody)">
                  <td class="font-mono text-sm">{{ custody.custodyNumber }}</td>
                  <td class="font-semibold">{{ custody.employeeName }}</td>
                  <td>
                    <span class="px-2 py-1 rounded text-xs font-semibold bg-blue-100 text-blue-800">
                      {{ 'CUSTODY.TYPE_VALUES.' + custody.custodyType.toUpperCase() | translate }}
                    </span>
                  </td>
                  <td class="text-right font-mono font-semibold">
                    {{ (custody.approvedAmount || custody.requestedAmount) | number: '1.2-2' }}
                  </td>
                  <td>{{ custody.issueDate | date: 'shortDate' }}</td>
                  <td [class.text-red-600]="isOverdue(custody)" [class.font-bold]="isOverdue(custody)">
                    {{ custody.expectedSettlementDate | date: 'shortDate' }}
                  </td>
                  <td [class.text-red-600]="isOverdue(custody)" [class.font-bold]="isOverdue(custody)">
                    {{ getDaysOutstanding(custody) }}
                  </td>
                  <td>
                    <p-button
                      icon="pi pi-check-circle"
                      styleClass="p-button-text p-button-sm"
                      (click)="openSettlementDialog(custody)"
                      [title]="'CUSTODY.SETTLE' | translate"
                    ></p-button>
                  </td>
                </tr>
              </ng-template>
            </p-table>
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
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  // Data
  custodies: any[] | null = null;
  openCustodies: any[] | null = null;
  selectedCustody: any = null;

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
          Promise.all([this.loadCustodies(this.businessId!), this.loadOpenCustodies(false, this.businessId!)]);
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
        this.loadCustodies(this.businessId);
      }
    });
  }

  async loadCustodies(businessId?: string) {
    if (!businessId && !this.businessId) return;
    const id = businessId || this.businessId!;
    this.loading = true;
    try {
      this.custodies = await this.trpc.client.financialCustody.findAll.query({
        branchId: this.branchId || undefined,
        status: this.selectedStatus || undefined,
        custodyType: this.selectedType || undefined,
        dateFrom: this.dateFrom || undefined,
        dateTo: this.dateTo || undefined,
      });
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async loadOpenCustodies(overdue: boolean, businessId?: string) {
    if (!businessId && !this.businessId) return;
    const id = businessId || this.businessId!;
    this.loadingOpen = true;
    this.showOverdue = overdue;
    try {
      this.openCustodies = await this.trpc.client.financialCustody.getOpen.query({
        overdue,
      });
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loadingOpen = false;
      this.cdr.detectChanges();
    }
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
        await this.loadCustodies(this.businessId);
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
        await this.loadCustodies(this.businessId);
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
        await this.loadCustodies(this.businessId);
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
        await Promise.all([this.loadCustodies(this.businessId), this.loadOpenCustodies(this.showOverdue, this.businessId)]);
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

