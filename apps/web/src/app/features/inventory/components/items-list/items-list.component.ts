import { Component, OnInit, ChangeDetectorRef, inject, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { CheckboxModule } from 'primeng/checkbox';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ContextService } from '../../../../core/services/context.service';
import { KpiCardComponent } from '../../../../shared/ui/kpi-card/kpi-card.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-items-list',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    ToastModule,
    ConfirmDialogModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    Select,
    CheckboxModule,
    KpiCardComponent,
    TranslateModule,
    FormsModule,
    ScreenInfoDialogComponent,
    BaseTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="space-y-8 animate-fade-in">
      <!-- KPI Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <app-kpi-card 
          [title]="'INVENTORY.ITEMS.TOTAL_ITEMS' | translate" 
          [value]="items.length" 
          icon="pi pi-box" 
        ></app-kpi-card>
        
        <app-kpi-card 
          [title]="'INVENTORY.ITEMS.ACTIVE_ITEMS' | translate" 
          [value]="getActiveCount()" 
          icon="pi pi-check-circle" 
          color="success"
        ></app-kpi-card>
        
        <app-kpi-card 
          [title]="'INVENTORY.ITEMS.LOW_STOCK' | translate" 
          [value]="getLowStockCount()" 
          icon="pi pi-exclamation-triangle" 
          color="warning"
        ></app-kpi-card>
      </div>

      <!-- Base Table Component -->
      <app-base-table #baseTable [config]="tableConfig"></app-base-table>

      <!-- Item Dialog -->
      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="(currentItem.id ? 'INVENTORY.ITEMS.EDIT_ITEM' : 'INVENTORY.ITEMS.NEW_ITEM') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '700px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }">
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.ITEMS.FORM.CODE' | translate }} *</label>
              <input type="text" pInputText [(ngModel)]="currentItem.code" class="w-full" />
            </div>
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.ITEMS.FORM.NAME' | translate }} *</label>
              <input type="text" pInputText [(ngModel)]="currentItem.name" class="w-full" />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.ITEMS.FORM.CATEGORY' | translate }} *</label>
            <p-select 
              [options]="categoryOptions" 
              [(ngModel)]="currentItem.categoryId"
              [placeholder]="'INVENTORY.ITEMS.FORM.SELECT_CATEGORY' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>

          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.ITEMS.FORM.UNIT' | translate }} *</label>
            <p-select 
              [options]="unitOptions" 
              [(ngModel)]="currentItem.unitId"
              [placeholder]="'INVENTORY.ITEMS.FORM.SELECT_UNIT' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>

          <div class="grid grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.ITEMS.FORM.MIN_STOCK' | translate }}</label>
              <p-inputNumber [(ngModel)]="currentItem.minimumStock" [showButtons]="true" class="w-full"></p-inputNumber>
            </div>
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.ITEMS.FORM.MAX_STOCK' | translate }}</label>
              <p-inputNumber [(ngModel)]="currentItem.maximumStock" [showButtons]="true" class="w-full"></p-inputNumber>
            </div>
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.ITEMS.FORM.REORDER_POINT' | translate }}</label>
              <p-inputNumber [(ngModel)]="currentItem.reorderPoint" [showButtons]="true" class="w-full"></p-inputNumber>
            </div>
          </div>

          <div class="flex gap-4">
            <p-checkbox 
              [(ngModel)]="currentItem.isActive"
              [binary]="true">
              {{ 'INVENTORY.ITEMS.FORM.IS_ACTIVE' | translate }}
            </p-checkbox>
            <p-checkbox 
              [(ngModel)]="currentItem.isStockable"
              [binary]="true">
              {{ 'INVENTORY.ITEMS.FORM.IS_STOCKABLE' | translate }}
            </p-checkbox>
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
            (onClick)="saveItem()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <p-confirmDialog [style]="{width: '450px'}"></p-confirmDialog>
      <p-toast></p-toast>
    </div>
  `
})
export class ItemsListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['inventory-items'];
  items: any[] = [];
  loading = false;
  dialogVisible = false;
  currentItem: any = {};
  categories: any[] = [];
  units: any[] = [];
  categoryOptions: any[] = [];
  unitOptions: any[] = [];

  tableConfig!: BaseTableConfig;

  constructor(
    private trpc: TrpcService,
    private contextService: ContextService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  private subscriptions = new Subscription();

  async ngOnInit() {
    // Subscribe to context changes
    this.subscriptions.add(
      this.contextService.context$.subscribe(context => {
        // Reload data when business context changes
        this.baseTable?.reload();
        this.loadCategories();
        this.loadUnits();
      })
    );
    
    // Initial load
    await Promise.all([this.loadCategories(), this.loadUnits()]);
    this.initializeTableConfig();
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-box',
        title: 'INVENTORY.ITEMS.TITLE',
        subtitle: 'INVENTORY.ITEMS.SUBTITLE',
        addButton: {
          label: 'INVENTORY.ITEMS.NEW_ITEM',
          handler: () => this.openNew(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'code',
          header: 'INVENTORY.ITEMS.TABLE.CODE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'name',
          header: 'INVENTORY.ITEMS.TABLE.NAME',
          type: 'custom',
          sortable: true,
          template: (row: any, field: string) => {
            if (row.nameEn) {
              return `${row.name}<br><small class="text-surface-400">${row.nameEn}</small>`;
            }
            return row.name;
          },
        },
        {
          field: 'category',
          header: 'INVENTORY.ITEMS.TABLE.CATEGORY',
          type: 'custom',
          sortable: false,
          template: (row: any, field: string) => row.category?.name || '-',
        },
        {
          field: 'unit',
          header: 'INVENTORY.ITEMS.TABLE.UNIT',
          type: 'custom',
          sortable: false,
          template: (row: any, field: string) => row.unit?.name || '-',
        },
        {
          field: 'stock',
          header: 'INVENTORY.ITEMS.TABLE.STOCK',
          type: 'custom',
          sortable: false,
          template: (row: any, field: string) => {
            const stock = this.getTotalStock(row);
            const lowStock = this.isLowStock(row);
            return `<div class="flex items-center gap-2"><span class="text-sm font-semibold">${stock}</span>${lowStock ? '<span class="text-xs text-amber-600"><i class="pi pi-exclamation-triangle"></i></span>' : ''}</div>`;
          },
        },
        {
          field: 'isActive',
          header: 'INVENTORY.ITEMS.TABLE.STATUS',
          type: 'boolean',
          sortable: true,
          tagValueKey: (value: any) => value ? 'INVENTORY.ITEMS.STATUS.ACTIVE' : 'INVENTORY.ITEMS.STATUS.INACTIVE',
          tagSeverity: (value: any) => value ? 'success' : 'danger',
        },
      ],
      filters: [
        {
          field: 'search',
          type: 'text',
          label: 'INVENTORY.ITEMS.SEARCH',
          placeholder: 'INVENTORY.ITEMS.SEARCH_PLACEHOLDER',
        },
        {
          field: 'categoryId',
          type: 'select',
          label: 'INVENTORY.ITEMS.FILTER_CATEGORY',
          placeholder: 'INVENTORY.ITEMS.FILTER_CATEGORY',
          options: this.categoryOptions,
        },
        {
          field: 'isActive',
          type: 'select',
          label: 'INVENTORY.ITEMS.STATUS',
          placeholder: 'COMMON.ALL',
          options: [
            { label: 'INVENTORY.ITEMS.STATUS.ACTIVE', value: true },
            { label: 'INVENTORY.ITEMS.STATUS.INACTIVE', value: false },
          ],
        },
      ],
      actions: [
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'COMMON.EDIT',
          handler: (row: any) => this.editItem(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'COMMON.DELETE',
          handler: (row: any) => this.deleteItem(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {
            search: params.search || undefined,
            categoryId: params.categoryId || undefined,
            isActive: params.isActive !== undefined ? params.isActive : undefined,
            page: params.page || 1,
            limit: params.limit || 20,
          };
          const result = await this.trpc.client.inventory.items.findAll.query(queryParams);
          // Update items for KPI calculations
          this.items = result.items || [];
          this.cdr.detectChanges(); // Trigger change detection for KPI cards
          return {
            items: this.items,
            total: result?.pagination?.total || this.items.length,
          };
        } catch (error) {
          console.error('Error loading items:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.ITEMS.ERROR.LOAD_TITLE'),
            detail: this.translate.instant('INVENTORY.ITEMS.ERROR.LOAD_MSG'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'INVENTORY.ITEMS.TABLE.EMPTY_TITLE',
    };
    this.cdr.detectChanges();
  }

  async loadCategories() {
    try {
      const businessId = this.contextService.getCurrentBusinessId();
      
      const result = await this.trpc.client.inventory.categories.findAll.query({});
      this.categories = result.categories || [];
      this.categoryOptions = this.categories.map(c => ({
        label: c.name,
        value: c.id,
      }));
      // Update filter options after categories are loaded
      if (this.tableConfig) {
        const categoryFilter = this.tableConfig.filters.find(f => f.field === 'categoryId');
        if (categoryFilter) {
          categoryFilter.options = this.categoryOptions;
        }
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  }

  async loadUnits() {
    try {
      const businessId = this.contextService.getCurrentBusinessId();
      
      const result = await this.trpc.client.inventory.units.findAll.query({});
      this.units = result.units || [];
      this.unitOptions = this.units.map(u => ({
        label: u.name,
        value: u.id,
      }));
    } catch (error) {
      console.error('Error loading units:', error);
    }
  }

  getActiveCount(): number {
    return this.items.filter(item => item.isActive).length;
  }

  getLowStockCount(): number {
    return this.items.filter(item => this.isLowStock(item)).length;
  }

  getTotalStock(item: any): number {
    if (!item.inventory || !Array.isArray(item.inventory)) return 0;
    return item.inventory.reduce((sum: number, inv: any) => sum + Number(inv.quantity || 0), 0);
  }

  isLowStock(item: any): boolean {
    const totalStock = this.getTotalStock(item);
    return totalStock <= Number(item.minimumStock || 0);
  }


  openNew() {
    this.currentItem = {
      isActive: true,
      isStockable: true,
      minimumStock: 0,
    };
    this.dialogVisible = true;
  }

  editItem(item: any) {
    this.currentItem = { ...item };
    this.dialogVisible = true;
  }

  async saveItem() {
    try {
      if (this.currentItem.id) {
        await this.trpc.client.inventory.items.update.mutate({
          id: this.currentItem.id,
          data: this.currentItem,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('INVENTORY.ITEMS.SUCCESS.UPDATED_TITLE'),
          detail: this.translate.instant('INVENTORY.ITEMS.SUCCESS.UPDATED_MSG'),
        });
      } else {
        // Ensure businessId is set when creating
        const businessId = this.contextService.getCurrentBusinessId();
        await this.trpc.client.inventory.items.create.mutate({
          ...this.currentItem,
          businessId: businessId || undefined,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('INVENTORY.ITEMS.SUCCESS.CREATED_TITLE'),
          detail: this.translate.instant('INVENTORY.ITEMS.SUCCESS.CREATED_MSG'),
        });
      }
      this.dialogVisible = false;
      this.baseTable?.reload();
    } catch (error) {
      console.error('Error saving item:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.ITEMS.ERROR.SAVE_TITLE'),
        detail: this.translate.instant('INVENTORY.ITEMS.ERROR.SAVE_MSG'),
      });
    }
  }

  deleteItem(item: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('INVENTORY.ITEMS.CONFIRM.MESSAGE', { name: item.name }),
      header: this.translate.instant('INVENTORY.ITEMS.CONFIRM.HEADER'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.inventory.items.remove.mutate({ id: item.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('INVENTORY.ITEMS.SUCCESS.DELETED_TITLE'),
            detail: this.translate.instant('INVENTORY.ITEMS.SUCCESS.DELETED_MSG'),
          });
          this.baseTable?.reload();
        } catch (error) {
          console.error('Error deleting item:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.ITEMS.ERROR.DELETE_TITLE'),
            detail: this.translate.instant('INVENTORY.ITEMS.ERROR.DELETE_MSG'),
          });
        }
      },
    });
  }
}

