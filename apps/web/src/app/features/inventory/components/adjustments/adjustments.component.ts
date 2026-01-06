import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { Select } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-adjustments',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    ConfirmDialogModule,
    InputTextModule,
    InputNumberModule,
    TextareaModule,
    Select,
    TagModule,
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
              <i class="pi pi-sliders-h text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.ADJUSTMENTS.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.ADJUSTMENTS.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'INVENTORY.ADJUSTMENTS.NEW_ADJUSTMENT' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="adjustments" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'INVENTORY.ADJUSTMENTS.TABLE.NUMBER' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.ADJUSTMENTS.TABLE.DATE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.ADJUSTMENTS.TABLE.TYPE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.ADJUSTMENTS.TABLE.WAREHOUSE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.ADJUSTMENTS.TABLE.STATUS' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'INVENTORY.ADJUSTMENTS.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-adjustment>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4 font-mono text-sm">{{ adjustment.adjustmentNumber }}</td>
              <td class="p-4">{{ adjustment.adjustmentDate | date:'short' }}</td>
              <td class="p-4">
                <p-tag [value]="adjustment.adjustmentType" [severity]="getTypeSeverity(adjustment.adjustmentType)"></p-tag>
              </td>
              <td class="p-4">{{ adjustment.warehouseId || '-' }}</td>
              <td class="p-4">
                <p-tag [value]="adjustment.status" [severity]="getStatusSeverity(adjustment.status)"></p-tag>
              </td>
              <td class="p-4 text-end">
                <button 
                  (click)="viewAdjustment(adjustment)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-eye"></i>
                </button>
                <button 
                  *ngIf="adjustment.status === 'draft'" 
                  (click)="approveAdjustment(adjustment)" 
                  class="p-2 text-surface-400 hover:text-success-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-check"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- Adjustment Dialog -->
      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="'INVENTORY.ADJUSTMENTS.NEW_ADJUSTMENT' | translate"
        [modal]="true"
        [style]="{width: '700px'}">
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.ADJUSTMENTS.FORM.WAREHOUSE' | translate }} *</label>
              <p-select 
                [options]="warehouseOptions" 
                [(ngModel)]="currentAdjustment.warehouseId"
                [placeholder]="'INVENTORY.ADJUSTMENTS.FORM.SELECT_WAREHOUSE' | translate"
                class="w-full"
                optionLabel="label"
                optionValue="value">
              </p-select>
            </div>
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.ADJUSTMENTS.FORM.TYPE' | translate }} *</label>
              <p-select 
                [options]="adjustmentTypes" 
                [(ngModel)]="currentAdjustment.adjustmentType"
                [placeholder]="'INVENTORY.ADJUSTMENTS.FORM.SELECT_TYPE' | translate"
                class="w-full"
                optionLabel="label"
                optionValue="value">
              </p-select>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.ADJUSTMENTS.FORM.REASON' | translate }}</label>
            <input type="text" pInputText [(ngModel)]="currentAdjustment.reason" class="w-full" />
          </div>

          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.ADJUSTMENTS.FORM.ITEMS' | translate }} *</label>
            <div class="space-y-2">
              <div *ngFor="let item of currentAdjustment.items; let i = index" class="flex gap-2 items-end">
                <div class="flex-1">
                  <p-select 
                    [options]="itemOptions" 
                    [(ngModel)]="item.itemId"
                    [placeholder]="'INVENTORY.ADJUSTMENTS.FORM.SELECT_ITEM' | translate"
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
                    [placeholder]="'INVENTORY.ADJUSTMENTS.FORM.QUANTITY' | translate">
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
                [label]="'INVENTORY.ADJUSTMENTS.ADD_ITEM' | translate" 
                icon="pi pi-plus" 
                (onClick)="addItem()" 
                [text]="true"
                styleClass="mt-2">
              </p-button>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.ADJUSTMENTS.FORM.NOTES' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="currentAdjustment.notes" rows="3" class="w-full"></textarea>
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
            (onClick)="saveAdjustment()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <!-- View Adjustment Dialog -->
      <p-dialog 
        [(visible)]="viewDialogVisible" 
        [header]="'INVENTORY.ADJUSTMENTS.VIEW_ADJUSTMENT' | translate"
        [modal]="true"
        [style]="{width: '800px'}">
        <div class="space-y-4" *ngIf="selectedAdjustment">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.ADJUSTMENTS.TABLE.NUMBER' | translate }}</label>
              <p class="font-mono text-sm">{{ selectedAdjustment.adjustmentNumber }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.ADJUSTMENTS.TABLE.DATE' | translate }}</label>
              <p>{{ selectedAdjustment.adjustmentDate | date:'short' }}</p>
            </div>
          </div>
        </div>
      </p-dialog>

      <p-confirmDialog [style]="{width: '450px'}"></p-confirmDialog>
      <p-toast></p-toast>
    </div>
  `
})
export class AdjustmentsComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['inventory-adjustments'];
  adjustments: any[] = [];
  loading = false;
  dialogVisible = false;
  viewDialogVisible = false;
  currentAdjustment: any = {
    items: [],
  };
  selectedAdjustment: any = null;
  items: any[] = [];
  warehouses: any[] = [];
  itemOptions: any[] = [];
  warehouseOptions: any[] = [];
  adjustmentTypes = [
    { label: 'INCREASE', value: 'increase' },
    { label: 'DECREASE', value: 'decrease' },
    { label: 'WRITE OFF', value: 'write_off' },
  ];

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await Promise.all([this.loadAdjustments(), this.loadItems(), this.loadWarehouses()]);
  }

  async loadAdjustments() {
    try {
      this.loading = true;
      const result = await this.trpc.client.inventory.adjustments.findAll.query({});
      this.adjustments = result.adjustments || [];
    } catch (error) {
      console.error('Error loading adjustments:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.ADJUSTMENTS.ERROR.LOAD_TITLE'),
        detail: this.translate.instant('INVENTORY.ADJUSTMENTS.ERROR.LOAD_MSG'),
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
    this.currentAdjustment = {
      warehouseId: null,
      adjustmentType: 'increase',
      items: [{ itemId: null, quantity: 0 }],
      reason: '',
      notes: '',
    };
    this.dialogVisible = true;
  }

  addItem() {
    this.currentAdjustment.items.push({ itemId: null, quantity: 0 });
  }

  removeItem(index: number) {
    this.currentAdjustment.items.splice(index, 1);
  }

  async viewAdjustment(adjustment: any) {
    try {
      const result = await this.trpc.client.inventory.adjustments.findOne.query({ id: adjustment.id });
      this.selectedAdjustment = result;
      this.viewDialogVisible = true;
    } catch (error) {
      console.error('Error loading adjustment details:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.ADJUSTMENTS.ERROR.LOAD_DETAILS_TITLE'),
        detail: this.translate.instant('INVENTORY.ADJUSTMENTS.ERROR.LOAD_DETAILS_MSG'),
      });
    }
  }

  async saveAdjustment() {
    try {
      await this.trpc.client.inventory.adjustments.create.mutate(this.currentAdjustment);
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('INVENTORY.ADJUSTMENTS.SUCCESS.CREATED_TITLE'),
        detail: this.translate.instant('INVENTORY.ADJUSTMENTS.SUCCESS.CREATED_MSG'),
      });
      this.dialogVisible = false;
      await this.loadAdjustments();
    } catch (error: any) {
      console.error('Error creating adjustment:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.ADJUSTMENTS.ERROR.SAVE_TITLE'),
        detail: error.message || this.translate.instant('INVENTORY.ADJUSTMENTS.ERROR.SAVE_MSG'),
      });
    }
  }

  approveAdjustment(adjustment: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('INVENTORY.ADJUSTMENTS.CONFIRM.APPROVE_MESSAGE', { number: adjustment.adjustmentNumber }),
      header: this.translate.instant('INVENTORY.ADJUSTMENTS.CONFIRM.APPROVE_HEADER'),
      icon: 'pi pi-check-circle',
      accept: async () => {
        try {
          await this.trpc.client.inventory.adjustments.approve.mutate({ id: adjustment.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('INVENTORY.ADJUSTMENTS.SUCCESS.APPROVED_TITLE'),
            detail: this.translate.instant('INVENTORY.ADJUSTMENTS.SUCCESS.APPROVED_MSG'),
          });
          await this.loadAdjustments();
        } catch (error) {
          console.error('Error approving adjustment:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.ADJUSTMENTS.ERROR.APPROVE_TITLE'),
            detail: this.translate.instant('INVENTORY.ADJUSTMENTS.ERROR.APPROVE_MSG'),
          });
        }
      },
    });
  }

  getTypeSeverity(type: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    const typeMap: { [key: string]: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined } = {
      increase: 'success',
      decrease: 'warn',
      write_off: 'danger',
    };
    return typeMap[type] || 'secondary';
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    const statusMap: { [key: string]: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined } = {
      draft: 'secondary',
      approved: 'success',
    };
    return statusMap[status] || 'secondary';
  }
}

