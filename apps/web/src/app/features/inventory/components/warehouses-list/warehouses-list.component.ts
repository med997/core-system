import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { ContextService } from '../../../../core/services/context.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-warehouses-list',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    ToastModule,
    ConfirmDialogModule,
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
              <i class="pi pi-building text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.WAREHOUSES.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.WAREHOUSES.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'INVENTORY.WAREHOUSES.NEW_WAREHOUSE' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="warehouses" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'INVENTORY.WAREHOUSES.TABLE.CODE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.WAREHOUSES.TABLE.NAME' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.WAREHOUSES.TABLE.LOCATION' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.WAREHOUSES.TABLE.TYPE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.WAREHOUSES.TABLE.STATUS' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'INVENTORY.WAREHOUSES.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-warehouse>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4">
                <div class="font-mono text-sm text-surface-600">{{ warehouse.code }}</div>
              </td>
              <td class="p-4">
                <div class="font-bold text-surface-900">{{ warehouse.name }}</div>
              </td>
              <td class="p-4">
                <span class="text-sm text-surface-600">{{ warehouse.location || '-' }}</span>
              </td>
              <td class="p-4">
                <span class="text-sm text-surface-600">{{ warehouse.type || '-' }}</span>
              </td>
              <td class="p-4">
                <span 
                  [class]="warehouse.isActive ? 'bg-success-50 text-success-700 border-success-200' : 'bg-surface-100 text-surface-600 border-surface-200'"
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border">
                  {{ warehouse.isActive ? ('INVENTORY.WAREHOUSES.STATUS.ACTIVE' | translate) : ('INVENTORY.WAREHOUSES.STATUS.INACTIVE' | translate) }}
                </span>
              </td>
              <td class="p-4 text-end">
                <button 
                  (click)="editWarehouse(warehouse)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-pencil"></i>
                </button>
                <button 
                  (click)="deleteWarehouse(warehouse)" 
                  class="p-2 text-surface-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-trash"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="(currentWarehouse.id ? 'INVENTORY.WAREHOUSES.EDIT_WAREHOUSE' : 'INVENTORY.WAREHOUSES.NEW_WAREHOUSE') | translate"
        [modal]="true"
        [style]="{width: '500px'}">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.WAREHOUSES.FORM.CODE' | translate }} *</label>
            <input type="text" pInputText [(ngModel)]="currentWarehouse.code" class="w-full" />
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.WAREHOUSES.FORM.NAME' | translate }} *</label>
            <input type="text" pInputText [(ngModel)]="currentWarehouse.name" class="w-full" />
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.WAREHOUSES.FORM.LOCATION' | translate }}</label>
            <input type="text" pInputText [(ngModel)]="currentWarehouse.location" class="w-full" />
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
            (onClick)="saveWarehouse()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <p-confirmDialog [style]="{width: '450px'}"></p-confirmDialog>
      <p-toast></p-toast>
    </div>
  `
})
export class WarehousesListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['inventory-warehouses'];
  warehouses: any[] = [];
  loading = false;
  dialogVisible = false;
  currentWarehouse: any = {};

  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);
  private contextService = inject(ContextService);

  async ngOnInit() {
    // Subscribe to context changes to reload warehouses when business/branch changes
    this.contextService.context$.subscribe(() => {
      this.loadWarehouses();
    });
    await this.loadWarehouses();
  }

  async loadWarehouses() {
    try {
      this.loading = true;
      const businessId = this.contextService.getCurrentBusinessId();
      const branchId = this.contextService.getCurrentBranchId();
      
      const result = await this.trpc.client.inventory.warehouses.findAll.query({
        ...(branchId ? { branchId } : {}), // Filter by branch if selected
      });
      this.warehouses = result || [];
    } catch (error) {
      console.error('Error loading warehouses:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.WAREHOUSES.ERROR.LOAD_TITLE'),
        detail: this.translate.instant('INVENTORY.WAREHOUSES.ERROR.LOAD_MSG'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  openNew() {
    this.currentWarehouse = { isActive: true };
    this.dialogVisible = true;
  }

  editWarehouse(warehouse: any) {
    this.currentWarehouse = { ...warehouse };
    this.dialogVisible = true;
  }

  async saveWarehouse() {
    try {
      const businessId = this.contextService.getCurrentBusinessId();
      const branchId = this.contextService.getCurrentBranchId();
      
      if (this.currentWarehouse.id) {
        await this.trpc.client.inventory.warehouses.update.mutate({
          id: this.currentWarehouse.id,
          data: this.currentWarehouse,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('INVENTORY.WAREHOUSES.SUCCESS.UPDATED_TITLE'),
          detail: this.translate.instant('INVENTORY.WAREHOUSES.SUCCESS.UPDATED_MSG'),
        });
      } else {
        // Set businessId and branchId from context when creating
        await this.trpc.client.inventory.warehouses.create.mutate({
          ...this.currentWarehouse,
          businessId: businessId || undefined,
          branchId: branchId || undefined,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('INVENTORY.WAREHOUSES.SUCCESS.CREATED_TITLE'),
          detail: this.translate.instant('INVENTORY.WAREHOUSES.SUCCESS.CREATED_MSG'),
        });
      }
      this.dialogVisible = false;
      await this.loadWarehouses();
    } catch (error) {
      console.error('Error saving warehouse:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.WAREHOUSES.ERROR.SAVE_TITLE'),
        detail: this.translate.instant('INVENTORY.WAREHOUSES.ERROR.SAVE_MSG'),
      });
    }
  }

  deleteWarehouse(warehouse: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('INVENTORY.WAREHOUSES.CONFIRM.MESSAGE', { name: warehouse.name }),
      header: this.translate.instant('INVENTORY.WAREHOUSES.CONFIRM.HEADER'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.inventory.warehouses.remove.mutate({ id: warehouse.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('INVENTORY.WAREHOUSES.SUCCESS.DELETED_TITLE'),
            detail: this.translate.instant('INVENTORY.WAREHOUSES.SUCCESS.DELETED_MSG'),
          });
          await this.loadWarehouses();
        } catch (error) {
          console.error('Error deleting warehouse:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.WAREHOUSES.ERROR.DELETE_TITLE'),
            detail: this.translate.instant('INVENTORY.WAREHOUSES.ERROR.DELETE_MSG'),
          });
        }
      },
    });
  }
}

