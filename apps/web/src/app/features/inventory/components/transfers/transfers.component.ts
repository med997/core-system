import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { Select } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-transfers',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    InputTextModule,
    InputNumberModule,
    TextareaModule,
    Select,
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
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.TRANSFERS.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.TRANSFERS.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'INVENTORY.TRANSFERS.NEW_TRANSFER' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="transfers" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'INVENTORY.TRANSFERS.TABLE.DATE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.TRANSFERS.TABLE.FROM_WAREHOUSE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.TRANSFERS.TABLE.TO_WAREHOUSE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.TRANSFERS.TABLE.ITEMS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-transfer>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0">
              <td class="p-4">{{ transfer.date | date:'short' }}</td>
              <td class="p-4">{{ transfer.fromWarehouse?.name || '-' }}</td>
              <td class="p-4">{{ transfer.toWarehouse?.name || '-' }}</td>
              <td class="p-4">{{ transfer.items?.length || 0 }}</td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- Transfer Dialog -->
      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="'INVENTORY.TRANSFERS.NEW_TRANSFER' | translate"
        [modal]="true"
        [style]="{width: '700px'}">
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.TRANSFERS.FORM.FROM_WAREHOUSE' | translate }} *</label>
              <p-select 
                [options]="warehouseOptions" 
                [(ngModel)]="currentTransfer.fromWarehouseId"
                [placeholder]="'INVENTORY.TRANSFERS.FORM.SELECT_WAREHOUSE' | translate"
                class="w-full"
                optionLabel="label"
                optionValue="value">
              </p-select>
            </div>
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.TRANSFERS.FORM.TO_WAREHOUSE' | translate }} *</label>
              <p-select 
                [options]="warehouseOptions" 
                [(ngModel)]="currentTransfer.toWarehouseId"
                [placeholder]="'INVENTORY.TRANSFERS.FORM.SELECT_WAREHOUSE' | translate"
                class="w-full"
                optionLabel="label"
                optionValue="value">
              </p-select>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.TRANSFERS.FORM.ITEMS' | translate }} *</label>
            <div class="space-y-2">
              <div *ngFor="let item of currentTransfer.items; let i = index" class="flex gap-2 items-end">
                <div class="flex-1">
                  <p-select 
                    [options]="itemOptions" 
                    [(ngModel)]="item.itemId"
                    [placeholder]="'INVENTORY.TRANSFERS.FORM.SELECT_ITEM' | translate"
                    class="w-full"
                    optionLabel="label"
                    optionValue="value">
                  </p-select>
                </div>
                <div class="w-32">
                  <p-inputNumber 
                    [(ngModel)]="item.quantity" 
                    [showButtons]="true" 
                    class="w-full" 
                    [min]="0.01"
                    [placeholder]="'INVENTORY.TRANSFERS.FORM.QUANTITY' | translate">
                  </p-inputNumber>
                </div>
                <p-button 
                  icon="pi pi-trash" 
                  (onClick)="removeItem(i)" 
                  [text]="true"
                  severity="danger">
                </p-button>
              </div>
              <p-button 
                [label]="'INVENTORY.TRANSFERS.ADD_ITEM' | translate" 
                icon="pi pi-plus" 
                (onClick)="addItem()" 
                [text]="true"
                styleClass="mt-2">
              </p-button>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.TRANSFERS.FORM.NOTES' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="currentTransfer.notes" rows="3" class="w-full"></textarea>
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
            (onClick)="saveTransfer()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <p-toast></p-toast>
    </div>
  `
})
export class TransfersComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['inventory-transfers'];
  transfers: any[] = [];
  loading = false;
  dialogVisible = false;
  currentTransfer: any = {
    items: [],
  };
  items: any[] = [];
  warehouses: any[] = [];
  itemOptions: any[] = [];
  warehouseOptions: any[] = [];

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await Promise.all([this.loadTransfers(), this.loadItems(), this.loadWarehouses()]);
  }

  async loadTransfers() {
    try {
      this.loading = true;
      // Transfers are stored as movements with type 'transfer'
      const result = await this.trpc.client.inventory.movements.findAll.query({ movementType: 'transfer' });
      this.transfers = result.movements || [];
    } catch (error) {
      console.error('Error loading transfers:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.TRANSFERS.ERROR.LOAD_TITLE'),
        detail: this.translate.instant('INVENTORY.TRANSFERS.ERROR.LOAD_MSG'),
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
    this.currentTransfer = {
      fromWarehouseId: null,
      toWarehouseId: null,
      items: [{ itemId: null, quantity: 0 }],
      notes: '',
    };
    this.dialogVisible = true;
  }

  addItem() {
    this.currentTransfer.items.push({ itemId: null, quantity: 0 });
  }

  removeItem(index: number) {
    this.currentTransfer.items.splice(index, 1);
  }

  async saveTransfer() {
    try {
      await this.trpc.client.inventory.transfers.create.mutate(this.currentTransfer);
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('INVENTORY.TRANSFERS.SUCCESS.CREATED_TITLE'),
        detail: this.translate.instant('INVENTORY.TRANSFERS.SUCCESS.CREATED_MSG'),
      });
      this.dialogVisible = false;
      await this.loadTransfers();
    } catch (error: any) {
      console.error('Error creating transfer:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.TRANSFERS.ERROR.SAVE_TITLE'),
        detail: error.message || this.translate.instant('INVENTORY.TRANSFERS.ERROR.SAVE_MSG'),
      });
    }
  }
}

