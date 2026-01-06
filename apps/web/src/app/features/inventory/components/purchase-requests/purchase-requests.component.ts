import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TextareaModule } from 'primeng/textarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { ContextService } from '../../../../core/services/context.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-purchase-requests',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule,
    TextareaModule,
    InputNumberModule,
    DatePickerModule,
    Select,
    TranslateModule,
    FormsModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="space-y-8 animate-fade-in">
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
              <i class="pi pi-file-edit text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.PURCHASE_REQUESTS.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.PURCHASE_REQUESTS.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'INVENTORY.PURCHASE_REQUESTS.NEW_REQUEST' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="requests" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'INVENTORY.PURCHASE_REQUESTS.TABLE.NUMBER' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.PURCHASE_REQUESTS.TABLE.DATE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.PURCHASE_REQUESTS.TABLE.PRIORITY' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.PURCHASE_REQUESTS.TABLE.ITEMS' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.PURCHASE_REQUESTS.TABLE.STATUS' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'INVENTORY.PURCHASE_REQUESTS.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-request>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4 font-mono text-sm">{{ request.requestNumber }}</td>
              <td class="p-4">{{ request.requestDate | date:'short' }}</td>
              <td class="p-4">{{ request.priority }}</td>
              <td class="p-4">{{ request.items?.length || 0 }}</td>
              <td class="p-4">
                <p-tag [value]="request.status" [severity]="getStatusSeverity(request.status)"></p-tag>
              </td>
              <td class="p-4 text-end">
                <button 
                  (click)="viewRequest(request)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-eye"></i>
                </button>
                <button 
                  *ngIf="request.status === 'draft'" 
                  (click)="approveRequest(request)" 
                  class="p-2 text-surface-400 hover:text-success-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-check"></i>
                </button>
                <button 
                  *ngIf="request.status === 'draft'" 
                  (click)="rejectRequest(request)" 
                  class="p-2 text-surface-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-times"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- View Request Dialog -->
      <p-dialog 
        [(visible)]="viewDialogVisible" 
        [header]="'INVENTORY.PURCHASE_REQUESTS.VIEW_REQUEST' | translate"
        [modal]="true"
        [style]="{width: '800px'}">
        <div class="space-y-4" *ngIf="selectedRequest">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.PURCHASE_REQUESTS.TABLE.NUMBER' | translate }}</label>
              <p class="font-mono text-sm">{{ selectedRequest.requestNumber }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.PURCHASE_REQUESTS.TABLE.DATE' | translate }}</label>
              <p>{{ selectedRequest.requestDate | date:'short' }}</p>
            </div>
          </div>
          
          <div *ngIf="selectedRequest.items && selectedRequest.items.length > 0">
            <label class="text-sm font-medium text-surface-500 mb-2 block">{{ 'INVENTORY.PURCHASE_REQUESTS.ITEMS' | translate }}</label>
            <div class="border rounded-lg overflow-hidden">
              <table class="w-full text-sm">
                <thead class="bg-surface-50">
                  <tr>
                    <th class="p-2 text-left">{{ 'INVENTORY.PURCHASE_REQUESTS.ITEM_NAME' | translate }}</th>
                    <th class="p-2 text-right">{{ 'INVENTORY.PURCHASE_REQUESTS.QUANTITY' | translate }}</th>
                    <th class="p-2 text-right">{{ 'INVENTORY.PURCHASE_REQUESTS.ESTIMATED_PRICE' | translate }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let item of selectedRequest.items" class="border-t">
                    <td class="p-2">{{ item.item?.name || '-' }}</td>
                    <td class="p-2 text-right">{{ item.quantity }}</td>
                    <td class="p-2 text-right">{{ item.estimatedPrice | number:'1.2-2' }} YER</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </p-dialog>

      <!-- Reject Dialog -->
      <p-dialog 
        [(visible)]="rejectDialogVisible" 
        [header]="'INVENTORY.PURCHASE_REQUESTS.REJECT_REQUEST' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '600px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.PURCHASE_REQUESTS.REJECT_REASON' | translate }} *</label>
            <textarea pInputTextarea [(ngModel)]="rejectReason" rows="4" class="w-full"></textarea>
          </div>
        </div>
        <ng-template pTemplate="footer">
          <p-button 
            [label]="'COMMON.CANCEL' | translate" 
            icon="pi pi-times" 
            (onClick)="rejectDialogVisible = false" 
            [text]="true">
          </p-button>
          <p-button 
            [label]="'INVENTORY.PURCHASE_REQUESTS.REJECT' | translate" 
            icon="pi pi-times" 
            (onClick)="confirmReject()" 
            styleClass="p-button-danger">
          </p-button>
        </ng-template>
      </p-dialog>

      <!-- Create Request Dialog -->
      <p-dialog 
        [(visible)]="createDialogVisible" 
        [header]="'INVENTORY.PURCHASE_REQUESTS.NEW_REQUEST' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '1000px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }">
        <div class="space-y-6">
          <!-- Basic Information -->
          <div>
            <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
              {{ 'INVENTORY.PURCHASE_REQUESTS.FORM.BASIC_INFO' | translate }}
            </h3>
            <div class="grid grid-cols-2 gap-4">
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_REQUESTS.FORM.REQUEST_DATE' | translate }} *
                </label>
                <p-datepicker 
                  [(ngModel)]="currentRequest.requestDate" 
                  [showIcon]="true" 
                  dateFormat="yy-mm-dd" 
                  [style]="{ width: '100%' }"
                  [name]="'requestDate'">
                </p-datepicker>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_REQUESTS.FORM.PRIORITY' | translate }}
                </label>
                <p-select
                  [(ngModel)]="currentRequest.priority"
                  [options]="priorities"
                  optionLabel="label"
                  optionValue="value"
                  [placeholder]="'INVENTORY.PURCHASE_REQUESTS.FORM.SELECT_PRIORITY' | translate"
                  [style]="{ width: '100%' }"
                  [name]="'priority'">
                </p-select>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_REQUESTS.FORM.DEPARTMENT' | translate }}
                </label>
                <p-select
                  [(ngModel)]="currentRequest.departmentId"
                  [options]="departmentOptions"
                  optionLabel="label"
                  optionValue="value"
                  [placeholder]="'INVENTORY.PURCHASE_REQUESTS.FORM.SELECT_DEPARTMENT' | translate"
                  [showClear]="true"
                  [style]="{ width: '100%' }"
                  [name]="'departmentId'">
                </p-select>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_REQUESTS.FORM.PURPOSE' | translate }}
                </label>
                <input
                  type="text"
                  pInputText
                  [(ngModel)]="currentRequest.purpose"
                  [placeholder]="'INVENTORY.PURCHASE_REQUESTS.FORM.PURPOSE_PLACEHOLDER' | translate"
                  [style]="{ width: '100%' }"
                  [name]="'purpose'">
              </div>
              <div class="field col-span-2">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_REQUESTS.FORM.NOTES' | translate }}
                </label>
                <textarea
                  pInputTextarea
                  [(ngModel)]="currentRequest.notes"
                  rows="3"
                  [placeholder]="'INVENTORY.PURCHASE_REQUESTS.FORM.NOTES_PLACEHOLDER' | translate"
                  [style]="{ width: '100%' }"
                  [name]="'notes'">
                </textarea>
              </div>
            </div>
          </div>

          <!-- Items Section -->
          <div>
            <div class="flex items-center justify-between mb-4 pb-2 border-b border-surface-200">
              <h3 class="text-lg font-semibold text-surface-900">
                {{ 'INVENTORY.PURCHASE_REQUESTS.FORM.ITEMS' | translate }} *
              </h3>
              <p-button
                [label]="'INVENTORY.PURCHASE_REQUESTS.FORM.ADD_ITEM' | translate"
                icon="pi pi-plus"
                (onClick)="addItem()"
                [text]="true"
                size="small">
              </p-button>
            </div>
            <div class="space-y-4">
              <div *ngFor="let item of currentRequest.items; let i = index" class="border border-surface-200 rounded-lg p-4 space-y-4">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-sm font-medium text-surface-700">
                    {{ 'INVENTORY.PURCHASE_REQUESTS.FORM.ITEM' | translate }} {{ i + 1 }}
                  </span>
                  <p-button
                    icon="pi pi-trash"
                    (onClick)="removeItem(i)"
                    [text]="true"
                    [severity]="'danger'"
                    size="small"
                    [disabled]="currentRequest.items.length === 1">
                  </p-button>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.PURCHASE_REQUESTS.FORM.ITEM_NAME' | translate }} *
                    </label>
                    <p-select
                      [(ngModel)]="item.itemId"
                      [options]="itemOptions"
                      optionLabel="label"
                      optionValue="value"
                      [placeholder]="'INVENTORY.PURCHASE_REQUESTS.FORM.SELECT_ITEM' | translate"
                      (onChange)="onItemChange(i)"
                      [style]="{ width: '100%' }"
                      [name]="'itemId_' + i">
                    </p-select>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.PURCHASE_REQUESTS.FORM.QUANTITY' | translate }} *
                    </label>
                    <p-inputNumber
                      [(ngModel)]="item.quantity"
                      [showButtons]="true"
                      [min]="0.01"
                      [style]="{ width: '100%' }"
                      [name]="'quantity_' + i">
                    </p-inputNumber>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.PURCHASE_REQUESTS.FORM.UNIT' | translate }}
                    </label>
                    <p-select
                      [(ngModel)]="item.unitId"
                      [options]="unitOptions"
                      optionLabel="label"
                      optionValue="value"
                      [placeholder]="'INVENTORY.PURCHASE_REQUESTS.FORM.SELECT_UNIT' | translate"
                      [showClear]="true"
                      [style]="{ width: '100%' }"
                      [name]="'unitId_' + i">
                    </p-select>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.PURCHASE_REQUESTS.FORM.ESTIMATED_PRICE' | translate }}
                    </label>
                    <p-inputNumber
                      [(ngModel)]="item.estimatedPrice"
                      [showButtons]="true"
                      [min]="0"
                      mode="decimal"
                      [style]="{ width: '100%' }"
                      [name]="'estimatedPrice_' + i">
                    </p-inputNumber>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.PURCHASE_REQUESTS.FORM.PREFERRED_SUPPLIER' | translate }}
                    </label>
                    <p-select
                      [(ngModel)]="item.preferredSupplierId"
                      [options]="supplierOptions"
                      optionLabel="label"
                      optionValue="value"
                      [placeholder]="'INVENTORY.PURCHASE_REQUESTS.FORM.SELECT_SUPPLIER' | translate"
                      [showClear]="true"
                      [style]="{ width: '100%' }"
                      [name]="'preferredSupplierId_' + i">
                    </p-select>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.PURCHASE_REQUESTS.FORM.REQUIRED_DATE' | translate }}
                    </label>
                    <p-datepicker
                      [(ngModel)]="item.requiredDate"
                      [showIcon]="true"
                      dateFormat="yy-mm-dd"
                      [style]="{ width: '100%' }"
                      [name]="'requiredDate_' + i">
                    </p-datepicker>
                  </div>
                  <div class="field col-span-2">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.PURCHASE_REQUESTS.FORM.SPECIFICATIONS' | translate }}
                    </label>
                    <textarea
                      pInputTextarea
                      [(ngModel)]="item.specifications"
                      rows="2"
                      [placeholder]="'INVENTORY.PURCHASE_REQUESTS.FORM.SPECIFICATIONS_PLACEHOLDER' | translate"
                      [style]="{ width: '100%' }"
                      [name]="'specifications_' + i">
                    </textarea>
                  </div>
                  <div class="field col-span-2">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.PURCHASE_REQUESTS.FORM.ITEM_NOTES' | translate }}
                    </label>
                    <textarea
                      pInputTextarea
                      [(ngModel)]="item.notes"
                      rows="2"
                      [placeholder]="'INVENTORY.PURCHASE_REQUESTS.FORM.ITEM_NOTES_PLACEHOLDER' | translate"
                      [style]="{ width: '100%' }"
                      [name]="'itemNotes_' + i">
                    </textarea>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (onClick)="createDialogVisible = false"
            [text]="true"
            [disabled]="saving">
          </p-button>
          <p-button
            [label]="'COMMON.SAVE' | translate"
            icon="pi pi-check"
            (onClick)="saveRequest()"
            [loading]="saving"
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <p-confirmDialog [style]="{width: '450px'}"></p-confirmDialog>
      <p-toast></p-toast>
    </div>
  `
})
export class PurchaseRequestsComponent implements OnInit {
  requests: any[] = [];
  loading = false;
  viewDialogVisible = false;
  rejectDialogVisible = false;
  createDialogVisible = false;
  selectedRequest: any = null;
  rejectReason = '';
  requestToReject: any = null;
  currentBusinessId: string | null = null;
  currentBranchId: string | null = null;
  private contextService = inject(ContextService);
  
  // Screen Info
  screenInfo = SCREEN_INFO_DATA['inventory-purchase-requests'];

  // Create form data
  currentRequest: any = {
    requestDate: new Date(),
    priority: 'normal',
    purpose: '',
    notes: '',
    departmentId: null,
    items: []
  };
  saving = false;

  // Dropdown data
  items: any[] = [];
  itemOptions: any[] = [];
  units: any[] = [];
  unitOptions: any[] = [];
  suppliers: any[] = [];
  supplierOptions: any[] = [];
  departments: any[] = [];
  departmentOptions: any[] = [];
  priorities = [
    { label: 'Normal', value: 'normal' },
    { label: 'High', value: 'high' },
    { label: 'Urgent', value: 'urgent' },
  ];

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {
    // Subscribe to context changes
    this.contextService.context$.subscribe(context => {
      this.currentBusinessId = context.business?.id || null;
      this.currentBranchId = context.branch?.id || null;
      this.loadRequests();
    });
  }

  async ngOnInit() {
    this.currentBusinessId = this.contextService.getCurrentBusinessId();
    this.currentBranchId = this.contextService.getCurrentBranchId();
    await Promise.all([
      this.loadRequests(),
      this.loadDropdowns()
    ]);
  }

  async loadDropdowns() {
    try {
      const [itemsResult, unitsResult, suppliersResult, departmentsResult] = await Promise.all([
        this.trpc.client.inventory.items.findAll.query({ page: 1, limit: 1000 }),
        this.trpc.client.inventory.units.findAll.query({ page: 1, limit: 1000 }),
        this.trpc.client.inventory.suppliers.findAll.query({}),
        this.trpc.client.hr.departments.findAll.query({})
      ]);

      this.items = itemsResult.items || [];
      this.itemOptions = this.items.map(item => ({
        label: `${item.code} - ${item.name}`,
        value: item.id,
        unitId: item.unitId
      }));

      this.units = unitsResult.units || [];
      this.unitOptions = this.units.map(unit => ({
        label: unit.name || unit.nameEn || unit.code,
        value: unit.id
      }));

      this.suppliers = suppliersResult.suppliers || [];
      this.supplierOptions = this.suppliers.map(s => ({
        label: s.name,
        value: s.id
      }));

      this.departments = departmentsResult || [];
      this.departmentOptions = this.departments.map(d => ({
        label: d.name,
        value: d.id
      }));

      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading dropdowns:', error);
    }
  }

  async loadRequests() {
    try {
      this.loading = true;
      const result = await this.trpc.client.inventory.purchaseRequests.findAll.query({
        ...(this.currentBranchId ? { branchId: this.currentBranchId } : {}),
      });
      this.requests = result.requests || [];
    } catch (error) {
      console.error('Error loading purchase requests:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.ERROR.LOAD_TITLE'),
        detail: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.ERROR.LOAD_MSG'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  openNew() {
    this.currentRequest = {
      requestDate: new Date(),
      priority: 'normal',
      purpose: '',
      notes: '',
      departmentId: null,
      items: [this.createEmptyItem()]
    };
    this.createDialogVisible = true;
  }

  createEmptyItem() {
    return {
      itemId: null,
      quantity: 1,
      unitId: null,
      estimatedPrice: null,
      specifications: '',
      preferredSupplierId: null,
      requiredDate: null,
      notes: ''
    };
  }

  addItem() {
    this.currentRequest.items.push(this.createEmptyItem());
  }

  removeItem(index: number) {
    this.currentRequest.items.splice(index, 1);
    if (this.currentRequest.items.length === 0) {
      this.currentRequest.items.push(this.createEmptyItem());
    }
  }

  onItemChange(itemIndex: number) {
    const item = this.currentRequest.items[itemIndex];
    if (item.itemId) {
      const selectedItem = this.items.find(i => i.id === item.itemId);
      if (selectedItem && selectedItem.unitId) {
        item.unitId = selectedItem.unitId;
      }
    }
  }

  async saveRequest() {
    // Validation
    if (!this.currentRequest.requestDate) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.WARNING.VALIDATION'),
        detail: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.WARNING.DATE_REQUIRED'),
      });
      return;
    }

    if (!this.currentRequest.items || this.currentRequest.items.length === 0) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.WARNING.VALIDATION'),
        detail: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.WARNING.ITEMS_REQUIRED'),
      });
      return;
    }

    // Validate items
    for (let i = 0; i < this.currentRequest.items.length; i++) {
      const item = this.currentRequest.items[i];
      if (!item.itemId || !item.quantity || item.quantity <= 0) {
        this.messageService.add({
          severity: 'warn',
          summary: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.WARNING.VALIDATION'),
          detail: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.WARNING.ITEM_INVALID', { index: i + 1 }),
        });
        return;
      }
    }

    this.saving = true;
    try {
      const requestData = {
        requestDate: this.currentRequest.requestDate,
        priority: this.currentRequest.priority || 'normal',
        purpose: this.currentRequest.purpose || null,
        notes: this.currentRequest.notes || null,
        departmentId: this.currentRequest.departmentId || null,
        branchId: this.currentBranchId || undefined,
        items: this.currentRequest.items.map((item: any) => ({
          itemId: item.itemId,
          quantity: Number(item.quantity),
          unitId: item.unitId || null,
          estimatedPrice: item.estimatedPrice ? Number(item.estimatedPrice) : null,
          specifications: item.specifications || null,
          preferredSupplierId: item.preferredSupplierId || null,
          requiredDate: item.requiredDate || null,
          notes: item.notes || null,
        }))
      };

      await this.trpc.client.inventory.purchaseRequests.create.mutate(requestData);
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.SUCCESS.CREATED_TITLE'),
        detail: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.SUCCESS.CREATED_MSG'),
      });
      this.createDialogVisible = false;
      await this.loadRequests();
    } catch (error: any) {
      console.error('Error creating purchase request:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.ERROR.CREATE_TITLE'),
        detail: error.message || this.translate.instant('INVENTORY.PURCHASE_REQUESTS.ERROR.CREATE_MSG'),
      });
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }

  async viewRequest(request: any) {
    try {
      const result = await this.trpc.client.inventory.purchaseRequests.findOne.query({ 
        id: request.id,
      });
      this.selectedRequest = result;
      this.viewDialogVisible = true;
    } catch (error) {
      console.error('Error loading request details:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.ERROR.LOAD_DETAILS_TITLE'),
        detail: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.ERROR.LOAD_DETAILS_MSG'),
      });
    }
  }

  approveRequest(request: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.CONFIRM.APPROVE_MESSAGE', { number: request.requestNumber }),
      header: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.CONFIRM.APPROVE_HEADER'),
      icon: 'pi pi-check-circle',
      accept: async () => {
        try {
          await this.trpc.client.inventory.purchaseRequests.approve.mutate({ id: request.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.SUCCESS.APPROVED_TITLE'),
            detail: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.SUCCESS.APPROVED_MSG'),
          });
          await this.loadRequests();
        } catch (error) {
          console.error('Error approving request:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.ERROR.APPROVE_TITLE'),
            detail: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.ERROR.APPROVE_MSG'),
          });
        }
      },
    });
  }

  rejectRequest(request: any) {
    this.requestToReject = request;
    this.rejectReason = '';
    this.rejectDialogVisible = true;
  }

  async confirmReject() {
    if (!this.rejectReason.trim()) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.WARNING.REASON_REQUIRED'),
        detail: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.WARNING.REASON_REQUIRED_MSG'),
      });
      return;
    }

    try {
      await this.trpc.client.inventory.purchaseRequests.reject.mutate({
        id: this.requestToReject.id,
        reason: this.rejectReason,
      });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.SUCCESS.REJECTED_TITLE'),
        detail: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.SUCCESS.REJECTED_MSG'),
      });
      this.rejectDialogVisible = false;
      await this.loadRequests();
    } catch (error) {
      console.error('Error rejecting request:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.ERROR.REJECT_TITLE'),
        detail: this.translate.instant('INVENTORY.PURCHASE_REQUESTS.ERROR.REJECT_MSG'),
      });
    }
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    const statusMap: { [key: string]: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined } = {
      draft: 'secondary',
      approved: 'success',
      rejected: 'danger',
    };
    return statusMap[status] || 'secondary';
  }
}

