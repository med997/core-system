import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { DatePickerModule } from 'primeng/datepicker';
import { MessageService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { Select } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';
import { TextareaModule } from 'primeng/textarea';
import { ContextService } from '../../../../core/services/context.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-quotations',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    TagModule,
    DatePickerModule,
    TranslateModule,
    FormsModule,
    Select,
    InputNumberModule,
    InputTextModule,
    CheckboxModule,
    TextareaModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="space-y-8 animate-fade-in">
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
              <i class="pi pi-file-edit text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.QUOTATIONS.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.QUOTATIONS.SUBTITLE' | translate }}</p>
        </div>
        <div class="flex gap-2">
          <p-button 
            [label]="'INVENTORY.QUOTATIONS.COMPARE' | translate" 
            icon="pi pi-chart-bar" 
            (onClick)="openCompare()" 
            [disabled]="selectedQuotations.length < 2"
            [text]="true">
          </p-button>
          <p-button 
            [label]="'INVENTORY.QUOTATIONS.NEW_QUOTATION' | translate" 
            icon="pi pi-plus" 
            (onClick)="openNew()" 
            styleClass="p-button-primary shadow-lg shadow-primary-500/20">
          </p-button>
        </div>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="quotations" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading"
          [(selection)]="selectedQuotations">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold w-12">
                <p-checkbox [(ngModel)]="selectAll" toggleSelectAll($event)></p-checkbox>
              </th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.QUOTATIONS.TABLE.DATE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.QUOTATIONS.TABLE.SUPPLIER' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.QUOTATIONS.TABLE.TOTAL' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.QUOTATIONS.TABLE.STATUS' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'INVENTORY.QUOTATIONS.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-quotation>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4">
                <p-checkbox [(ngModel)]="quotation.selected" updateSelection($event)></p-checkbox>
              </td>
              <td class="p-4">{{ quotation.quotationDate | date:'short' }}</td>
              <td class="p-4">{{ quotation.supplier?.name || '-' }}</td>
              <td class="p-4">{{ quotation.totalAmount | number:'1.2-2' }} YER</td>
              <td class="p-4">
                <p-tag [value]="quotation.status" [severity]="getStatusSeverity(quotation.status)"></p-tag>
              </td>
              <td class="p-4 text-end">
                <button 
                  (click)="viewQuotation(quotation)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-eye"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- View Quotation Dialog -->
      <p-dialog 
        [(visible)]="viewDialogVisible" 
        [header]="'INVENTORY.QUOTATIONS.VIEW_QUOTATION' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '900px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }">
        <div class="space-y-4" *ngIf="selectedQuotation">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.QUOTATIONS.TABLE.DATE' | translate }}</label>
              <p>{{ selectedQuotation.quotationDate | date:'short' }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.QUOTATIONS.TABLE.SUPPLIER' | translate }}</label>
              <p>{{ selectedQuotation.supplier?.name || '-' }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.QUOTATIONS.TABLE.TOTAL' | translate }}</label>
              <p class="font-bold">{{ selectedQuotation.totalAmount | number:'1.2-2' }} YER</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.QUOTATIONS.TABLE.STATUS' | translate }}</label>
              <p-tag [value]="selectedQuotation.status" [severity]="getStatusSeverity(selectedQuotation.status)"></p-tag>
            </div>
          </div>
        </div>
      </p-dialog>

      <!-- Compare Dialog -->
      <p-dialog 
        [(visible)]="compareDialogVisible" 
        [header]="'INVENTORY.QUOTATIONS.COMPARE' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '1000px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }">
        <div class="space-y-4" *ngIf="comparisonData.length > 0">
          <p-table [value]="comparisonData" styleClass="p-datatable-sm">
            <ng-template pTemplate="header">
              <tr>
                <th class="p-2">{{ 'INVENTORY.QUOTATIONS.COMPARE.SUPPLIER' | translate }}</th>
                <th class="p-2 text-right">{{ 'INVENTORY.QUOTATIONS.COMPARE.TOTAL' | translate }}</th>
                <th class="p-2">{{ 'INVENTORY.QUOTATIONS.COMPARE.DATE' | translate }}</th>
              </tr>
            </ng-template>
            <ng-template pTemplate="body" let-quotation>
              <tr>
                <td class="p-2">{{ quotation.supplier?.name || '-' }}</td>
                <td class="p-2 text-right font-bold">{{ quotation.totalAmount | number:'1.2-2' }} YER</td>
                <td class="p-2">{{ quotation.quotationDate | date:'short' }}</td>
              </tr>
            </ng-template>
          </p-table>
        </div>
      </p-dialog>

      <!-- Create Quotation Dialog -->
      <p-dialog 
        [(visible)]="createDialogVisible" 
        [header]="'INVENTORY.QUOTATIONS.NEW_QUOTATION' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '1000px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }">
        <div class="space-y-6">
          <!-- Basic Information -->
          <div>
            <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
              {{ 'INVENTORY.QUOTATIONS.FORM.BASIC_INFO' | translate }}
            </h3>
            <div class="grid grid-cols-2 gap-4">
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.QUOTATIONS.FORM.QUOTATION_DATE' | translate }}
                </label>
                <p-datepicker 
                  [(ngModel)]="currentQuotation.quotationDate" 
                  [showIcon]="true" 
                  dateFormat="yy-mm-dd" 
                  [style]="{ width: '100%' }"
                  [name]="'quotationDate'">
                </p-datepicker>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.QUOTATIONS.FORM.VALIDITY_DATE' | translate }}
                </label>
                <p-datepicker
                  [(ngModel)]="currentQuotation.validityDate"
                  [showIcon]="true"
                  dateFormat="yy-mm-dd"
                  [style]="{ width: '100%' }"
                  [name]="'validityDate'">
                </p-datepicker>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.QUOTATIONS.FORM.SUPPLIER' | translate }} *
                </label>
                <p-select
                  [(ngModel)]="currentQuotation.supplierId"
                  [options]="supplierOptions"
                  optionLabel="label"
                  optionValue="value"
                  [placeholder]="'INVENTORY.QUOTATIONS.FORM.SELECT_SUPPLIER' | translate"
                  [style]="{ width: '100%' }"
                  [name]="'supplierId'">
                </p-select>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.QUOTATIONS.FORM.CURRENCY' | translate }}
                </label>
                <p-select
                  [(ngModel)]="currentQuotation.currency"
                  [options]="currencies"
                  optionLabel="label"
                  optionValue="value"
                  [style]="{ width: '100%' }"
                  [name]="'currency'">
                </p-select>
              </div>
            </div>
          </div>

          <!-- Items Section -->
          <div>
            <div class="flex items-center justify-between mb-4 pb-2 border-b border-surface-200">
              <h3 class="text-lg font-semibold text-surface-900">
                {{ 'INVENTORY.QUOTATIONS.FORM.ITEMS' | translate }} *
              </h3>
              <p-button
                [label]="'INVENTORY.QUOTATIONS.FORM.ADD_ITEM' | translate"
                icon="pi pi-plus"
                (onClick)="addItem()"
                [text]="true"
                size="small">
              </p-button>
            </div>
            <div class="space-y-4">
              <div *ngFor="let item of currentQuotation.items; let i = index" class="border border-surface-200 rounded-lg p-4 space-y-4">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-sm font-medium text-surface-700">
                    {{ 'INVENTORY.QUOTATIONS.FORM.ITEM' | translate }} {{ i + 1 }}
                  </span>
                  <div class="flex items-center gap-2">
                    <span class="text-sm font-bold text-primary-600">
                      {{ 'INVENTORY.QUOTATIONS.FORM.TOTAL' | translate }}: {{ calculateItemTotal(item) | number:'1.2-2' }} {{ currentQuotation.currency }}
                    </span>
                    <p-button
                      icon="pi pi-trash"
                      (onClick)="removeItem(i)"
                      [text]="true"
                      [severity]="'danger'"
                      size="small"
                      [disabled]="currentQuotation.items.length === 1">
                    </p-button>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.QUOTATIONS.FORM.ITEM_NAME' | translate }} *
                    </label>
                    <p-select
                      [(ngModel)]="item.itemId"
                      [options]="itemOptions"
                      optionLabel="label"
                      optionValue="value"
                      [placeholder]="'INVENTORY.QUOTATIONS.FORM.SELECT_ITEM' | translate"
                      (onChange)="onItemChange(i)"
                      [style]="{ width: '100%' }"
                      [name]="'itemId_' + i">
                    </p-select>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.QUOTATIONS.FORM.QUANTITY' | translate }} *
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
                      {{ 'INVENTORY.QUOTATIONS.FORM.UNIT_PRICE' | translate }} *
                    </label>
                    <p-inputNumber
                      [(ngModel)]="item.unitPrice"
                      [showButtons]="true"
                      [min]="0"
                      mode="decimal"
                      [style]="{ width: '100%' }"
                      [name]="'unitPrice_' + i">
                    </p-inputNumber>
                  </div>
                  <div class="field col-span-2">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.QUOTATIONS.FORM.ITEM_NOTES' | translate }}
                    </label>
                    <textarea
                      pInputTextarea
                      [(ngModel)]="item.notes"
                      rows="2"
                      [placeholder]="'INVENTORY.QUOTATIONS.FORM.ITEM_NOTES_PLACEHOLDER' | translate"
                      [style]="{ width: '100%' }"
                      [name]="'itemNotes_' + i">
                    </textarea>
                  </div>
                </div>
              </div>
            </div>
            <div class="mt-4 p-4 bg-surface-50 rounded-lg border border-surface-200">
              <div class="flex justify-end">
                <div class="text-right">
                  <div class="text-sm text-surface-600 mb-1">
                    {{ 'INVENTORY.QUOTATIONS.FORM.QUOTATION_TOTAL' | translate }}
                  </div>
                  <div class="text-2xl font-bold text-primary-600">
                    {{ calculateQuotationTotal() | number:'1.2-2' }} {{ currentQuotation.currency }}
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
            (onClick)="saveQuotation()"
            [loading]="saving"
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <p-toast></p-toast>
    </div>
  `
})
export class QuotationsComponent implements OnInit {
  quotations: any[] = [];
  loading = false;
  viewDialogVisible = false;
  compareDialogVisible = false;
  createDialogVisible = false;
  selectedQuotation: any = null;
  selectedQuotations: any[] = [];
  comparisonData: any[] = [];
  selectAll = false;
  suppliers: any[] = [];
  supplierOptions: any[] = [];
  private contextService = inject(ContextService);
  
  // Screen Info
  screenInfo = SCREEN_INFO_DATA['inventory-quotations'];

  // Create form data
  currentQuotation: any = {
    quotationDate: new Date(),
    validityDate: null,
    supplierId: null,
    currency: 'YER',
    items: []
  };
  saving = false;

  // Dropdown data for create
  items: any[] = [];
  itemOptions: any[] = [];
  units: any[] = [];
  unitOptions: any[] = [];
  currencies = [
    { label: 'YER', value: 'YER' },
    { label: 'USD', value: 'USD' },
    { label: 'EUR', value: 'EUR' }
  ];

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await Promise.all([
      this.loadQuotations(), 
      this.loadSuppliers(),
      this.loadDropdowns()
    ]);
  }

  async loadDropdowns() {
    try {
      const [itemsResult, unitsResult] = await Promise.all([
        this.trpc.client.inventory.items.findAll.query({ page: 1, limit: 1000 }),
        this.trpc.client.inventory.units.findAll.query({ page: 1, limit: 1000 })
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

      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading dropdowns:', error);
    }
  }

  onItemChange(itemIndex: number) {
    const item = this.currentQuotation.items[itemIndex];
    if (item.itemId) {
      const selectedItem = this.items.find(i => i.id === item.itemId);
      if (selectedItem && selectedItem.unitId) {
        item.unitId = selectedItem.unitId;
      }
    }
  }

  calculateItemTotal(item: any): number {
    return (item.quantity || 0) * (item.unitPrice || 0);
  }

  calculateQuotationTotal(): number {
    return this.currentQuotation.items.reduce((sum: number, item: any) => sum + this.calculateItemTotal(item), 0);
  }

  async loadQuotations() {
    try {
      this.loading = true;
      const result = await this.trpc.client.inventory.quotations.findAll.query({});
      this.quotations = (result.quotations || []).map((q: any) => ({ ...q, selected: false }));
    } catch (error) {
      console.error('Error loading quotations:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.QUOTATIONS.ERROR.LOAD_TITLE'),
        detail: this.translate.instant('INVENTORY.QUOTATIONS.ERROR.LOAD_MSG'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async loadSuppliers() {
    try {
      const result = await this.trpc.client.inventory.suppliers.findAll.query({});
      this.suppliers = result.suppliers || [];
      this.supplierOptions = this.suppliers.map(s => ({
        label: s.name,
        value: s.id,
      }));
    } catch (error) {
      console.error('Error loading suppliers:', error);
    }
  }

  openNew() {
    this.currentQuotation = {
      quotationDate: new Date(),
      validityDate: null,
      supplierId: null,
      currency: 'YER',
      items: [this.createEmptyItem()]
    };
    this.createDialogVisible = true;
  }

  createEmptyItem() {
    return {
      itemId: null,
      quantity: 1,
      unitPrice: 0,
      notes: ''
    };
  }

  addItem() {
    this.currentQuotation.items.push(this.createEmptyItem());
  }

  removeItem(index: number) {
    this.currentQuotation.items.splice(index, 1);
    if (this.currentQuotation.items.length === 0) {
      this.currentQuotation.items.push(this.createEmptyItem());
    }
  }

  async saveQuotation() {
    // Validation
    if (!this.currentQuotation.supplierId) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('INVENTORY.QUOTATIONS.WARNING.VALIDATION'),
        detail: this.translate.instant('INVENTORY.QUOTATIONS.WARNING.SUPPLIER_REQUIRED'),
      });
      return;
    }

    if (!this.currentQuotation.items || this.currentQuotation.items.length === 0) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('INVENTORY.QUOTATIONS.WARNING.VALIDATION'),
        detail: this.translate.instant('INVENTORY.QUOTATIONS.WARNING.ITEMS_REQUIRED'),
      });
      return;
    }

    // Validate items
    for (let i = 0; i < this.currentQuotation.items.length; i++) {
      const item = this.currentQuotation.items[i];
      if (!item.itemId || !item.quantity || item.quantity <= 0 || !item.unitPrice || item.unitPrice <= 0) {
        this.messageService.add({
          severity: 'warn',
          summary: this.translate.instant('INVENTORY.QUOTATIONS.WARNING.VALIDATION'),
          detail: this.translate.instant('INVENTORY.QUOTATIONS.WARNING.ITEM_INVALID', { index: i + 1 }),
        });
        return;
      }
    }

    this.saving = true;
    try {
      const quotationData = {
        supplierId: this.currentQuotation.supplierId,
        quotationDate: this.currentQuotation.quotationDate || new Date(),
        validityDate: this.currentQuotation.validityDate || null,
        currency: this.currentQuotation.currency || 'YER',
        items: this.currentQuotation.items.map((item: any) => ({
          itemId: item.itemId,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
          notes: item.notes || null,
        }))
      };

      await this.trpc.client.inventory.quotations.create.mutate(quotationData);
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('INVENTORY.QUOTATIONS.SUCCESS.CREATED_TITLE'),
        detail: this.translate.instant('INVENTORY.QUOTATIONS.SUCCESS.CREATED_MSG'),
      });
      this.createDialogVisible = false;
      await this.loadQuotations();
    } catch (error: any) {
      console.error('Error creating quotation:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.QUOTATIONS.ERROR.CREATE_TITLE'),
        detail: error.message || this.translate.instant('INVENTORY.QUOTATIONS.ERROR.CREATE_MSG'),
      });
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }

  async viewQuotation(quotation: any) {
    try {
      const result = await this.trpc.client.inventory.quotations.findOne.query({ id: quotation.id });
      this.selectedQuotation = result;
      this.viewDialogVisible = true;
    } catch (error) {
      console.error('Error loading quotation details:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.QUOTATIONS.ERROR.LOAD_DETAILS_TITLE'),
        detail: this.translate.instant('INVENTORY.QUOTATIONS.ERROR.LOAD_DETAILS_MSG'),
      });
    }
  }

  updateSelection() {
    this.selectedQuotations = this.quotations.filter((q: any) => q.selected);
  }

  toggleSelectAll() {
    this.quotations.forEach((q: any) => {
      q.selected = this.selectAll;
    });
    this.updateSelection();
  }

  async openCompare() {
    if (this.selectedQuotations.length < 2) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('INVENTORY.QUOTATIONS.WARNING.SELECT_TWO'),
        detail: this.translate.instant('INVENTORY.QUOTATIONS.WARNING.SELECT_TWO_MSG'),
      });
      return;
    }

    try {
      const quotationIds = this.selectedQuotations.map((q: any) => q.id);
      const result = await this.trpc.client.inventory.quotations.compare.query({
        quotationIds,
      });
      this.comparisonData = result || [];
      this.compareDialogVisible = true;
    } catch (error) {
      console.error('Error comparing quotations:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.QUOTATIONS.ERROR.COMPARE_TITLE'),
        detail: this.translate.instant('INVENTORY.QUOTATIONS.ERROR.COMPARE_MSG'),
      });
    }
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    const statusMap: { [key: string]: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined } = {
      received: 'info',
      selected: 'success',
      rejected: 'danger',
    };
    return statusMap[status] || 'secondary';
  }
}

