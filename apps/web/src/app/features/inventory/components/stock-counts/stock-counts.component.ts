import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DatePickerModule } from 'primeng/datepicker';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { Select } from 'primeng/select';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-stock-counts',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule,
    DatePickerModule,
    TranslateModule,
    FormsModule,
    Select,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="space-y-8 animate-fade-in">
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
              <i class="pi pi-list-check text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.STOCK_COUNTS.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.STOCK_COUNTS.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'INVENTORY.STOCK_COUNTS.NEW_COUNT' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="counts" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'INVENTORY.STOCK_COUNTS.TABLE.NUMBER' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.STOCK_COUNTS.TABLE.DATE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.STOCK_COUNTS.TABLE.WAREHOUSE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.STOCK_COUNTS.TABLE.ITEMS' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.STOCK_COUNTS.TABLE.STATUS' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'INVENTORY.STOCK_COUNTS.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-count>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4 font-mono text-sm">{{ count.countNumber }}</td>
              <td class="p-4">{{ count.countDate | date:'short' }}</td>
              <td class="p-4">{{ count.warehouseId || '-' }}</td>
              <td class="p-4">{{ count.items?.length || 0 }}</td>
              <td class="p-4">
                <p-tag [value]="count.status" [severity]="getStatusSeverity(count.status)"></p-tag>
              </td>
              <td class="p-4 text-end">
                <button 
                  (click)="viewCount(count)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-eye"></i>
                </button>
                <button 
                  *ngIf="count.status === 'draft'" 
                  (click)="approveCount(count)" 
                  class="p-2 text-surface-400 hover:text-success-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-check"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- Create Count Dialog -->
      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="'INVENTORY.STOCK_COUNTS.NEW_COUNT' | translate"
        [modal]="true"
        [style]="{width: '500px'}">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.STOCK_COUNTS.FORM.DATE' | translate }} *</label>
            <p-datepicker [(ngModel)]="currentCount.countDate" [showIcon]="true" dateFormat="yy-mm-dd" class="w-full"></p-datepicker>
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.STOCK_COUNTS.FORM.WAREHOUSE' | translate }}</label>
            <p-select 
              [options]="warehouseOptions" 
              [(ngModel)]="currentCount.warehouseId"
              [placeholder]="'INVENTORY.STOCK_COUNTS.FORM.SELECT_WAREHOUSE' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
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
            (onClick)="saveCount()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <!-- View Count Dialog -->
      <p-dialog 
        [(visible)]="viewDialogVisible" 
        [header]="'INVENTORY.STOCK_COUNTS.VIEW_COUNT' | translate"
        [modal]="true"
        [style]="{width: '800px'}">
        <div class="space-y-4" *ngIf="selectedCount">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.STOCK_COUNTS.TABLE.NUMBER' | translate }}</label>
              <p class="font-mono text-sm">{{ selectedCount.countNumber }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.STOCK_COUNTS.TABLE.DATE' | translate }}</label>
              <p>{{ selectedCount.countDate | date:'short' }}</p>
            </div>
          </div>
          
          <div *ngIf="selectedCount.items && selectedCount.items.length > 0">
            <label class="text-sm font-medium text-surface-500 mb-2 block">{{ 'INVENTORY.STOCK_COUNTS.ITEMS' | translate }}</label>
            <div class="border rounded-lg overflow-hidden">
              <table class="w-full text-sm">
                <thead class="bg-surface-50">
                  <tr>
                    <th class="p-2 text-left">{{ 'INVENTORY.STOCK_COUNTS.ITEM_NAME' | translate }}</th>
                    <th class="p-2 text-right">{{ 'INVENTORY.STOCK_COUNTS.SYSTEM_QTY' | translate }}</th>
                    <th class="p-2 text-right">{{ 'INVENTORY.STOCK_COUNTS.COUNTED_QTY' | translate }}</th>
                    <th class="p-2 text-right">{{ 'INVENTORY.STOCK_COUNTS.VARIANCE' | translate }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let item of selectedCount.items" class="border-t">
                    <td class="p-2">{{ item.item?.name || '-' }}</td>
                    <td class="p-2 text-right">{{ item.systemQuantity || 0 }}</td>
                    <td class="p-2 text-right">{{ item.countedQuantity || 0 }}</td>
                    <td class="p-2 text-right" [class]="getVarianceClass(item.variance)">
                      {{ item.variance || 0 }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </p-dialog>

      <p-confirmDialog [style]="{width: '450px'}"></p-confirmDialog>
      <p-toast></p-toast>
    </div>
  `
})
export class StockCountsComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['inventory-stock-counts'];
  counts: any[] = [];
  loading = false;
  dialogVisible = false;
  viewDialogVisible = false;
  currentCount: any = {};
  selectedCount: any = null;
  warehouses: any[] = [];
  warehouseOptions: any[] = [];

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await Promise.all([this.loadCounts(), this.loadWarehouses()]);
  }

  async loadCounts() {
    try {
      this.loading = true;
      const result = await this.trpc.client.inventory.stockCounts.findAll.query({});
      this.counts = result.counts || [];
    } catch (error) {
      console.error('Error loading stock counts:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.STOCK_COUNTS.ERROR.LOAD_TITLE'),
        detail: this.translate.instant('INVENTORY.STOCK_COUNTS.ERROR.LOAD_MSG'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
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
    this.currentCount = {
      countDate: new Date(),
    };
    this.dialogVisible = true;
  }

  async viewCount(count: any) {
    try {
      const result = await this.trpc.client.inventory.stockCounts.findOne.query({ id: count.id });
      this.selectedCount = result;
      this.viewDialogVisible = true;
    } catch (error) {
      console.error('Error loading count details:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.STOCK_COUNTS.ERROR.LOAD_DETAILS_TITLE'),
        detail: this.translate.instant('INVENTORY.STOCK_COUNTS.ERROR.LOAD_DETAILS_MSG'),
      });
    }
  }

  async saveCount() {
    try {
      await this.trpc.client.inventory.stockCounts.create.mutate({
        countDate: this.currentCount.countDate,
        warehouseId: this.currentCount.warehouseId,
        countType: this.currentCount.countType,
        notes: this.currentCount.notes,
      });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('INVENTORY.STOCK_COUNTS.SUCCESS.CREATED_TITLE'),
        detail: this.translate.instant('INVENTORY.STOCK_COUNTS.SUCCESS.CREATED_MSG'),
      });
      this.dialogVisible = false;
      await this.loadCounts();
    } catch (error) {
      console.error('Error creating stock count:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.STOCK_COUNTS.ERROR.SAVE_TITLE'),
        detail: this.translate.instant('INVENTORY.STOCK_COUNTS.ERROR.SAVE_MSG'),
      });
    }
  }

  approveCount(count: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('INVENTORY.STOCK_COUNTS.CONFIRM.APPROVE_MESSAGE', { number: count.countNumber }),
      header: this.translate.instant('INVENTORY.STOCK_COUNTS.CONFIRM.APPROVE_HEADER'),
      icon: 'pi pi-check-circle',
      accept: async () => {
        try {
          await this.trpc.client.inventory.stockCounts.approve.mutate({ id: count.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('INVENTORY.STOCK_COUNTS.SUCCESS.APPROVED_TITLE'),
            detail: this.translate.instant('INVENTORY.STOCK_COUNTS.SUCCESS.APPROVED_MSG'),
          });
          await this.loadCounts();
        } catch (error) {
          console.error('Error approving count:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.STOCK_COUNTS.ERROR.APPROVE_TITLE'),
            detail: this.translate.instant('INVENTORY.STOCK_COUNTS.ERROR.APPROVE_MSG'),
          });
        }
      },
    });
  }

  getVarianceClass(variance: number): string {
    if (!variance) return '';
    return variance > 0 ? 'text-success-600 font-semibold' : 'text-danger-600 font-semibold';
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    const statusMap: { [key: string]: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined } = {
      draft: 'secondary',
      approved: 'success',
      completed: 'info',
    };
    return statusMap[status] || 'secondary';
  }
}

