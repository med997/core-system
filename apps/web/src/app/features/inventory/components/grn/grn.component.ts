import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { FormsModule } from '@angular/forms';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ContextService } from '../../../../core/services/context.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-grn',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule,
    InputNumberModule,
    DatePickerModule,
    Select,
    TextareaModule,
    FormsModule,
    TranslateModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="space-y-8 animate-fade-in">
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
              <i class="pi pi-check-square text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.GRN.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.GRN.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'INVENTORY.GRN.NEW_GRN' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="grns" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'INVENTORY.GRN.TABLE.NUMBER' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.GRN.TABLE.DATE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.GRN.TABLE.PURCHASE_ORDER' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.GRN.TABLE.ITEMS' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.GRN.TABLE.STATUS' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'INVENTORY.GRN.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-grn>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4 font-mono text-sm">{{ grn.grnNumber }}</td>
              <td class="p-4">{{ grn.grnDate | date:'short' }}</td>
              <td class="p-4">{{ grn.purchaseOrder?.orderNumber || '-' }}</td>
              <td class="p-4">{{ grn.items?.length || 0 }}</td>
              <td class="p-4">
                <p-tag [value]="grn.status" [severity]="getStatusSeverity(grn.status)"></p-tag>
              </td>
              <td class="p-4 text-end">
                <button 
                  (click)="viewGrn(grn)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-eye"></i>
                </button>
                <button 
                  *ngIf="grn.status === 'draft'" 
                  (click)="completeGrn(grn)" 
                  class="p-2 text-surface-400 hover:text-success-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-check"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- View GRN Dialog -->
      <p-dialog 
        [(visible)]="viewDialogVisible" 
        [header]="'INVENTORY.GRN.VIEW_GRN' | translate"
        [modal]="true"
        [style]="{width: '800px'}">
        <div class="space-y-4" *ngIf="selectedGrn">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.GRN.TABLE.NUMBER' | translate }}</label>
              <p class="font-mono text-sm">{{ selectedGrn.grnNumber }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.GRN.TABLE.DATE' | translate }}</label>
              <p>{{ selectedGrn.grnDate | date:'short' }}</p>
            </div>
          </div>
          
          <div *ngIf="selectedGrn.items && selectedGrn.items.length > 0">
            <label class="text-sm font-medium text-surface-500 mb-2 block">{{ 'INVENTORY.GRN.ITEMS' | translate }}</label>
            <div class="border rounded-lg overflow-hidden">
              <table class="w-full text-sm">
                <thead class="bg-surface-50">
                  <tr>
                    <th class="p-2 text-left">{{ 'INVENTORY.GRN.ITEM_NAME' | translate }}</th>
                    <th class="p-2 text-right">{{ 'INVENTORY.GRN.ORDERED_QTY' | translate }}</th>
                    <th class="p-2 text-right">{{ 'INVENTORY.GRN.RECEIVED_QTY' | translate }}</th>
                    <th class="p-2 text-right">{{ 'INVENTORY.GRN.ACCEPTED_QTY' | translate }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let item of selectedGrn.items" class="border-t">
                    <td class="p-2">{{ item.item?.name || '-' }}</td>
                    <td class="p-2 text-right">{{ item.orderedQuantity || 0 }}</td>
                    <td class="p-2 text-right">{{ item.receivedQuantity || 0 }}</td>
                    <td class="p-2 text-right">{{ item.acceptedQuantity || 0 }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </p-dialog>

      <!-- Create GRN Dialog -->
      <p-dialog 
        [(visible)]="createDialogVisible" 
        [header]="'INVENTORY.GRN.NEW_GRN' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '1200px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }">
        <div class="space-y-6">
          <!-- Basic Information -->
          <div>
            <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
              {{ 'INVENTORY.GRN.FORM.BASIC_INFO' | translate }}
            </h3>
            <div class="grid grid-cols-2 gap-4">
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.GRN.FORM.GRN_DATE' | translate }} *
                </label>
                <p-datepicker 
                  [(ngModel)]="currentGrn.grnDate" 
                  [showIcon]="true" 
                  dateFormat="yy-mm-dd" 
                  [style]="{ width: '100%' }"
                  [name]="'grnDate'">
                </p-datepicker>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.GRN.FORM.PURCHASE_ORDER' | translate }}
                </label>
                <p-select
                  [(ngModel)]="currentGrn.purchaseOrderId"
                  [options]="purchaseOrderOptions"
                  optionLabel="label"
                  optionValue="value"
                  [placeholder]="'INVENTORY.GRN.FORM.SELECT_PURCHASE_ORDER' | translate"
                  (onChange)="onPurchaseOrderChange()"
                  [showClear]="true"
                  [style]="{ width: '100%' }"
                  [name]="'purchaseOrderId'">
                </p-select>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.GRN.FORM.SUPPLIER' | translate }}
                </label>
                <p-select
                  [(ngModel)]="currentGrn.supplierId"
                  [options]="supplierOptions"
                  optionLabel="label"
                  optionValue="value"
                  [placeholder]="'INVENTORY.GRN.FORM.SELECT_SUPPLIER' | translate"
                  [showClear]="true"
                  [style]="{ width: '100%' }"
                  [name]="'supplierId'">
                </p-select>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.GRN.FORM.WAREHOUSE' | translate }}
                </label>
                <p-select
                  [(ngModel)]="currentGrn.warehouseId"
                  [options]="warehouseOptions"
                  optionLabel="label"
                  optionValue="value"
                  [placeholder]="'INVENTORY.GRN.FORM.SELECT_WAREHOUSE' | translate"
                  [showClear]="true"
                  [style]="{ width: '100%' }"
                  [name]="'warehouseId'">
                </p-select>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.GRN.FORM.DELIVERY_NOTE_NUMBER' | translate }}
                </label>
                <input
                  type="text"
                  pInputText
                  [(ngModel)]="currentGrn.deliveryNoteNumber"
                  [placeholder]="'INVENTORY.GRN.FORM.DELIVERY_NOTE_NUMBER_PLACEHOLDER' | translate"
                  [style]="{ width: '100%' }"
                  [name]="'deliveryNoteNumber'">
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.GRN.FORM.INVOICE_NUMBER' | translate }}
                </label>
                <input
                  type="text"
                  pInputText
                  [(ngModel)]="currentGrn.invoiceNumber"
                  [placeholder]="'INVENTORY.GRN.FORM.INVOICE_NUMBER_PLACEHOLDER' | translate"
                  [style]="{ width: '100%' }"
                  [name]="'invoiceNumber'">
              </div>
              <div class="field col-span-2">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.GRN.FORM.NOTES' | translate }}
                </label>
                <textarea
                  pInputTextarea
                  [(ngModel)]="currentGrn.notes"
                  rows="3"
                  [placeholder]="'INVENTORY.GRN.FORM.NOTES_PLACEHOLDER' | translate"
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
                {{ 'INVENTORY.GRN.FORM.ITEMS' | translate }} *
              </h3>
              <p-button
                [label]="'INVENTORY.GRN.FORM.ADD_ITEM' | translate"
                icon="pi pi-plus"
                (onClick)="addItem()"
                [text]="true"
                size="small">
              </p-button>
            </div>
            <div class="space-y-4">
              <div *ngFor="let item of currentGrn.items; let i = index" class="border border-surface-200 rounded-lg p-4 space-y-4">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-sm font-medium text-surface-700">
                    {{ 'INVENTORY.GRN.FORM.ITEM' | translate }} {{ i + 1 }}
                  </span>
                  <p-button
                    icon="pi pi-trash"
                    (onClick)="removeItem(i)"
                    [text]="true"
                    [severity]="'danger'"
                    size="small"
                    [disabled]="currentGrn.items.length === 1">
                  </p-button>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.GRN.FORM.ITEM_NAME' | translate }} *
                    </label>
                    <p-select
                      [(ngModel)]="item.itemId"
                      [options]="itemOptions"
                      optionLabel="label"
                      optionValue="value"
                      [placeholder]="'INVENTORY.GRN.FORM.SELECT_ITEM' | translate"
                      (onChange)="onItemChange(i)"
                      [style]="{ width: '100%' }"
                      [name]="'itemId_' + i">
                    </p-select>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.GRN.FORM.UNIT' | translate }}
                    </label>
                    <p-select
                      [(ngModel)]="item.unitId"
                      [options]="unitOptions"
                      optionLabel="label"
                      optionValue="value"
                      [placeholder]="'INVENTORY.GRN.FORM.SELECT_UNIT' | translate"
                      [showClear]="true"
                      [style]="{ width: '100%' }"
                      [name]="'unitId_' + i">
                    </p-select>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.GRN.FORM.ORDERED_QUANTITY' | translate }}
                    </label>
                    <p-inputNumber
                      [(ngModel)]="item.orderedQuantity"
                      [showButtons]="true"
                      [min]="0"
                      [style]="{ width: '100%' }"
                      [name]="'orderedQuantity_' + i">
                    </p-inputNumber>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.GRN.FORM.RECEIVED_QUANTITY' | translate }} *
                    </label>
                    <p-inputNumber
                      [(ngModel)]="item.receivedQuantity"
                      [showButtons]="true"
                      [min]="0.01"
                      (onInput)="item.acceptedQuantity = item.receivedQuantity; item.rejectedQuantity = 0"
                      [style]="{ width: '100%' }"
                      [name]="'receivedQuantity_' + i">
                    </p-inputNumber>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.GRN.FORM.ACCEPTED_QUANTITY' | translate }}
                    </label>
                    <p-inputNumber
                      [(ngModel)]="item.acceptedQuantity"
                      [showButtons]="true"
                      [min]="0"
                      [max]="item.receivedQuantity"
                      (onInput)="item.rejectedQuantity = (item.receivedQuantity || 0) - (item.acceptedQuantity || 0)"
                      [style]="{ width: '100%' }"
                      [name]="'acceptedQuantity_' + i">
                    </p-inputNumber>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.GRN.FORM.REJECTED_QUANTITY' | translate }}
                    </label>
                    <p-inputNumber
                      [(ngModel)]="item.rejectedQuantity"
                      [showButtons]="true"
                      [min]="0"
                      [readonly]="true"
                      [style]="{ width: '100%' }"
                      [name]="'rejectedQuantity_' + i">
                    </p-inputNumber>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.GRN.FORM.UNIT_COST' | translate }}
                    </label>
                    <p-inputNumber
                      [(ngModel)]="item.unitCost"
                      [showButtons]="true"
                      [min]="0"
                      mode="decimal"
                      [style]="{ width: '100%' }"
                      [name]="'unitCost_' + i">
                    </p-inputNumber>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.GRN.FORM.BATCH_NUMBER' | translate }}
                    </label>
                    <input
                      type="text"
                      pInputText
                      [(ngModel)]="item.batchNumber"
                      [placeholder]="'INVENTORY.GRN.FORM.BATCH_NUMBER_PLACEHOLDER' | translate"
                      [style]="{ width: '100%' }"
                      [name]="'batchNumber_' + i">
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.GRN.FORM.EXPIRY_DATE' | translate }}
                    </label>
                    <p-datepicker
                      [(ngModel)]="item.expiryDate"
                      [showIcon]="true"
                      dateFormat="yy-mm-dd"
                      [style]="{ width: '100%' }"
                      [name]="'expiryDate_' + i">
                    </p-datepicker>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.GRN.FORM.REJECTION_REASON' | translate }}
                    </label>
                    <input
                      type="text"
                      pInputText
                      [(ngModel)]="item.rejectionReason"
                      [placeholder]="'INVENTORY.GRN.FORM.REJECTION_REASON_PLACEHOLDER' | translate"
                      [style]="{ width: '100%' }"
                      [name]="'rejectionReason_' + i">
                  </div>
                  <div class="field col-span-2">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.GRN.FORM.ITEM_NOTES' | translate }}
                    </label>
                    <textarea
                      pInputTextarea
                      [(ngModel)]="item.notes"
                      rows="2"
                      [placeholder]="'INVENTORY.GRN.FORM.ITEM_NOTES_PLACEHOLDER' | translate"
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
            (onClick)="saveGrn()"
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
export class GrnComponent implements OnInit {
  grns: any[] = [];
  loading = false;
  viewDialogVisible = false;
  createDialogVisible = false;
  selectedGrn: any = null;
  currentBusinessId: string | null = null;
  currentBranchId: string | null = null;
  private contextService = inject(ContextService);
  
  // Screen Info
  screenInfo = SCREEN_INFO_DATA['inventory-grn'];

  // Create form data
  currentGrn: any = {
    grnDate: new Date(),
    purchaseOrderId: null,
    supplierId: null,
    warehouseId: null,
    deliveryNoteNumber: '',
    invoiceNumber: '',
    notes: '',
    items: []
  };
  saving = false;

  // Dropdown data
  purchaseOrders: any[] = [];
  purchaseOrderOptions: any[] = [];
  suppliers: any[] = [];
  supplierOptions: any[] = [];
  warehouses: any[] = [];
  warehouseOptions: any[] = [];
  items: any[] = [];
  itemOptions: any[] = [];
  units: any[] = [];
  unitOptions: any[] = [];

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
      this.loadGrns();
    });
  }

  async ngOnInit() {
    this.currentBusinessId = this.contextService.getCurrentBusinessId();
    this.currentBranchId = this.contextService.getCurrentBranchId();
    await Promise.all([
      this.loadGrns(),
      this.loadDropdowns()
    ]);
  }

  async loadDropdowns() {
    try {
      const [ordersResult, suppliersResult, warehousesResult, itemsResult, unitsResult] = await Promise.all([
        this.trpc.client.inventory.purchaseOrders.findAll.query({}),
        this.trpc.client.inventory.suppliers.findAll.query({}),
        this.trpc.client.inventory.warehouses.findAll.query({}),
        this.trpc.client.inventory.items.findAll.query({ page: 1, limit: 1000 }),
        this.trpc.client.inventory.units.findAll.query({ page: 1, limit: 1000 })
      ]);

      this.purchaseOrders = ordersResult.orders || [];
      this.purchaseOrderOptions = this.purchaseOrders
        .filter(po => po.status === 'approved' || po.status === 'completed')
        .map(po => ({
          label: `${po.orderNumber} - ${po.supplier?.name || ''}`,
          value: po.id,
          supplierId: po.supplierId,
          warehouseId: po.warehouseId,
          items: po.items || []
        }));

      this.suppliers = suppliersResult.suppliers || [];
      this.supplierOptions = this.suppliers.map(s => ({
        label: s.name,
        value: s.id
      }));

      this.warehouses = warehousesResult.warehouses || [];
      this.warehouseOptions = this.warehouses.map(w => ({
        label: w.name,
        value: w.id
      }));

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

  onPurchaseOrderChange() {
    if (this.currentGrn.purchaseOrderId) {
      const selectedPO = this.purchaseOrders.find(po => po.id === this.currentGrn.purchaseOrderId);
      if (selectedPO) {
        this.currentGrn.supplierId = selectedPO.supplierId;
        this.currentGrn.warehouseId = selectedPO.warehouseId;
        
        // Auto-fill items from purchase order
        if (selectedPO.items && selectedPO.items.length > 0) {
          this.currentGrn.items = selectedPO.items.map((poItem: any) => ({
            poItemId: poItem.id,
            itemId: poItem.itemId,
            orderedQuantity: poItem.quantity,
            receivedQuantity: poItem.quantity,
            acceptedQuantity: poItem.quantity,
            rejectedQuantity: 0,
            unitId: poItem.unitId,
            unitCost: poItem.unitPrice,
            batchNumber: null,
            serialNumbers: [],
            expiryDate: null,
            locationId: null,
            rejectionReason: null,
            notes: null
          }));
        }
        this.cdr.detectChanges();
      }
    }
  }

  onItemChange(itemIndex: number) {
    const item = this.currentGrn.items[itemIndex];
    if (item.itemId) {
      const selectedItem = this.items.find(i => i.id === item.itemId);
      if (selectedItem && selectedItem.unitId) {
        item.unitId = selectedItem.unitId;
      }
    }
  }

  async loadGrns() {
    try {
      this.loading = true;
      const result = await this.trpc.client.inventory.grn.findAll.query({
        ...(this.currentBranchId ? { branchId: this.currentBranchId } : {}),
      });
      this.grns = result.grns || [];
    } catch (error) {
      console.error('Error loading GRNs:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.GRN.ERROR.LOAD_TITLE'),
        detail: this.translate.instant('INVENTORY.GRN.ERROR.LOAD_MSG'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  openNew() {
    this.currentGrn = {
      grnDate: new Date(),
      purchaseOrderId: null,
      supplierId: null,
      warehouseId: null,
      deliveryNoteNumber: '',
      invoiceNumber: '',
      notes: '',
      items: [this.createEmptyItem()]
    };
    this.createDialogVisible = true;
  }

  createEmptyItem() {
    return {
      poItemId: null,
      itemId: null,
      orderedQuantity: 0,
      receivedQuantity: 0,
      acceptedQuantity: 0,
      rejectedQuantity: 0,
      unitId: null,
      unitCost: 0,
      batchNumber: null,
      serialNumbers: [],
      expiryDate: null,
      locationId: null,
      rejectionReason: null,
      notes: null
    };
  }

  addItem() {
    this.currentGrn.items.push(this.createEmptyItem());
  }

  removeItem(index: number) {
    this.currentGrn.items.splice(index, 1);
    if (this.currentGrn.items.length === 0) {
      this.currentGrn.items.push(this.createEmptyItem());
    }
  }

  async saveGrn() {
    // Validation
    if (!this.currentGrn.grnDate) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('INVENTORY.GRN.WARNING.VALIDATION'),
        detail: this.translate.instant('INVENTORY.GRN.WARNING.DATE_REQUIRED'),
      });
      return;
    }

    if (!this.currentGrn.items || this.currentGrn.items.length === 0) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('INVENTORY.GRN.WARNING.VALIDATION'),
        detail: this.translate.instant('INVENTORY.GRN.WARNING.ITEMS_REQUIRED'),
      });
      return;
    }

    // Validate items
    for (let i = 0; i < this.currentGrn.items.length; i++) {
      const item = this.currentGrn.items[i];
      if (!item.itemId || !item.receivedQuantity || item.receivedQuantity <= 0) {
        this.messageService.add({
          severity: 'warn',
          summary: this.translate.instant('INVENTORY.GRN.WARNING.VALIDATION'),
          detail: this.translate.instant('INVENTORY.GRN.WARNING.ITEM_INVALID', { index: i + 1 }),
        });
        return;
      }
      
      // Accepted quantity defaults to received if not set
      if (!item.acceptedQuantity) {
        item.acceptedQuantity = item.receivedQuantity;
      }
      
      // Rejected quantity = received - accepted
      item.rejectedQuantity = (item.receivedQuantity || 0) - (item.acceptedQuantity || 0);
    }

    this.saving = true;
    try {
      const grnData = {
        grnDate: this.currentGrn.grnDate,
        purchaseOrderId: this.currentGrn.purchaseOrderId || null,
        supplierId: this.currentGrn.supplierId || null,
        warehouseId: this.currentGrn.warehouseId || null,
        deliveryNoteNumber: this.currentGrn.deliveryNoteNumber || null,
        invoiceNumber: this.currentGrn.invoiceNumber || null,
        notes: this.currentGrn.notes || null,
        branchId: this.currentBranchId || undefined,
        items: this.currentGrn.items.map((item: any) => ({
          poItemId: item.poItemId || null,
          itemId: item.itemId,
          orderedQuantity: item.orderedQuantity ? Number(item.orderedQuantity) : null,
          receivedQuantity: Number(item.receivedQuantity),
          acceptedQuantity: item.acceptedQuantity ? Number(item.acceptedQuantity) : null,
          rejectedQuantity: item.rejectedQuantity ? Number(item.rejectedQuantity) : null,
          unitId: item.unitId || null,
          unitCost: item.unitCost ? Number(item.unitCost) : null,
          batchNumber: item.batchNumber || null,
          serialNumbers: item.serialNumbers || [],
          expiryDate: item.expiryDate || null,
          locationId: item.locationId || null,
          rejectionReason: item.rejectionReason || null,
          notes: item.notes || null,
        }))
      };

      await this.trpc.client.inventory.grn.create.mutate(grnData);
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('INVENTORY.GRN.SUCCESS.CREATED_TITLE'),
        detail: this.translate.instant('INVENTORY.GRN.SUCCESS.CREATED_MSG'),
      });
      this.createDialogVisible = false;
      await this.loadGrns();
    } catch (error: any) {
      console.error('Error creating GRN:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.GRN.ERROR.CREATE_TITLE'),
        detail: error.message || this.translate.instant('INVENTORY.GRN.ERROR.CREATE_MSG'),
      });
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }

  async viewGrn(grn: any) {
    try {
      const result = await this.trpc.client.inventory.grn.findOne.query({ 
        id: grn.id,
      });
      this.selectedGrn = result;
      this.viewDialogVisible = true;
    } catch (error) {
      console.error('Error loading GRN details:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.GRN.ERROR.LOAD_DETAILS_TITLE'),
        detail: this.translate.instant('INVENTORY.GRN.ERROR.LOAD_DETAILS_MSG'),
      });
    }
  }

  completeGrn(grn: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('INVENTORY.GRN.CONFIRM.COMPLETE_MESSAGE', { number: grn.grnNumber }),
      header: this.translate.instant('INVENTORY.GRN.CONFIRM.COMPLETE_HEADER'),
      icon: 'pi pi-check-circle',
      accept: async () => {
        try {
          await this.trpc.client.inventory.grn.complete.mutate({ id: grn.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('INVENTORY.GRN.SUCCESS.COMPLETED_TITLE'),
            detail: this.translate.instant('INVENTORY.GRN.SUCCESS.COMPLETED_MSG'),
          });
          await this.loadGrns();
        } catch (error) {
          console.error('Error completing GRN:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.GRN.ERROR.COMPLETE_TITLE'),
            detail: this.translate.instant('INVENTORY.GRN.ERROR.COMPLETE_MSG'),
          });
        }
      },
    });
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    const statusMap: { [key: string]: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined } = {
      draft: 'secondary',
      completed: 'success',
    };
    return statusMap[status] || 'secondary';
  }
}

