import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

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

            <a routerLink="/assets/solar" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-sun text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.SOLAR' | translate }}</span>
            </a>

            <a routerLink="/assets/accounting" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-calculator text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.ASSET_ACCOUNTING' | translate }}</span>
            </a>

            <a routerLink="/assets/maintenance/requests" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-wrench text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.MAINTENANCE' | translate }}</span>
            </a>

             <a routerLink="/assets/inventory" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-box text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.INVENTORY' | translate }}</span>
            </a>

            <a routerLink="/assets/network-map" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-map text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.NETWORK_MAP' | translate }}</span>
            </a>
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

            <a routerLink="/billing/invoices" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-receipt text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.INVOICES' | translate }}</span>
            </a>
        </div>

        <!-- Financials Group -->
        <div class="space-y-1">
            <h3 class="px-3 text-xs font-bold text-surface-400 uppercase tracking-wider mb-2">{{ 'SIDEBAR.ACCOUNTING' | translate }}</h3>

            <a routerLink="/accounting/chart-of-accounts" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-list text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.ACCOUNTS' | translate }}</span>
            </a>
            <a routerLink="/accounting/journal-entry" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-file-edit text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.JOURNAL' | translate }}</span>
            </a>
             <a routerLink="/reconciliation" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-sync text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.RECONCILIATION' | translate }}</span>
            </a>
             <a routerLink="/financial/entities" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-wallet text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.ENTITIES' | translate }}</span>
            </a>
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
            <a routerLink="/settings" routerLinkActive="bg-primary-50 text-primary-700 border-s-4 border-primary-600 font-bold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-surface-600 hover:bg-surface-50 hover:text-surface-900 transition-all group border-s-4 border-transparent">
                <i class="pi pi-cog text-lg"></i>
                <span class="text-sm">{{ 'SIDEBAR.SETTINGS' | translate }}</span>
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

            <button class="text-surface-400 hover:text-red-600 transition-colors" [title]="'SIDEBAR.LOGOUT' | translate">
                <i class="pi pi-sign-out text-lg"></i>
            </button>
        </div>
      </div>
    </div>
  `
})
export class SidebarComponent {}
