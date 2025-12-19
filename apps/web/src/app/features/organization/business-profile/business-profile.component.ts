import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrganizationService, Business } from '../../../core/organization/organization.service';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { KpiCardComponent } from '../../../shared/ui/kpi-card/kpi-card.component';
import { StatChartComponent } from '../../../shared/ui/stat-chart/stat-chart.component';
import { ChartConfiguration } from 'chart.js';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-business-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, CardModule, ButtonModule, InputTextModule, ToastModule, KpiCardComponent, StatChartComponent, TranslateModule],
  providers: [MessageService],
  template: `
    <div class="max-w-6xl mx-auto space-y-8 animate-fade-in">
      
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <div class="flex items-center gap-3 mb-1">
                 <div class="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600">
                    <i class="pi pi-chart-bar text-xl"></i>
                 </div>
                 <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'ORGANIZATION.PROFILE.TITLE' | translate }}</h1>
            </div>
            <p class="text-surface-500 text-lg ms-14">{{ 'ORGANIZATION.PROFILE.DESCRIPTION' | translate }}</p>
        </div>
        @if (business?.id) {
            <div class="hidden sm:block">
                <div class="px-4 py-2 bg-primary-50 text-primary-700 rounded-lg text-sm font-semibold border border-primary-100 shadow-sm flex items-center">
                    <i class="pi pi-check-circle me-2"></i> {{ 'ORGANIZATION.PROFILE.VERIFIED_ID' | translate }}: {{ business?.id?.slice(0,8) }}...
                </div>
            </div>
        }
      </div>

      <!-- KPI Section -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <app-kpi-card [title]="'ORGANIZATION.PROFILE.REVENUE' | translate" value="$4.2M" [trend]="12" icon="pi pi-dollar" color="success"></app-kpi-card>
          <app-kpi-card [title]="'ORGANIZATION.PROFILE.ACTIVE_STATIONS' | translate" value="124" [trend]="5" icon="pi pi-building" color="info"></app-kpi-card>
          <app-kpi-card [title]="'ORGANIZATION.PROFILE.EFFICIENCY' | translate" value="94%" [trend]="2" icon="pi pi-chart-line" color="primary"></app-kpi-card>
          <app-kpi-card [title]="'ORGANIZATION.PROFILE.SYSTEM_ALERTS' | translate" value="3" [trend]="-50" icon="pi pi-bell" color="warning"></app-kpi-card>
      </div>

      <!-- Main Layout Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <!-- Performance Chart Column -->
          <div class="lg:col-span-2 space-y-8">
              <div class="glass-panel p-6 rounded-2xl border border-surface-200/50">
                  <h3 class="text-lg font-bold text-surface-800 mb-6">{{ 'ORGANIZATION.PROFILE.REVENUE_TREND' | translate }}</h3>
                  <div class="h-80 w-full">
                      <app-stat-chart type="line" [data]="chartData" [options]="chartOptions"></app-stat-chart>
                  </div>
              </div>
              
               <!-- Quick Actions / Identity Form -->
              <div class="glass-panel p-8 rounded-2xl border border-surface-200/50">
                <div class="flex items-center justify-between mb-6">
                    <h3 class="text-lg font-bold text-surface-800">{{ 'ORGANIZATION.PROFILE.IDENTITY_TITLE' | translate }}</h3>
                    <p-button [label]="'ORGANIZATION.PROFILE.SAVE_CHANGES' | translate" (onClick)="save()" icon="pi pi-check" 
                        styleClass="p-button-primary" [loading]="loading"></p-button>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div class="space-y-2">
                        <label for="name" class="text-sm font-medium text-surface-600">{{ 'ORGANIZATION.PROFILE.NAME' | translate }}</label>
                        <input id="name" pInputText [(ngModel)]="form.name" class="w-full" [placeholder]="'ORGANIZATION.PROFILE.NAME_PLACEHOLDER' | translate" />
                    </div>
                    <div class="space-y-2">
                        <label for="taxNumber" class="text-sm font-medium text-surface-600">{{ 'ORGANIZATION.PROFILE.TAX_ID' | translate }}</label>
                        <input id="taxNumber" pInputText [(ngModel)]="form.taxNumber" class="w-full" [placeholder]="'ORGANIZATION.PROFILE.TAX_ID_PLACEHOLDER' | translate" />
                    </div>
                    <div class="space-y-2">
                        <label for="email" class="text-sm font-medium text-surface-600">{{ 'ORGANIZATION.PROFILE.EMAIL' | translate }}</label>
                        <input id="email" pInputText [(ngModel)]="form.email" class="w-full" [placeholder]="'ORGANIZATION.PROFILE.EMAIL_PLACEHOLDER' | translate" />
                    </div>
                    <div class="space-y-2">
                         <label for="address" class="text-sm font-medium text-surface-600">{{ 'ORGANIZATION.PROFILE.ADDRESS' | translate }}</label>
                         <input id="address" pInputText [(ngModel)]="form.address" class="w-full" [placeholder]="'ORGANIZATION.PROFILE.ADDRESS_PLACEHOLDER' | translate" />
                    </div>
                </div>
              </div>
          </div>

          <!-- Side Widget Column -->
          <div class="space-y-6">
             <!-- Status Card -->
             <div class="glass-card p-6 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-white relative overflow-hidden">
                <div class="relative z-10">
                    <h3 class="text-xl font-bold mb-2">{{ 'ORGANIZATION.PROFILE.SYSTEM_STATUS' | translate }}</h3>
                    <div class="flex items-center gap-2 mb-4">
                        <span class="w-3 h-3 rounded-full bg-emerald-400 animate-pulse"></span>
                        <span class="font-medium text-primary-100">{{ 'ORGANIZATION.PROFILE.ALL_OPERATIONAL' | translate }}</span>
                    </div>
                    <p class="text-sm text-primary-200 leading-relaxed">
                        {{ 'ORGANIZATION.PROFILE.CLOUD_MSG' | translate }}
                    </p>
                </div>
                <i class="pi pi-cloud absolute -right-4 -bottom-4 text-9xl text-white/10 rotate-12"></i>
             </div>

             <!-- Recent Activity -->
             <div class="glass-panel p-6 rounded-2xl border border-surface-200/50">
                 <h3 class="text-sm font-bold text-surface-500 uppercase tracking-wider mb-4">{{ 'ORGANIZATION.PROFILE.RECENT_ACTIVITY' | translate }}</h3>
                 <div class="space-y-4">
                     <p class="text-sm text-surface-400 italic">{{ 'ORGANIZATION.PROFILE.NO_ACTIVITY' | translate }}</p>
                 </div>
             </div>
          </div>

      </div>
    </div>
  `
})
export class BusinessProfileComponent implements OnInit {
  private orgService = inject(OrganizationService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);

  business: Business | null = null;
  form: Partial<Business> = {};
  loading = false;

  chartData: any = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
        label: 'Revenue',
        data: [12, 19, 3, 5, 2, 3],
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        borderColor: 'rgba(99, 102, 241, 1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4
    }]
  };

  chartOptions: ChartConfiguration['options'] = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
          x: { display: false },
          y: { display: false }
      },
      elements: {
          point: { radius: 0, hitRadius: 10, hoverRadius: 5 }
      }
  };

  ngOnInit() {
    this.orgService.getMyBusiness().subscribe({
        next: (data) => {
            if (data) {
                this.business = data;
                this.form = { ...data };
            } else {
                this.form = {}; 
            }
        },
        error: () => console.error('Failed to load business profile')
    });
  }

  save() {
    if (this.business) {
        this.orgService.updateMyBusiness(this.form as Business).subscribe({
            next: (updated) => {
                this.business = updated;
                this.form = { ...updated };
                this.messageService.add({ 
                    severity: 'success', 
                    summary: this.translate.instant('ORGANIZATION.PROFILE.SUCCESS'), 
                    detail: this.translate.instant('ORGANIZATION.PROFILE.PROFILE_UPDATED') 
                });
            },
            error: () => {
                this.messageService.add({ 
                    severity: 'error', 
                    summary: this.translate.instant('ORGANIZATION.PROFILE.ERROR'), 
                    detail: this.translate.instant('ORGANIZATION.PROFILE.UPDATE_FAILED') 
                });
            }
        });
    } else {
        this.orgService.createMyBusiness(this.form as Business).subscribe({
            next: (created) => {
                this.business = created;
                this.form = { ...created };
                this.messageService.add({ 
                    severity: 'success', 
                    summary: this.translate.instant('ORGANIZATION.PROFILE.SUCCESS'), 
                    detail: this.translate.instant('ORGANIZATION.PROFILE.CREATED') 
                });
            },
            error: () => {
                this.messageService.add({ 
                    severity: 'error', 
                    summary: this.translate.instant('ORGANIZATION.PROFILE.ERROR'), 
                    detail: this.translate.instant('ORGANIZATION.PROFILE.CREATION_FAILED') 
                });
            }
        });
    }
  }
}
