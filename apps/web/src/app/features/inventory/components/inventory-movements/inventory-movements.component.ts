import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { Select } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-inventory-movements',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputNumberModule,
    InputTextModule,
    TextareaModule,
    Select,
    ToastModule,
    TranslateModule,
    FormsModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="space-y-8 animate-fade-in">
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
              <i class="pi pi-arrows-h text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.MOVEMENTS.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.MOVEMENTS.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'INVENTORY.MOVEMENTS.NEW_MOVEMENT' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="movements" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'INVENTORY.MOVEMENTS.TABLE.DATE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.MOVEMENTS.TABLE.NUMBER' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.MOVEMENTS.TABLE.TYPE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.MOVEMENTS.TABLE.ITEM' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.MOVEMENTS.TABLE.QUANTITY' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.MOVEMENTS.TABLE.WAREHOUSE' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'INVENTORY.MOVEMENTS.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-movement>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4">{{ movement.movementDate | date:'short' }}</td>
              <td class="p-4 font-mono text-sm">{{ movement.movementNumber }}</td>
              <td class="p-4">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-50 text-primary-700 border border-primary-100">
                  {{ movement.movementType }}
                </span>
              </td>
              <td class="p-4">{{ movement.item?.name || '-' }}</td>
              <td class="p-4">{{ movement.quantity }}</td>
              <td class="p-4">{{ movement.toWarehouse?.name || movement.fromWarehouse?.name || '-' }}</td>
              <td class="p-4 text-end">
                <button 
                  (click)="viewMovement(movement)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-eye"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- Movement Dialog -->
      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="'INVENTORY.MOVEMENTS.NEW_MOVEMENT' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '700px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.MOVEMENTS.FORM.TYPE' | translate }} *</label>
            <p-select 
              [options]="movementTypes" 
              [(ngModel)]="currentMovement.movementType"
              [placeholder]="'INVENTORY.MOVEMENTS.FORM.SELECT_TYPE' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>

          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.MOVEMENTS.FORM.ITEM' | translate }} *</label>
            <p-select 
              [options]="itemOptions" 
              [(ngModel)]="currentMovement.itemId"
              [placeholder]="'INVENTORY.MOVEMENTS.FORM.SELECT_ITEM' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>

          <div *ngIf="currentMovement.movementType === 'in' || currentMovement.movementType === 'transfer'">
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.MOVEMENTS.FORM.TO_WAREHOUSE' | translate }}</label>
            <p-select 
              [options]="warehouseOptions" 
              [(ngModel)]="currentMovement.toWarehouseId"
              [placeholder]="'INVENTORY.MOVEMENTS.FORM.SELECT_WAREHOUSE' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>

          <div *ngIf="currentMovement.movementType === 'out' || currentMovement.movementType === 'transfer'">
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.MOVEMENTS.FORM.FROM_WAREHOUSE' | translate }}</label>
            <p-select 
              [options]="warehouseOptions" 
              [(ngModel)]="currentMovement.fromWarehouseId"
              [placeholder]="'INVENTORY.MOVEMENTS.FORM.SELECT_WAREHOUSE' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>

          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.MOVEMENTS.FORM.QUANTITY' | translate }} *</label>
            <p-inputNumber [(ngModel)]="currentMovement.quantity" [showButtons]="true" class="w-full" [min]="0.01"></p-inputNumber>
          </div>

          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.MOVEMENTS.FORM.UNIT_COST' | translate }}</label>
            <p-inputNumber [(ngModel)]="currentMovement.unitCost" [showButtons]="true" class="w-full" [min]="0"></p-inputNumber>
          </div>

          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.MOVEMENTS.FORM.NOTES' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="currentMovement.notes" rows="3" class="w-full"></textarea>
          </div>
        </div>

        <ng-template pTemplate="footer">
          <p-button 
            [label]="'COMMON.CANCEL' | translate" 
            icon="pi pi-times" 
            (onClick)="dialogVisible = false" 
            [text]="true">
          </p-button>
          <p-button 
            [label]="'COMMON.SAVE' | translate" 
            icon="pi pi-check" 
            (onClick)="saveMovement()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <!-- View Movement Dialog -->
      <p-dialog 
        [(visible)]="viewDialogVisible" 
        [header]="'INVENTORY.MOVEMENTS.VIEW_MOVEMENT' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '700px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }">
        <div class="space-y-3" *ngIf="selectedMovement">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.MOVEMENTS.TABLE.NUMBER' | translate }}</label>
              <p class="font-mono text-sm">{{ selectedMovement.movementNumber }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.MOVEMENTS.TABLE.DATE' | translate }}</label>
              <p>{{ selectedMovement.movementDate | date:'short' }}</p>
            </div>
          </div>
          <div>
            <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.MOVEMENTS.TABLE.ITEM' | translate }}</label>
            <p>{{ selectedMovement.item?.name || '-' }}</p>
          </div>
          <div>
            <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.MOVEMENTS.TABLE.QUANTITY' | translate }}</label>
            <p>{{ selectedMovement.quantity }}</p>
          </div>
          <div *ngIf="selectedMovement.notes">
            <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.MOVEMENTS.FORM.NOTES' | translate }}</label>
            <p>{{ selectedMovement.notes }}</p>
          </div>
        </div>
      </p-dialog>

      <p-toast></p-toast>
    </div>
  `
})
export class InventoryMovementsComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['inventory-movements'];
  movements: any[] = [];
  loading = false;
  dialogVisible = false;
  viewDialogVisible = false;
  currentMovement: any = {};
  selectedMovement: any = null;
  items: any[] = [];
  warehouses: any[] = [];
  itemOptions: any[] = [];
  warehouseOptions: any[] = [];
  movementTypes = [
    { label: 'IN', value: 'in' },
    { label: 'OUT', value: 'out' },
    { label: 'TRANSFER', value: 'transfer' },
    { label: 'ADJUSTMENT', value: 'adjustment' },
  ];

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await Promise.all([this.loadMovements(), this.loadItems(), this.loadWarehouses()]);
  }

  async loadMovements() {
    try {
      this.loading = true;
      const result = await this.trpc.client.inventory.movements.findAll.query({});
      this.movements = result.movements || [];
    } catch (error) {
      console.error('Error loading movements:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.MOVEMENTS.ERROR.LOAD_TITLE'),
        detail: this.translate.instant('INVENTORY.MOVEMENTS.ERROR.LOAD_MSG'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async loadItems() {
    try {
      const result = await this.trpc.client.inventory.items.findAll.query({});
      this.items = result.items || [];
      this.itemOptions = this.items.map(item => ({
        label: `${item.code} - ${item.name}`,
        value: item.id,
      }));
    } catch (error) {
      console.error('Error loading items:', error);
    }
  }

  async loadWarehouses() {
    try {
      const result = await this.trpc.client.inventory.warehouses.findAll.query();
      this.warehouses = result || [];
      this.warehouseOptions = this.warehouses.map(wh => ({
        label: wh.name,
        value: wh.id,
      }));
    } catch (error) {
      console.error('Error loading warehouses:', error);
    }
  }

  openNew() {
    this.currentMovement = {
      movementType: 'in',
    };
    this.dialogVisible = true;
  }

  viewMovement(movement: any) {
    this.selectedMovement = movement;
    this.viewDialogVisible = true;
  }

  async saveMovement() {
    try {
      await this.trpc.client.inventory.movements.create.mutate(this.currentMovement);
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('INVENTORY.MOVEMENTS.SUCCESS.CREATED_TITLE'),
        detail: this.translate.instant('INVENTORY.MOVEMENTS.SUCCESS.CREATED_MSG'),
      });
      this.dialogVisible = false;
      await this.loadMovements();
    } catch (error: any) {
      console.error('Error creating movement:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.MOVEMENTS.ERROR.SAVE_TITLE'),
        detail: error.message || this.translate.instant('INVENTORY.MOVEMENTS.ERROR.SAVE_MSG'),
      });
    }
  }
}

