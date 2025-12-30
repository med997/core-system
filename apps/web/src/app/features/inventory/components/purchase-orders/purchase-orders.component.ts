import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { ContextService } from '../../../../core/services/context.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-purchase-orders',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    TagModule,
    ConfirmDialogModule,
    TranslateModule,
    FormsModule,
    InputNumberModule,
    DatePickerModule,
    Select,
    TextareaModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="space-y-8 animate-fade-in">
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
              <i class="pi pi-shopping-cart text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.PURCHASE_ORDERS.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.PURCHASE_ORDERS.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'INVENTORY.PURCHASE_ORDERS.NEW_ORDER' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="orders" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'INVENTORY.PURCHASE_ORDERS.TABLE.NUMBER' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.PURCHASE_ORDERS.TABLE.DATE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.PURCHASE_ORDERS.TABLE.SUPPLIER' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.PURCHASE_ORDERS.TABLE.TOTAL' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.PURCHASE_ORDERS.TABLE.STATUS' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'INVENTORY.PURCHASE_ORDERS.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-order>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4 font-mono text-sm">{{ order.orderNumber }}</td>
              <td class="p-4">{{ order.orderDate | date:'short' }}</td>
              <td class="p-4">{{ order.supplier?.name || '-' }}</td>
              <td class="p-4">{{ order.totalAmount | number:'1.2-2' }} YER</td>
              <td class="p-4">
                <p-tag [value]="order.status" [severity]="getStatusSeverity(order.status)"></p-tag>
              </td>
              <td class="p-4 text-end">
                <button 
                  (click)="viewOrder(order)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-eye"></i>
                </button>
                <button 
                  *ngIf="order.status === 'draft'" 
                  (click)="approveOrder(order)" 
                  class="p-2 text-surface-400 hover:text-success-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-check"></i>
                </button>
                <button 
                  *ngIf="order.status === 'draft'" 
                  (click)="cancelOrder(order)" 
                  class="p-2 text-surface-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-times"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- View Order Dialog -->
      <p-dialog 
        [(visible)]="viewDialogVisible" 
        [header]="'INVENTORY.PURCHASE_ORDERS.VIEW_ORDER' | translate"
        [modal]="true"
        [style]="{width: '800px'}">
        <div class="space-y-4" *ngIf="selectedOrder">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.PURCHASE_ORDERS.TABLE.NUMBER' | translate }}</label>
              <p class="font-mono text-sm">{{ selectedOrder.orderNumber }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.PURCHASE_ORDERS.TABLE.DATE' | translate }}</label>
              <p>{{ selectedOrder.orderDate | date:'short' }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.PURCHASE_ORDERS.TABLE.SUPPLIER' | translate }}</label>
              <p>{{ selectedOrder.supplier?.name || '-' }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.PURCHASE_ORDERS.TABLE.TOTAL' | translate }}</label>
              <p class="font-bold">{{ selectedOrder.totalAmount | number:'1.2-2' }} YER</p>
            </div>
          </div>
          
          <div *ngIf="selectedOrder.items && selectedOrder.items.length > 0">
            <label class="text-sm font-medium text-surface-500 mb-2 block">{{ 'INVENTORY.PURCHASE_ORDERS.ITEMS' | translate }}</label>
            <div class="border rounded-lg overflow-hidden">
              <table class="w-full text-sm">
                <thead class="bg-surface-50">
                  <tr>
                    <th class="p-2 text-left">{{ 'INVENTORY.PURCHASE_ORDERS.ITEM_NAME' | translate }}</th>
                    <th class="p-2 text-right">{{ 'INVENTORY.PURCHASE_ORDERS.QUANTITY' | translate }}</th>
                    <th class="p-2 text-right">{{ 'INVENTORY.PURCHASE_ORDERS.UNIT_PRICE' | translate }}</th>
                    <th class="p-2 text-right">{{ 'INVENTORY.PURCHASE_ORDERS.TOTAL' | translate }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let item of selectedOrder.items" class="border-t">
                    <td class="p-2">{{ item.item?.name || '-' }}</td>
                    <td class="p-2 text-right">{{ item.quantity }}</td>
                    <td class="p-2 text-right">{{ item.unitPrice | number:'1.2-2' }}</td>
                    <td class="p-2 text-right">{{ item.totalAmount | number:'1.2-2' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </p-dialog>

      <!-- Create Order Dialog -->
      <p-dialog 
        [(visible)]="createDialogVisible" 
        [header]="'INVENTORY.PURCHASE_ORDERS.NEW_ORDER' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '1000px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }">
        <div class="space-y-6">
          <!-- Basic Information -->
          <div>
            <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
              {{ 'INVENTORY.PURCHASE_ORDERS.FORM.BASIC_INFO' | translate }}
            </h3>
            <div class="grid grid-cols-2 gap-4">
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_ORDERS.FORM.ORDER_DATE' | translate }} *
                </label>
                <p-datepicker 
                  [(ngModel)]="currentOrder.orderDate" 
                  [showIcon]="true" 
                  dateFormat="yy-mm-dd" 
                  [style]="{ width: '100%' }"
                  [name]="'orderDate'">
                </p-datepicker>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_ORDERS.FORM.SUPPLIER' | translate }} *
                </label>
                <p-select
                  [(ngModel)]="currentOrder.supplierId"
                  [options]="supplierOptions"
                  optionLabel="label"
                  optionValue="value"
                  [placeholder]="'INVENTORY.PURCHASE_ORDERS.FORM.SELECT_SUPPLIER' | translate"
                  [style]="{ width: '100%' }"
                  [name]="'supplierId'">
                </p-select>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_ORDERS.FORM.PURCHASE_REQUEST' | translate }}
                </label>
                <p-select
                  [(ngModel)]="currentOrder.purchaseRequestId"
                  [options]="purchaseRequestOptions"
                  optionLabel="label"
                  optionValue="value"
                  [placeholder]="'INVENTORY.PURCHASE_ORDERS.FORM.SELECT_REQUEST' | translate"
                  [showClear]="true"
                  [style]="{ width: '100%' }"
                  [name]="'purchaseRequestId'">
                </p-select>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_ORDERS.FORM.QUOTATION' | translate }}
                </label>
                <p-select
                  [(ngModel)]="currentOrder.quotationId"
                  [options]="quotationOptions"
                  optionLabel="label"
                  optionValue="value"
                  [placeholder]="'INVENTORY.PURCHASE_ORDERS.FORM.SELECT_QUOTATION' | translate"
                  [showClear]="true"
                  [style]="{ width: '100%' }"
                  [name]="'quotationId'">
                </p-select>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_ORDERS.FORM.WAREHOUSE' | translate }}
                </label>
                <p-select
                  [(ngModel)]="currentOrder.warehouseId"
                  [options]="warehouseOptions"
                  optionLabel="label"
                  optionValue="value"
                  [placeholder]="'INVENTORY.PURCHASE_ORDERS.FORM.SELECT_WAREHOUSE' | translate"
                  [showClear]="true"
                  [style]="{ width: '100%' }"
                  [name]="'warehouseId'">
                </p-select>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_ORDERS.FORM.EXPECTED_DELIVERY' | translate }}
                </label>
                <p-datepicker
                  [(ngModel)]="currentOrder.expectedDelivery"
                  [showIcon]="true"
                  dateFormat="yy-mm-dd"
                  [style]="{ width: '100%' }"
                  [name]="'expectedDelivery'">
                </p-datepicker>
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_ORDERS.FORM.PAYMENT_TERMS' | translate }}
                </label>
                <input
                  type="text"
                  pInputText
                  [(ngModel)]="currentOrder.paymentTerms"
                  [placeholder]="'INVENTORY.PURCHASE_ORDERS.FORM.PAYMENT_TERMS_PLACEHOLDER' | translate"
                  [style]="{ width: '100%' }"
                  [name]="'paymentTerms'">
              </div>
              <div class="field">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_ORDERS.FORM.DELIVERY_TERMS' | translate }}
                </label>
                <input
                  type="text"
                  pInputText
                  [(ngModel)]="currentOrder.deliveryTerms"
                  [placeholder]="'INVENTORY.PURCHASE_ORDERS.FORM.DELIVERY_TERMS_PLACEHOLDER' | translate"
                  [style]="{ width: '100%' }"
                  [name]="'deliveryTerms'">
              </div>
              <div class="field col-span-2">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'INVENTORY.PURCHASE_ORDERS.FORM.NOTES' | translate }}
                </label>
                <textarea
                  pInputTextarea
                  [(ngModel)]="currentOrder.notes"
                  rows="3"
                  [placeholder]="'INVENTORY.PURCHASE_ORDERS.FORM.NOTES_PLACEHOLDER' | translate"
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
                {{ 'INVENTORY.PURCHASE_ORDERS.FORM.ITEMS' | translate }} *
              </h3>
              <p-button
                [label]="'INVENTORY.PURCHASE_ORDERS.FORM.ADD_ITEM' | translate"
                icon="pi pi-plus"
                (onClick)="addItem()"
                [text]="true"
                size="small">
              </p-button>
            </div>
            <div class="space-y-4">
              <div *ngFor="let item of currentOrder.items; let i = index" class="border border-surface-200 rounded-lg p-4 space-y-4">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-sm font-medium text-surface-700">
                    {{ 'INVENTORY.PURCHASE_ORDERS.FORM.ITEM' | translate }} {{ i + 1 }}
                  </span>
                  <div class="flex items-center gap-2">
                    <span class="text-sm font-bold text-primary-600">
                      {{ 'INVENTORY.PURCHASE_ORDERS.FORM.TOTAL' | translate }}: {{ calculateItemTotal(item) | number:'1.2-2' }} YER
                    </span>
                    <p-button
                      icon="pi pi-trash"
                      (onClick)="removeItem(i)"
                      [text]="true"
                      [severity]="'danger'"
                      size="small"
                      [disabled]="currentOrder.items.length === 1">
                    </p-button>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.PURCHASE_ORDERS.FORM.ITEM_NAME' | translate }} *
                    </label>
                    <p-select
                      [(ngModel)]="item.itemId"
                      [options]="itemOptions"
                      optionLabel="label"
                      optionValue="value"
                      [placeholder]="'INVENTORY.PURCHASE_ORDERS.FORM.SELECT_ITEM' | translate"
                      (onChange)="onItemChange(i)"
                      [style]="{ width: '100%' }"
                      [name]="'itemId_' + i">
                    </p-select>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.PURCHASE_ORDERS.FORM.QUANTITY' | translate }} *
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
                      {{ 'INVENTORY.PURCHASE_ORDERS.FORM.UNIT' | translate }}
                    </label>
                    <p-select
                      [(ngModel)]="item.unitId"
                      [options]="unitOptions"
                      optionLabel="label"
                      optionValue="value"
                      [placeholder]="'INVENTORY.PURCHASE_ORDERS.FORM.SELECT_UNIT' | translate"
                      [showClear]="true"
                      [style]="{ width: '100%' }"
                      [name]="'unitId_' + i">
                    </p-select>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.PURCHASE_ORDERS.FORM.UNIT_PRICE' | translate }} *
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
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.PURCHASE_ORDERS.FORM.DISCOUNT_PERCENT' | translate }}
                    </label>
                    <p-inputNumber
                      [(ngModel)]="item.discountPercent"
                      [showButtons]="true"
                      [min]="0"
                      [max]="100"
                      mode="decimal"
                      [style]="{ width: '100%' }"
                      [name]="'discountPercent_' + i">
                    </p-inputNumber>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.PURCHASE_ORDERS.FORM.DISCOUNT_AMOUNT' | translate }}
                    </label>
                    <p-inputNumber
                      [(ngModel)]="item.discountAmount"
                      [showButtons]="true"
                      [min]="0"
                      mode="decimal"
                      [style]="{ width: '100%' }"
                      [name]="'discountAmount_' + i">
                    </p-inputNumber>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.PURCHASE_ORDERS.FORM.TAX_PERCENT' | translate }}
                    </label>
                    <p-inputNumber
                      [(ngModel)]="item.taxPercent"
                      [showButtons]="true"
                      [min]="0"
                      [max]="100"
                      mode="decimal"
                      [style]="{ width: '100%' }"
                      [name]="'taxPercent_' + i">
                    </p-inputNumber>
                  </div>
                  <div class="field">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.PURCHASE_ORDERS.FORM.TAX_AMOUNT' | translate }}
                    </label>
                    <p-inputNumber
                      [(ngModel)]="item.taxAmount"
                      [showButtons]="true"
                      [min]="0"
                      mode="decimal"
                      [style]="{ width: '100%' }"
                      [name]="'taxAmount_' + i">
                    </p-inputNumber>
                  </div>
                  <div class="field col-span-2">
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'INVENTORY.PURCHASE_ORDERS.FORM.ITEM_NOTES' | translate }}
                    </label>
                    <textarea
                      pInputTextarea
                      [(ngModel)]="item.notes"
                      rows="2"
                      [placeholder]="'INVENTORY.PURCHASE_ORDERS.FORM.ITEM_NOTES_PLACEHOLDER' | translate"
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
                    {{ 'INVENTORY.PURCHASE_ORDERS.FORM.ORDER_TOTAL' | translate }}
                  </div>
                  <div class="text-2xl font-bold text-primary-600">
                    {{ calculateOrderTotal() | number:'1.2-2' }} YER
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
            (onClick)="saveOrder()"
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
export class PurchaseOrdersComponent implements OnInit {
  orders: any[] = [];
  loading = false;
  viewDialogVisible = false;
  createDialogVisible = false;
  selectedOrder: any = null;
  currentBusinessId: string | null = null;
  currentBranchId: string | null = null;
  private contextService = inject(ContextService);
  
  // Screen Info
  screenInfo = SCREEN_INFO_DATA['inventory-purchase-orders'];

  // Create form data
  currentOrder: any = {
    orderDate: new Date(),
    supplierId: null,
    purchaseRequestId: null,
    quotationId: null,
    paymentTerms: '',
    deliveryTerms: '',
    expectedDelivery: null,
    warehouseId: null,
    notes: '',
    items: []
  };
  saving = false;

  // Dropdown data
  suppliers: any[] = [];
  supplierOptions: any[] = [];
  purchaseRequests: any[] = [];
  purchaseRequestOptions: any[] = [];
  quotations: any[] = [];
  quotationOptions: any[] = [];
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
      this.loadOrders();
    });
  }

  async ngOnInit() {
    this.currentBusinessId = this.contextService.getCurrentBusinessId();
    this.currentBranchId = this.contextService.getCurrentBranchId();
    await Promise.all([
      this.loadOrders(),
      this.loadDropdowns()
    ]);
  }

  async loadDropdowns() {
    try {
      const [suppliersResult, itemsResult, unitsResult, warehousesResult, requestsResult, quotationsResult] = await Promise.all([
        this.trpc.client.inventory.suppliers.findAll.query({}),
        this.trpc.client.inventory.items.findAll.query({ page: 1, limit: 1000 }),
        this.trpc.client.inventory.units.findAll.query({ page: 1, limit: 1000 }),
        this.trpc.client.inventory.warehouses.findAll.query({}),
        this.trpc.client.inventory.purchaseRequests.findAll.query({}),
        this.trpc.client.inventory.quotations.findAll.query({})
      ]);

      this.suppliers = suppliersResult.suppliers || [];
      this.supplierOptions = this.suppliers.map(s => ({
        label: s.name,
        value: s.id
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

      this.warehouses = warehousesResult.warehouses || [];
      this.warehouseOptions = this.warehouses.map(w => ({
        label: w.name,
        value: w.id
      }));

      this.purchaseRequests = requestsResult.requests || [];
      this.purchaseRequestOptions = this.purchaseRequests
        .filter(r => r.status === 'approved')
        .map(r => ({
          label: `${r.requestNumber} - ${r.purpose || ''}`,
          value: r.id
        }));

      this.quotations = quotationsResult.quotations || [];
      this.quotationOptions = this.quotations
        .filter(q => q.status === 'selected')
        .map(q => ({
          label: `${q.quotationNumber || q.id} - ${q.supplier?.name || ''}`,
          value: q.id
        }));

      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading dropdowns:', error);
    }
  }

  async loadOrders() {
    try {
      this.loading = true;
      const result = await this.trpc.client.inventory.purchaseOrders.findAll.query({
        ...(this.currentBranchId ? { branchId: this.currentBranchId } : {}),
      });
      this.orders = result.orders || [];
    } catch (error) {
      console.error('Error loading purchase orders:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.PURCHASE_ORDERS.ERROR.LOAD_TITLE'),
        detail: this.translate.instant('INVENTORY.PURCHASE_ORDERS.ERROR.LOAD_MSG'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  openNew() {
    this.currentOrder = {
      orderDate: new Date(),
      supplierId: null,
      purchaseRequestId: null,
      quotationId: null,
      paymentTerms: '',
      deliveryTerms: '',
      expectedDelivery: null,
      warehouseId: null,
      notes: '',
      items: [this.createEmptyItem()]
    };
    this.createDialogVisible = true;
  }

  createEmptyItem() {
    return {
      itemId: null,
      quantity: 1,
      unitId: null,
      unitPrice: 0,
      discountPercent: 0,
      discountAmount: 0,
      taxPercent: 0,
      taxAmount: 0,
      notes: ''
    };
  }

  addItem() {
    this.currentOrder.items.push(this.createEmptyItem());
  }

  removeItem(index: number) {
    this.currentOrder.items.splice(index, 1);
    if (this.currentOrder.items.length === 0) {
      this.currentOrder.items.push(this.createEmptyItem());
    }
  }

  onItemChange(itemIndex: number) {
    const item = this.currentOrder.items[itemIndex];
    if (item.itemId) {
      const selectedItem = this.items.find(i => i.id === item.itemId);
      if (selectedItem && selectedItem.unitId) {
        item.unitId = selectedItem.unitId;
      }
    }
  }

  calculateItemTotal(item: any): number {
    const subtotal = (item.quantity || 0) * (item.unitPrice || 0);
    const discount = item.discountAmount || (subtotal * (item.discountPercent || 0) / 100);
    const afterDiscount = subtotal - discount;
    const tax = item.taxAmount || (afterDiscount * (item.taxPercent || 0) / 100);
    return afterDiscount + tax;
  }

  calculateOrderTotal(): number {
    return this.currentOrder.items.reduce((sum: number, item: any) => sum + this.calculateItemTotal(item), 0);
  }

  async saveOrder() {
    // Validation
    if (!this.currentOrder.orderDate) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('INVENTORY.PURCHASE_ORDERS.WARNING.VALIDATION'),
        detail: this.translate.instant('INVENTORY.PURCHASE_ORDERS.WARNING.DATE_REQUIRED'),
      });
      return;
    }

    if (!this.currentOrder.supplierId) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('INVENTORY.PURCHASE_ORDERS.WARNING.VALIDATION'),
        detail: this.translate.instant('INVENTORY.PURCHASE_ORDERS.WARNING.SUPPLIER_REQUIRED'),
      });
      return;
    }

    if (!this.currentOrder.items || this.currentOrder.items.length === 0) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('INVENTORY.PURCHASE_ORDERS.WARNING.VALIDATION'),
        detail: this.translate.instant('INVENTORY.PURCHASE_ORDERS.WARNING.ITEMS_REQUIRED'),
      });
      return;
    }

    // Validate items
    for (let i = 0; i < this.currentOrder.items.length; i++) {
      const item = this.currentOrder.items[i];
      if (!item.itemId || !item.quantity || item.quantity <= 0 || !item.unitPrice || item.unitPrice <= 0) {
        this.messageService.add({
          severity: 'warn',
          summary: this.translate.instant('INVENTORY.PURCHASE_ORDERS.WARNING.VALIDATION'),
          detail: this.translate.instant('INVENTORY.PURCHASE_ORDERS.WARNING.ITEM_INVALID', { index: i + 1 }),
        });
        return;
      }
    }

    this.saving = true;
    try {
      const orderData = {
        orderDate: this.currentOrder.orderDate,
        supplierId: this.currentOrder.supplierId,
        purchaseRequestId: this.currentOrder.purchaseRequestId || null,
        quotationId: this.currentOrder.quotationId || null,
        paymentTerms: this.currentOrder.paymentTerms || null,
        deliveryTerms: this.currentOrder.deliveryTerms || null,
        expectedDelivery: this.currentOrder.expectedDelivery || null,
        warehouseId: this.currentOrder.warehouseId || null,
        notes: this.currentOrder.notes || null,
        branchId: this.currentBranchId || undefined,
        items: this.currentOrder.items.map((item: any) => ({
          itemId: item.itemId,
          quantity: Number(item.quantity),
          unitId: item.unitId || null,
          unitPrice: Number(item.unitPrice),
          discountPercent: item.discountPercent ? Number(item.discountPercent) : null,
          discountAmount: item.discountAmount ? Number(item.discountAmount) : null,
          taxPercent: item.taxPercent ? Number(item.taxPercent) : null,
          taxAmount: item.taxAmount ? Number(item.taxAmount) : null,
          notes: item.notes || null,
        }))
      };

      await this.trpc.client.inventory.purchaseOrders.create.mutate(orderData);
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('INVENTORY.PURCHASE_ORDERS.SUCCESS.CREATED_TITLE'),
        detail: this.translate.instant('INVENTORY.PURCHASE_ORDERS.SUCCESS.CREATED_MSG'),
      });
      this.createDialogVisible = false;
      await this.loadOrders();
    } catch (error: any) {
      console.error('Error creating purchase order:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.PURCHASE_ORDERS.ERROR.CREATE_TITLE'),
        detail: error.message || this.translate.instant('INVENTORY.PURCHASE_ORDERS.ERROR.CREATE_MSG'),
      });
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }

  async viewOrder(order: any) {
    try {
      const result = await this.trpc.client.inventory.purchaseOrders.findOne.query({ 
        id: order.id,
      });
      this.selectedOrder = result;
      this.viewDialogVisible = true;
    } catch (error) {
      console.error('Error loading order details:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.PURCHASE_ORDERS.ERROR.LOAD_DETAILS_TITLE'),
        detail: this.translate.instant('INVENTORY.PURCHASE_ORDERS.ERROR.LOAD_DETAILS_MSG'),
      });
    }
  }

  approveOrder(order: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('INVENTORY.PURCHASE_ORDERS.CONFIRM.APPROVE_MESSAGE', { number: order.orderNumber }),
      header: this.translate.instant('INVENTORY.PURCHASE_ORDERS.CONFIRM.APPROVE_HEADER'),
      icon: 'pi pi-check-circle',
      accept: async () => {
        try {
          await this.trpc.client.inventory.purchaseOrders.approve.mutate({ id: order.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('INVENTORY.PURCHASE_ORDERS.SUCCESS.APPROVED_TITLE'),
            detail: this.translate.instant('INVENTORY.PURCHASE_ORDERS.SUCCESS.APPROVED_MSG'),
          });
          await this.loadOrders();
        } catch (error) {
          console.error('Error approving order:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.PURCHASE_ORDERS.ERROR.APPROVE_TITLE'),
            detail: this.translate.instant('INVENTORY.PURCHASE_ORDERS.ERROR.APPROVE_MSG'),
          });
        }
      },
    });
  }

  cancelOrder(order: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('INVENTORY.PURCHASE_ORDERS.CONFIRM.CANCEL_MESSAGE', { number: order.orderNumber }),
      header: this.translate.instant('INVENTORY.PURCHASE_ORDERS.CONFIRM.CANCEL_HEADER'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.inventory.purchaseOrders.cancel.mutate({ id: order.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('INVENTORY.PURCHASE_ORDERS.SUCCESS.CANCELLED_TITLE'),
            detail: this.translate.instant('INVENTORY.PURCHASE_ORDERS.SUCCESS.CANCELLED_MSG'),
          });
          await this.loadOrders();
        } catch (error) {
          console.error('Error cancelling order:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.PURCHASE_ORDERS.ERROR.CANCEL_TITLE'),
            detail: this.translate.instant('INVENTORY.PURCHASE_ORDERS.ERROR.CANCEL_MSG'),
          });
        }
      },
    });
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    const statusMap: { [key: string]: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined } = {
      draft: 'secondary',
      approved: 'success',
      cancelled: 'danger',
      completed: 'info',
    };
    return statusMap[status] || 'secondary';
  }
}

