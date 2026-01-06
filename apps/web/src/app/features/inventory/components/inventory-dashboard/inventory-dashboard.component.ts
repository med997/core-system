import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { KpiCardComponent } from '../../../../shared/ui/kpi-card/kpi-card.component';
import { TranslateModule } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { Router } from '@angular/router';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-inventory-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, KpiCardComponent, TranslateModule, ButtonModule, CardModule, ScreenInfoDialogComponent],
  template: `
    <div class="space-y-8 animate-fade-in">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
              <i class="pi pi-box text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.DASHBOARD.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.DASHBOARD.SUBTITLE' | translate }}</p>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <app-kpi-card 
          [title]="'INVENTORY.DASHBOARD.TOTAL_ITEMS' | translate" 
          [value]="stats.totalItems" 
          icon="pi pi-box" 
          [isLoading]="loading"
        ></app-kpi-card>
        
        <app-kpi-card 
          [title]="'INVENTORY.DASHBOARD.TOTAL_VALUE' | translate" 
          [value]="formatCurrency(stats.totalValue)" 
          icon="pi pi-dollar" 
          [isLoading]="loading"
          color="success"
        ></app-kpi-card>
        
        <app-kpi-card 
          [title]="'INVENTORY.DASHBOARD.LOW_STOCK' | translate" 
          [value]="stats.lowStockItems" 
          icon="pi pi-exclamation-triangle" 
          [isLoading]="loading"
          color="warning"
        ></app-kpi-card>
        
        <app-kpi-card 
          [title]="'INVENTORY.DASHBOARD.WAREHOUSES' | translate" 
          [value]="stats.warehouses" 
          icon="pi pi-building" 
          [isLoading]="loading"
          color="info"
        ></app-kpi-card>
      </div>

      <!-- Quick Actions -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <p-card class="hover:shadow-lg transition-shadow cursor-pointer" (click)="navigateTo('items')">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600">
              <i class="pi pi-box text-2xl"></i>
            </div>
            <div>
              <h3 class="font-semibold text-surface-900">{{ 'INVENTORY.DASHBOARD.QUICK_ACTIONS.ITEMS' | translate }}</h3>
              <p class="text-sm text-surface-500">{{ 'INVENTORY.DASHBOARD.QUICK_ACTIONS.ITEMS_DESC' | translate }}</p>
            </div>
          </div>
        </p-card>

        <p-card class="hover:shadow-lg transition-shadow cursor-pointer" (click)="navigateTo('purchase-orders')">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
              <i class="pi pi-shopping-cart text-2xl"></i>
            </div>
            <div>
              <h3 class="font-semibold text-surface-900">{{ 'INVENTORY.DASHBOARD.QUICK_ACTIONS.PURCHASE_ORDERS' | translate }}</h3>
              <p class="text-sm text-surface-500">{{ 'INVENTORY.DASHBOARD.QUICK_ACTIONS.PURCHASE_ORDERS_DESC' | translate }}</p>
            </div>
          </div>
        </p-card>

        <p-card class="hover:shadow-lg transition-shadow cursor-pointer" (click)="navigateTo('movements')">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600">
              <i class="pi pi-arrows-h text-2xl"></i>
            </div>
            <div>
              <h3 class="font-semibold text-surface-900">{{ 'INVENTORY.DASHBOARD.QUICK_ACTIONS.MOVEMENTS' | translate }}</h3>
              <p class="text-sm text-surface-500">{{ 'INVENTORY.DASHBOARD.QUICK_ACTIONS.MOVEMENTS_DESC' | translate }}</p>
            </div>
          </div>
        </p-card>

        <p-card class="hover:shadow-lg transition-shadow cursor-pointer" (click)="navigateTo('suppliers')">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
              <i class="pi pi-users text-2xl"></i>
            </div>
            <div>
              <h3 class="font-semibold text-surface-900">{{ 'INVENTORY.DASHBOARD.QUICK_ACTIONS.SUPPLIERS' | translate }}</h3>
              <p class="text-sm text-surface-500">{{ 'INVENTORY.DASHBOARD.QUICK_ACTIONS.SUPPLIERS_DESC' | translate }}</p>
            </div>
          </div>
        </p-card>

        <p-card class="hover:shadow-lg transition-shadow cursor-pointer" (click)="navigateTo('warehouses')">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
              <i class="pi pi-building text-2xl"></i>
            </div>
            <div>
              <h3 class="font-semibold text-surface-900">{{ 'INVENTORY.DASHBOARD.QUICK_ACTIONS.WAREHOUSES' | translate }}</h3>
              <p class="text-sm text-surface-500">{{ 'INVENTORY.DASHBOARD.QUICK_ACTIONS.WAREHOUSES_DESC' | translate }}</p>
            </div>
          </div>
        </p-card>

        <p-card class="hover:shadow-lg transition-shadow cursor-pointer" (click)="navigateTo('stock-counts')">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center text-red-600">
              <i class="pi pi-list-check text-2xl"></i>
            </div>
            <div>
              <h3 class="font-semibold text-surface-900">{{ 'INVENTORY.DASHBOARD.QUICK_ACTIONS.STOCK_COUNTS' | translate }}</h3>
              <p class="text-sm text-surface-500">{{ 'INVENTORY.DASHBOARD.QUICK_ACTIONS.STOCK_COUNTS_DESC' | translate }}</p>
            </div>
          </div>
        </p-card>
      </div>
    </div>
  `
})
export class InventoryDashboardComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['inventory-dashboard'];
  loading = true;
  stats = {
    totalItems: 0,
    totalValue: 0,
    lowStockItems: 0,
    warehouses: 0,
  };

  constructor(private trpc: TrpcService, private router: Router) {}

  ngOnInit() {
    this.loadStats();
  }

  async loadStats() {
    try {
      this.loading = true;
      
      const [statusResult, warehousesResult, lowStockResult] = await Promise.all([
        this.trpc.client.inventory.inventoryStatus.getOverall.query(),
        this.trpc.client.inventory.warehouses.findAll.query(),
        this.trpc.client.inventory.items.getLowStockItems.query(),
      ]);

      this.stats = {
        totalItems: statusResult.totalItems || 0,
        totalValue: Number(statusResult.totalValue) || 0,
        lowStockItems: Array.isArray(lowStockResult) ? lowStockResult.length : 0,
        warehouses: Array.isArray(warehousesResult) ? warehousesResult.length : 0,
      };
    } catch (error) {
      console.error('Error loading inventory stats:', error);
    } finally {
      this.loading = false;
    }
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('ar-YE', {
      style: 'currency',
      currency: 'YER',
      minimumFractionDigits: 0,
    }).format(value);
  }

  navigateTo(path: string) {
    this.router.navigate([`/inventory/${path}`]);
  }
}

