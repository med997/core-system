import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../auth/auth.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule],
  template: `
    <div class="h-[calc(100vh-1rem)] sticky top-0 flex flex-col glass-card border-e border-surface-200/50 w-80 z-40 transition-all duration-300 ms-4 my-2 rounded-xl">

      <!-- Logo Section -->
      <div class="h-20 flex items-center px-6 flex-shrink-0">
        <div class="flex items-center gap-3">
             <div class="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center shadow-lg shadow-primary-600/20">
                <i class="pi pi-bolt text-white text-xl"></i>
             </div>
             <span class="text-xl font-bold tracking-tight text-surface-900">Core<span class="text-primary-600">Sys</span></span>
        </div>
      </div>

      <!-- Navigation Menu -->
      <div class="flex-1 overflow-y-auto py-6 px-3 space-y-8 scrollbar-thin scrollbar-thumb-surface-200 scrollbar-track-transparent">

        <!-- Organization Group -->
        <div class="space-y-1">
            <h3 class="px-3 text-xs font-bold text-surface-400 uppercase tracking-wider mb-2">{{ 'SIDEBAR.ORGANIZATION' | translate }}</h3>

            <a routerLink="/organization/business" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-chart-bar text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.EXECUTIVE_OVERVIEW' | translate }}</span>
            </a>

            <a routerLink="/organization/tree" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-sitemap text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.STRUCTURE' | translate }}</span>
            </a>

            <a routerLink="/organization/stations" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-building text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.STATIONS' | translate }}</span>
            </a>

            <a routerLink="/organization/management" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-sitemap text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.ORGANIZATION_MANAGEMENT' | translate }}</span>
            </a>
        </div>

        <!-- Projects Group -->
        <div class="space-y-1">
            <h3 class="px-3 text-xs font-bold text-surface-400 uppercase tracking-wider mb-2">{{ 'SIDEBAR.PROJECTS' | translate }}</h3>

            <a routerLink="/projects/dashboard" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-objects-column text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.PROJECT_DASHBOARD' | translate }}</span>
            </a>

            <a routerLink="/projects/wbs" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-list text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.WBS_EDITOR' | translate }}</span>
            </a>

            <a routerLink="/projects/gantt" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-calendar text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.GANTT_CHART' | translate }}</span>
            </a>
        </div>

        <!-- Assets & Maintenance Group -->
        <div class="space-y-1">
            <h3 class="px-3 text-xs font-bold text-surface-400 uppercase tracking-wider mb-2">{{ 'SIDEBAR.ASSETS_MAINTENANCE' | translate }}</h3>

            <a routerLink="/assets" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold" [routerLinkActiveOptions]="{exact: true}"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-bolt text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.ASSETS' | translate }}</span>
            </a>

            <a routerLink="/assets/accounting" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-calculator text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.ASSET_ACCOUNTING' | translate }}</span>
            </a>

            <div class="ms-6 space-y-1 border-s-2 border-surface-200 ps-3">
                <a routerLink="/assets/maintenance/requests" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-wrench text-xs"></i>
                    <span>{{ 'SIDEBAR.MAINTENANCE' | translate }}</span>
                </a>
                <a routerLink="/assets/work-orders" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-list-check text-xs"></i>
                    <span>{{ 'ASSETS.WORK_ORDERS.TITLE' | translate }}</span>
                </a>
                <a routerLink="/assets/technicians" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-user text-xs"></i>
                    <span>{{ 'ASSETS.TECHNICIANS.TITLE' | translate }}</span>
                </a>
                <a routerLink="/assets/contractors" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-users text-xs"></i>
                    <span>{{ 'ASSETS.CONTRACTORS.TITLE' | translate }}</span>
                </a>
                <a routerLink="/assets/maintenance-plans" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-calendar text-xs"></i>
                    <span>{{ 'ASSETS.MAINTENANCE_PLANS.TITLE' | translate }}</span>
                </a>
                <a routerLink="/assets/depreciation" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-chart-line text-xs"></i>
                    <span>{{ 'ASSETS.DEPRECIATION.TITLE' | translate }}</span>
                </a>
            </div>

            <a routerLink="/assets/network-map" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-map text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.NETWORK_MAP' | translate }}</span>
            </a>
            <a routerLink="/assets/distribution-boxes" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-box text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.DISTRIBUTION_BOXES' | translate }}</span>
            </a>
            <a routerLink="/assets/migration-plans" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-sync text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.MIGRATION_PLANS' | translate }}</span>
            </a>

            <a routerLink="/assets/inventory" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-box text-lg"></i>
                <span class="text-sm">{{ 'ASSETS.INVENTORY.TITLE' | translate }}</span>
            </a>
        </div>

        <!-- Inventory Group -->
        <div class="space-y-1">
            <h3 class="px-3 text-xs font-bold text-surface-400 uppercase tracking-wider mb-2">{{ 'SIDEBAR.INVENTORY' | translate }}</h3>

            <a routerLink="/inventory" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold" [routerLinkActiveOptions]="{exact: true}"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-th-large text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.INVENTORY_DASHBOARD' | translate }}</span>
            </a>

            <div class="ms-6 space-y-1 border-s-2 border-surface-200 ps-3">
                <a routerLink="/inventory/items" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-box text-xs"></i>
                    <span>{{ 'SIDEBAR.INVENTORY_ITEMS' | translate }}</span>
                </a>
                <a routerLink="/inventory/categories" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-sitemap text-xs"></i>
                    <span>{{ 'SIDEBAR.INVENTORY_CATEGORIES' | translate }}</span>
                </a>
                <a routerLink="/inventory/warehouses" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-building text-xs"></i>
                    <span>{{ 'SIDEBAR.INVENTORY_WAREHOUSES' | translate }}</span>
                </a>
                <a routerLink="/inventory/storage-locations" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-map-marker text-xs"></i>
                    <span>{{ 'SIDEBAR.INVENTORY_STORAGE_LOCATIONS' | translate }}</span>
                </a>
                <a routerLink="/inventory/units" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-cog text-xs"></i>
                    <span>{{ 'SIDEBAR.INVENTORY_UNITS' | translate }}</span>
                </a>
                <a routerLink="/inventory/movements" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-arrows-h text-xs"></i>
                    <span>{{ 'SIDEBAR.INVENTORY_MOVEMENTS' | translate }}</span>
                </a>
                <a routerLink="/inventory/transfers" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-arrow-right-arrow-left text-xs"></i>
                    <span>{{ 'SIDEBAR.INVENTORY_TRANSFERS' | translate }}</span>
                </a>
                <a routerLink="/inventory/adjustments" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-sliders-h text-xs"></i>
                    <span>{{ 'SIDEBAR.INVENTORY_ADJUSTMENTS' | translate }}</span>
                </a>
                <a routerLink="/inventory/stock-counts" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-list-check text-xs"></i>
                    <span>{{ 'SIDEBAR.INVENTORY_STOCK_COUNTS' | translate }}</span>
                </a>
                <a routerLink="/inventory/damaged-inventory" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-exclamation-triangle text-xs"></i>
                    <span>{{ 'SIDEBAR.INVENTORY_DAMAGED' | translate }}</span>
                </a>
                <a routerLink="/inventory/meter-tracking" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-chart-line text-xs"></i>
                    <span>{{ 'SIDEBAR.INVENTORY_METER_TRACKING' | translate }}</span>
                </a>
            </div>

            <div class="ms-6 space-y-1 border-s-2 border-surface-200 ps-3 mt-2">
                <h4 class="px-2 py-1 text-xs font-semibold text-surface-400 uppercase">{{ 'SIDEBAR.PROCUREMENT' | translate }}</h4>
                <a routerLink="/inventory/purchase-requests" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-file-edit text-xs"></i>
                    <span>{{ 'SIDEBAR.INVENTORY_PURCHASE_REQUESTS' | translate }}</span>
                </a>
                <a routerLink="/inventory/purchase-orders" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-shopping-cart text-xs"></i>
                    <span>{{ 'SIDEBAR.PURCHASE_ORDERS' | translate }}</span>
                </a>
                <a routerLink="/inventory/grn" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-check-square text-xs"></i>
                    <span>{{ 'SIDEBAR.INVENTORY_GRN' | translate }}</span>
                </a>
                <a routerLink="/inventory/purchase-invoices" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-file text-xs"></i>
                    <span>{{ 'SIDEBAR.INVENTORY_PURCHASE_INVOICES' | translate }}</span>
                </a>
                <a routerLink="/inventory/quotations" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-file-o text-xs"></i>
                    <span>{{ 'SIDEBAR.INVENTORY_QUOTATIONS' | translate }}</span>
                </a>
            </div>

            <div class="ms-6 space-y-1 border-s-2 border-surface-200 ps-3 mt-2">
                <h4 class="px-2 py-1 text-xs font-semibold text-surface-400 uppercase">{{ 'SIDEBAR.SUPPLIERS' | translate }}</h4>
                <a routerLink="/inventory/suppliers" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-users text-xs"></i>
                    <span>{{ 'SIDEBAR.SUPPLIERS' | translate }}</span>
                </a>
                <a routerLink="/inventory/supplier-payments" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-wallet text-xs"></i>
                    <span>{{ 'SIDEBAR.INVENTORY_SUPPLIER_PAYMENTS' | translate }}</span>
                </a>
            </div>

            <div class="ms-6 space-y-1 border-s-2 border-surface-200 ps-3 mt-2">
                <h4 class="px-2 py-1 text-xs font-semibold text-surface-400 uppercase">{{ 'SIDEBAR.MATCHING_AND_CONTROL' | translate }}</h4>
                <a routerLink="/inventory/three-way-matching" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-check-circle text-xs"></i>
                    <span>{{ 'SIDEBAR.THREE_WAY_MATCHING' | translate }}</span>
                </a>
                <a routerLink="/inventory/payment-vouchers" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-money-bill text-xs"></i>
                    <span>{{ 'SIDEBAR.PAYMENT_VOUCHERS' | translate }}</span>
                </a>
            </div>
        </div>


        <!-- Billing & Customers Group -->
        <div class="space-y-1">
            <h3 class="px-3 text-xs font-bold text-surface-400 uppercase tracking-wider mb-2">{{ 'SIDEBAR.BILLING_CUSTOMERS' | translate }}</h3>

            <a routerLink="/billing" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold" [routerLinkActiveOptions]="{exact: true}"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-users text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.CUSTOMERS' | translate }}</span>
            </a>

            <a routerLink="/billing/subscriptions/new" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-file-plus text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.NEW_SUBSCRIPTION' | translate }}</span>
            </a>

            <a routerLink="/billing/subsidies" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-percentage text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.SUBSIDIES' | translate }}</span>
            </a>

            <a routerLink="/billing/billing-cycles" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-calendar text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.BILLING_CYCLES' | translate }}</span>
            </a>

            <a routerLink="/billing/invoices" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-receipt text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.INVOICES' | translate }}</span>
            </a>

            <a routerLink="/billing/payments" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-wallet text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.PAYMENTS' | translate }}</span>
            </a>

            <a routerLink="/billing/debts" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-exclamation-triangle text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.DEBTS' | translate }}</span>
            </a>

            <a routerLink="/billing/disconnections" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-ban text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.DISCONNECTIONS' | translate }}</span>
            </a>

            <a routerLink="/billing/pos" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-shopping-cart text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.POS' | translate }}</span>
            </a>

            <div class="ms-6 space-y-1 border-s-2 border-surface-200 ps-3 mt-2">
                <h4 class="px-2 py-1 text-xs font-semibold text-surface-400 uppercase">{{ 'SIDEBAR.BILLING_MANAGEMENT' | translate }}</h4>
                <a routerLink="/billing/meter-readings" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-chart-line text-xs"></i>
                    <span>{{ 'SIDEBAR.METER_READINGS' | translate }}</span>
                </a>
                <a routerLink="/billing/tariffs" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-tag text-xs"></i>
                    <span>{{ 'SIDEBAR.TARIFFS' | translate }}</span>
                </a>
                <a routerLink="/billing/recurring-billing" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-refresh text-xs"></i>
                    <span>{{ 'SIDEBAR.RECURRING_BILLING' | translate }}</span>
                </a>
            </div>

            <div class="ms-6 space-y-1 border-s-2 border-surface-200 ps-3 mt-2">
                <h4 class="px-2 py-1 text-xs font-semibold text-surface-400 uppercase">{{ 'SIDEBAR.BILLING_REPORTS' | translate }}</h4>
                <a routerLink="/billing/reports" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-chart-bar text-xs"></i>
                    <span>{{ 'SIDEBAR.BILLING_REPORTS' | translate }}</span>
                </a>
                <a routerLink="/billing/ar-aging" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-clock text-xs"></i>
                    <span>{{ 'SIDEBAR.AR_AGING' | translate }}</span>
                </a>
            </div>
        </div>

        <!-- Financials Group -->
        <div class="space-y-1">
            <h3 class="px-3 text-xs font-bold text-surface-400 uppercase tracking-wider mb-2">{{ 'SIDEBAR.ACCOUNTING' | translate }}</h3>

            <div class="ms-6 space-y-1 border-s-2 border-surface-200 ps-3">
                <h4 class="px-2 py-1 text-xs font-semibold text-surface-400 uppercase">{{ 'SIDEBAR.ACCOUNTING_BASIC' | translate }}</h4>
                <a routerLink="/accounting/chart-of-accounts" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-list text-xs"></i>
                    <span>{{ 'SIDEBAR.ACCOUNTS' | translate }}</span>
                </a>
                <a routerLink="/accounting/cost-centers" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-sitemap text-xs"></i>
                    <span>{{ 'SIDEBAR.COST_CENTERS' | translate }}</span>
                </a>
                <a routerLink="/accounting/clearing-accounts" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-filter text-xs"></i>
                    <span>{{ 'SIDEBAR.CLEARING_ACCOUNTS' | translate }}</span>
                </a>
                <a routerLink="/accounting/journal-entries" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-list text-xs"></i>
                    <span>{{ 'SIDEBAR.JOURNAL_ENTRIES' | translate }}</span>
                </a>
                <a routerLink="/accounting/journal-entry" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-file-edit text-xs"></i>
                    <span>{{ 'SIDEBAR.NEW_JOURNAL_ENTRY' | translate }}</span>
                </a>
            </div>

            <div class="ms-6 space-y-1 border-s-2 border-surface-200 ps-3 mt-2">
                <h4 class="px-2 py-1 text-xs font-semibold text-surface-400 uppercase">{{ 'SIDEBAR.ACCOUNTING_REPORTS' | translate }}</h4>
                <a routerLink="/accounting/reports" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-chart-bar text-xs"></i>
                    <span>{{ 'SIDEBAR.FINANCIAL_REPORTS' | translate }}</span>
                </a>
                <a routerLink="/accounting/kpis" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-chart-line text-xs"></i>
                    <span>{{ 'SIDEBAR.FINANCIAL_KPIS' | translate }}</span>
                </a>
                <a routerLink="/reconciliation" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-sync text-xs"></i>
                    <span>{{ 'SIDEBAR.RECONCILIATION' | translate }}</span>
                </a>
                <a routerLink="/reconciliation/reports" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-file text-xs"></i>
                    <span>{{ 'SIDEBAR.RECONCILIATION_REPORTS' | translate }}</span>
                </a>
            </div>

            <div class="ms-6 space-y-1 border-s-2 border-surface-200 ps-3 mt-2">
                <h4 class="px-2 py-1 text-xs font-semibold text-surface-400 uppercase">{{ 'SIDEBAR.ACCOUNTING_CASH' | translate }}</h4>
                <a routerLink="/financial/entities" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-wallet text-xs"></i>
                    <span>{{ 'SIDEBAR.ENTITIES' | translate }}</span>
                </a>
                <a routerLink="/collection/cash-management" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-money-bill text-xs"></i>
                    <span>{{ 'SIDEBAR.COLLECTION_CASH' | translate }}</span>
                </a>
                <a routerLink="/financial-custody/management" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-shield text-xs"></i>
                    <span>{{ 'SIDEBAR.FINANCIAL_CUSTODY' | translate }}</span>
                </a>
                <a routerLink="/payment-orders/management" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-credit-card text-xs"></i>
                    <span>{{ 'SIDEBAR.PAYMENT_ORDERS' | translate }}</span>
                </a>
            </div>

            <div class="ms-6 space-y-1 border-s-2 border-surface-200 ps-3 mt-2">
                <h4 class="px-2 py-1 text-xs font-semibold text-surface-400 uppercase">{{ 'SIDEBAR.ACCOUNTING_SETUP' | translate }}</h4>
                <a routerLink="/opening-balance/management" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-calendar-plus text-xs"></i>
                    <span>{{ 'SIDEBAR.OPENING_BALANCE' | translate }}</span>
                </a>
                <a routerLink="/service-catalog/management" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-book text-xs"></i>
                    <span>{{ 'SIDEBAR.SERVICE_CATALOG' | translate }}</span>
                </a>
            </div>
        </div>

        <!-- Human Resources Group -->
        <div class="space-y-1">
            <h3 class="px-3 text-xs font-bold text-surface-400 uppercase tracking-wider mb-2">{{ 'SIDEBAR.HR' | translate }}</h3>

            <a routerLink="/hr/employees" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-users text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.HR_EMPLOYEES' | translate }}</span>
            </a>

            <div class="ms-6 space-y-1 border-s-2 border-surface-200 ps-3">
                <a routerLink="/hr/departments" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-sitemap text-xs"></i>
                    <span>{{ 'SIDEBAR.HR_DEPARTMENTS' | translate }}</span>
                </a>
                <a routerLink="/hr/positions" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-id-card text-xs"></i>
                    <span>{{ 'SIDEBAR.HR_POSITIONS' | translate }}</span>
                </a>
            </div>

            <a routerLink="/hr/payroll" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-money-bill text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.HR_PAYROLL' | translate }}</span>
            </a>

            <a routerLink="/hr/leave-requests" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-calendar-times text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.HR_LEAVES' | translate }}</span>
            </a>

            <a routerLink="/hr/attendance" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-clock text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.HR_ATTENDANCE' | translate }}</span>
            </a>

            <a routerLink="/hr/work-schedules" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-calendar text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.HR_WORK_SCHEDULES' | translate }}</span>
            </a>
        </div>

        <!-- Field Operations Group -->
        <div class="space-y-1">
            <h3 class="px-3 text-xs font-bold text-surface-400 uppercase tracking-wider mb-2">{{ 'SIDEBAR.FIELD_OPERATIONS' | translate }}</h3>

            <a routerLink="/field/operations" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold" [routerLinkActiveOptions]="{exact: false}"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-cog text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.FIELD_OPERATIONS_LIST' | translate }}</span>
            </a>

            <div class="ms-6 space-y-1 border-s-2 border-surface-200 ps-3">
                <h4 class="px-2 py-1 text-xs font-semibold text-surface-400 uppercase">{{ 'SIDEBAR.FIELD_TEAMS_WORKERS' | translate }}</h4>
                <a routerLink="/field/teams" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-users text-xs"></i>
                    <span>{{ 'SIDEBAR.FIELD_TEAMS' | translate }}</span>
                </a>
                <a routerLink="/field/workers" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-user text-xs"></i>
                    <span>{{ 'SIDEBAR.FIELD_WORKERS' | translate }}</span>
                </a>
            </div>

            <div class="ms-6 space-y-1 border-s-2 border-surface-200 ps-3 mt-2">
                <h4 class="px-2 py-1 text-xs font-semibold text-surface-400 uppercase">{{ 'SIDEBAR.FIELD_MATERIALS_EQUIPMENT' | translate }}</h4>
                <a routerLink="/field/material-requests" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-shopping-bag text-xs"></i>
                    <span>{{ 'SIDEBAR.FIELD_MATERIAL_REQUESTS' | translate }}</span>
                </a>
                <a routerLink="/field/equipment" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-wrench text-xs"></i>
                    <span>{{ 'SIDEBAR.FIELD_EQUIPMENT' | translate }}</span>
                </a>
            </div>

            <div class="ms-6 space-y-1 border-s-2 border-surface-200 ps-3 mt-2">
                <h4 class="px-2 py-1 text-xs font-semibold text-surface-400 uppercase">{{ 'SIDEBAR.FIELD_QUALITY' | translate }}</h4>
                <a routerLink="/field/inspections" routerLinkActive="bg-primary-50 text-primary-700 font-semibold"
                   class="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-surface-500 hover:bg-surface-50 hover:text-surface-900 transition-all">
                    <i class="pi pi-check-circle text-xs"></i>
                    <span>{{ 'SIDEBAR.FIELD_INSPECTIONS' | translate }}</span>
                </a>
            </div>
        </div>

         <!-- Administration Group -->
        <div class="space-y-1">
            <h3 class="px-3 text-xs font-bold text-surface-400 uppercase tracking-wider mb-2">{{ 'SIDEBAR.ADMINISTRATION' | translate }}</h3>

            <a routerLink="/admin/users" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-users text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.USERS' | translate }}</span>
            </a>
            <a routerLink="/admin/roles" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-id-card text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.ROLES' | translate }}</span>
            </a>
            <a routerLink="/admin/permissions" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-key text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.PERMISSIONS' | translate }}</span>
            </a>
            <a routerLink="/settings" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-cog text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.SETTINGS' | translate }}</span>
            </a>
            <a routerLink="/data-migration/management" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-database text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.DATA_MIGRATION' | translate }}</span>
            </a>
        </div>
      </div>

      <!-- User Profile / Bottom Section -->
      <div class="p-4 mt-auto bg-surface-50/50">
        <div class="flex items-center gap-3 group cursor-pointer hover:bg-white p-2 rounded-xl transition-all border border-transparent hover:border-surface-200 hover:shadow-sm">
            <img src="https://ui-avatars.com/api/?name=Admin+User&background=2563eb&color=fff" alt="User" class="w-10 h-10 rounded-full md:block hidden">
            <div class="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 md:hidden font-bold">A</div>

            <div class="flex-1 min-w-0">
                <p class="text-sm font-bold text-surface-900 truncate">Administrator</p>
                <p class="text-xs text-surface-500 truncate">admin@core.sys</p>
            </div>

            <button class="text-surface-400 hover:text-red-600 transition-colors" [title]="'SIDEBAR.LOGOUT' | translate" (click)="logout()">
                <i class="pi pi-sign-out text-lg"></i>
            </button>
        </div>
      </div>
    </div>
  `
})
export class SidebarComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private messageService = inject(MessageService);

  logout() {
    // Clear local session and redirect to login
    this.authService.logout();
    this.router.navigate(['/login']);
    this.messageService.add({ severity: 'success', summary: 'Logged Out', detail: 'You have been successfully logged out' });
  }
}
