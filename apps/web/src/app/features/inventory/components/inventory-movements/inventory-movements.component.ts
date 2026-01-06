import { Component, OnInit, ChangeDetectorRef, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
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
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-inventory-movements',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    DialogModule,
    InputNumberModule,
    InputTextModule,
    TextareaModule,
    Select,
    ToastModule,
    TranslateModule,
    FormsModule,
    BaseTableComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="space-y-8 animate-fade-in">
      <app-base-table #baseTable [config]="tableConfig"></app-base-table>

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
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['inventory-movements'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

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
  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    await Promise.all([this.loadItems(), this.loadWarehouses()]);
    this.initializeTableConfig();
    this.cdr.detectChanges();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-arrows-h',
        title: 'INVENTORY.MOVEMENTS.TITLE',
        subtitle: 'INVENTORY.MOVEMENTS.SUBTITLE',
        addButton: {
          label: 'INVENTORY.MOVEMENTS.NEW_MOVEMENT',
          handler: () => this.openNew(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'movementDate',
          header: 'INVENTORY.MOVEMENTS.TABLE.DATE',
          type: 'date',
          sortable: true,
        },
        {
          field: 'movementNumber',
          header: 'INVENTORY.MOVEMENTS.TABLE.NUMBER',
          type: 'text',
          sortable: true,
          template: (row: any) => `<span class="font-mono text-sm">${row.movementNumber || '-'}</span>`,
        },
        {
          field: 'movementType',
          header: 'INVENTORY.MOVEMENTS.TABLE.TYPE',
          type: 'tag',
          sortable: true,
          tagValueKey: (value: any) => value?.toUpperCase() || '',
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              in: 'success',
              out: 'danger',
              transfer: 'info',
              adjustment: 'warn',
            };
            return map[value] || 'secondary';
          },
        },
        {
          field: 'item',
          header: 'INVENTORY.MOVEMENTS.TABLE.ITEM',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.item?.name || '-',
        },
        {
          field: 'quantity',
          header: 'INVENTORY.MOVEMENTS.TABLE.QUANTITY',
          type: 'number',
          sortable: true,
        },
        {
          field: 'warehouse',
          header: 'INVENTORY.MOVEMENTS.TABLE.WAREHOUSE',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.toWarehouse?.name || row.fromWarehouse?.name || '-',
        },
      ],
      filters: [
        {
          field: 'search',
          type: 'text',
          label: 'INVENTORY.MOVEMENTS.SEARCH',
          placeholder: 'INVENTORY.MOVEMENTS.SEARCH_PLACEHOLDER',
        },
        {
          field: 'movementType',
          type: 'select',
          label: 'INVENTORY.MOVEMENTS.FORM.TYPE',
          placeholder: 'INVENTORY.MOVEMENTS.FORM.SELECT_TYPE',
          options: this.movementTypes.map(mt => ({
            label: mt.label,
            value: mt.value,
          })),
        },
        {
          field: 'itemId',
          type: 'select',
          label: 'INVENTORY.MOVEMENTS.FORM.ITEM',
          placeholder: 'INVENTORY.MOVEMENTS.FORM.SELECT_ITEM',
          options: this.itemOptions,
        },
        {
          field: 'warehouseId',
          type: 'select',
          label: 'INVENTORY.MOVEMENTS.TABLE.WAREHOUSE',
          placeholder: 'INVENTORY.MOVEMENTS.FORM.SELECT_WAREHOUSE',
          options: this.warehouseOptions,
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'COMMON.VIEW',
          handler: (row: any) => this.viewMovement(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {
            search: params.search || undefined,
            movementType: params.movementType || undefined,
            itemId: params.itemId || undefined,
            warehouseId: params.warehouseId || undefined,
            page: params.page || 1,
            limit: params.limit || 20,
          };
          const result: any = await this.trpc.client.inventory.movements.findAll.query(queryParams);
          if (Array.isArray(result)) {
            return {
              items: result || [],
              total: result?.length || 0,
            };
          }
          return {
            items: result?.movements || result || [],
            total: result?.pagination?.total || result?.movements?.length || 0,
          };
        } catch (error: any) {
          console.error('Error loading movements:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.MOVEMENTS.ERROR.LOAD_TITLE'),
            detail: this.translate.instant('INVENTORY.MOVEMENTS.ERROR.LOAD_MSG'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'INVENTORY.MOVEMENTS.NO_DATA',
    };
    this.cdr.detectChanges();
  }

  async loadItems() {
    try {
      const result = await this.trpc.client.inventory.items.findAll.query({});
      this.items = Array.isArray(result) ? result : (result?.items || []);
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
      this.warehouses = Array.isArray(result) ? result : (result?.items || result || []);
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
      this.baseTable?.reload();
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

