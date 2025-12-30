import { Component, OnInit, ChangeDetectorRef, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToolbarModule } from 'primeng/toolbar';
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
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-items-list',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    ToolbarModule,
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
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="space-y-8 animate-fade-in">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
              <i class="pi pi-box text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.ITEMS.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.ITEMS.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'INVENTORY.ITEMS.NEW_ITEM' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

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

      <!-- Table Card -->
      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-toolbar>
          <div class="p-toolbar-group-left">
            <p-button 
              icon="pi pi-search" 
              [text]="true" 
              (onClick)="toggleSearch()">
            </p-button>
          </div>
        </p-toolbar>

        <div *ngIf="showSearch" class="mb-4 p-4 bg-surface-50 rounded-lg">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input 
              type="text" 
              pInputText 
              [(ngModel)]="searchText"
              [placeholder]="'INVENTORY.ITEMS.SEARCH_PLACEHOLDER' | translate"
              (input)="onSearch()"
              class="w-full">
            <p-select 
              [options]="categoryOptions" 
              [(ngModel)]="selectedCategory"
              [placeholder]="'INVENTORY.ITEMS.FILTER_CATEGORY' | translate"
              onSearch($event)
              [showClear]="true"
              optionLabel="label"
              optionValue="value">
            </p-select>
            <p-checkbox 
              [(ngModel)]="activeOnly"
              onSearch($event)
              [binary]="true">
              {{ 'INVENTORY.ITEMS.ACTIVE_ONLY' | translate }}
            </p-checkbox>
          </div>
        </div>

        <p-table 
          [value]="filteredItems" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'INVENTORY.ITEMS.TABLE.CODE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.ITEMS.TABLE.NAME' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.ITEMS.TABLE.CATEGORY' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.ITEMS.TABLE.UNIT' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.ITEMS.TABLE.STOCK' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.ITEMS.TABLE.STATUS' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'INVENTORY.ITEMS.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-item>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4">
                <div class="font-mono text-sm text-surface-600">{{ item.code }}</div>
              </td>
              <td class="p-4">
                <div class="font-bold text-surface-900">{{ item.name }}</div>
                <div *ngIf="item.nameEn" class="text-xs text-surface-400">{{ item.nameEn }}</div>
              </td>
              <td class="p-4">
                <span class="text-sm text-surface-600">{{ item.category?.name || '-' }}</span>
              </td>
              <td class="p-4">
                <span class="text-sm text-surface-600">{{ item.unit?.name || '-' }}</span>
              </td>
              <td class="p-4">
                <div class="flex items-center gap-2">
                  <span class="text-sm font-semibold">{{ getTotalStock(item) }}</span>
                  <span *ngIf="isLowStock(item)" class="text-xs text-amber-600">
                    <i class="pi pi-exclamation-triangle"></i>
                  </span>
                </div>
              </td>
              <td class="p-4">
                <span 
                  [class]="item.isActive ? 'bg-success-50 text-success-700 border-success-200' : 'bg-surface-100 text-surface-600 border-surface-200'"
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border">
                  {{ item.isActive ? ('INVENTORY.ITEMS.STATUS.ACTIVE' | translate) : ('INVENTORY.ITEMS.STATUS.INACTIVE' | translate) }}
                </span>
              </td>
              <td class="p-4 text-end">
                <button 
                  (click)="editItem(item)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-pencil"></i>
                </button>
                <button 
                  (click)="deleteItem(item)" 
                  class="p-2 text-surface-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-trash"></i>
                </button>
              </td>
            </tr>
          </ng-template>

          <ng-template pTemplate="emptymessage">
            <tr>
              <td colspan="7" class="py-12 text-center text-surface-500">
                <div class="flex flex-col items-center">
                  <div class="w-16 h-16 bg-surface-100 rounded-full flex items-center justify-center mb-4 text-surface-300">
                    <i class="pi pi-inbox text-3xl"></i>
                  </div>
                  <p class="font-medium text-lg text-surface-600">{{ 'INVENTORY.ITEMS.TABLE.EMPTY_TITLE' | translate }}</p>
                  <p class="text-sm mt-1">{{ 'INVENTORY.ITEMS.TABLE.EMPTY_DESC' | translate }}</p>
                  <p-button 
                    [label]="'INVENTORY.ITEMS.TABLE.CREATE_BUTTON' | translate" 
                    icon="pi pi-plus" 
                    (onClick)="openNew()" 
                    [text]="true" 
                    styleClass="mt-2 text-primary-600">
                  </p-button>
                </div>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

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
  screenInfo = SCREEN_INFO_DATA['inventory-items'];
  items: any[] = [];
  filteredItems: any[] = [];
  loading = false;
  dialogVisible = false;
  currentItem: any = {};
  showSearch = false;
  searchText = '';
  selectedCategory: string | null = null;
  activeOnly = false;
  categories: any[] = [];
  units: any[] = [];
  categoryOptions: any[] = [];
  unitOptions: any[] = [];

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
        this.loadItems();
        this.loadCategories();
        this.loadUnits();
      })
    );
    
    // Initial load
    await Promise.all([this.loadItems(), this.loadCategories(), this.loadUnits()]);
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }

  async loadItems() {
    try {
      this.loading = true;
      const businessId = this.contextService.getCurrentBusinessId();
      
      const result = await this.trpc.client.inventory.items.findAll.query({});
      this.items = result.items || [];
      this.filteredItems = [...this.items];
    } catch (error) {
      console.error('Error loading items:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.ITEMS.ERROR.LOAD_TITLE'),
        detail: this.translate.instant('INVENTORY.ITEMS.ERROR.LOAD_MSG'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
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

  toggleSearch() {
    this.showSearch = !this.showSearch;
  }

  onSearch() {
    this.filteredItems = this.items.filter(item => {
      const matchesSearch = !this.searchText || 
        item.name?.toLowerCase().includes(this.searchText.toLowerCase()) ||
        item.code?.toLowerCase().includes(this.searchText.toLowerCase());
      
      const matchesCategory = !this.selectedCategory || item.categoryId === this.selectedCategory;
      const matchesActive = !this.activeOnly || item.isActive;

      return matchesSearch && matchesCategory && matchesActive;
    });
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
      await this.loadItems();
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
          await this.loadItems();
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

