import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { MessageService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-maintenance-plans-list',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    InputTextModule,
    TextareaModule,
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
              <i class="pi pi-calendar text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'ASSETS.MAINTENANCE_PLANS.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'ASSETS.MAINTENANCE_PLANS.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'ASSETS.MAINTENANCE_PLANS.NEW_PLAN' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="plans" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'ASSETS.MAINTENANCE_PLANS.PLAN_NAME' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'COMMON.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-plan>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4">{{ plan.name }}</td>
              <td class="p-4 text-end">
                <button 
                  (click)="editPlan(plan)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-pencil"></i>
                </button>
                <button 
                  (click)="deletePlan(plan)" 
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
        [header]="(currentPlan.id ? 'ASSETS.MAINTENANCE_PLANS.EDIT_PLAN' : 'ASSETS.MAINTENANCE_PLANS.NEW_PLAN') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '800px' }">
        <form (ngSubmit)="savePlan()">
          <div class="space-y-6">
            <!-- Basic Information Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'ASSETS.MAINTENANCE_PLANS.BASIC_INFO' | translate }}
              </h3>
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'ASSETS.MAINTENANCE_PLANS.PLAN_NAME' | translate }} *
                  </label>
                  <input 
                    type="text" 
                    pInputText 
                    [(ngModel)]="currentPlan.name" 
                    [name]="'name'"
                    class="w-full" 
                    required
                    [placeholder]="'ASSETS.MAINTENANCE_PLANS.PLAN_NAME_PLACEHOLDER' | translate"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'ASSETS.MAINTENANCE_PLANS.DESCRIPTION' | translate }}
                  </label>
                  <textarea
                    pTextarea
                    [(ngModel)]="currentPlan.description"
                    [name]="'description'"
                    [rows]="4"
                    class="w-full"
                    [placeholder]="'ASSETS.MAINTENANCE_PLANS.DESCRIPTION_PLACEHOLDER' | translate"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>
        </form>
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
            (onClick)="savePlan()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <p-toast></p-toast>
    </div>
  `
})
export class MaintenancePlansListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['assets-maintenance-plans'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  plans: any[] = [];
  loading = false;
  dialogVisible = false;
  currentPlan: any = {};

  async ngOnInit() {
    await this.loadPlans();
  }

  async loadPlans() {
    try {
      this.loading = true;
      const result = await this.trpc.client.assets.maintenancePlans.findAll.query({});
      this.plans = result || [];
    } catch (error) {
      console.error('Error loading maintenance plans:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: 'Failed to load maintenance plans',
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  openNew() {
    this.currentPlan = {};
    this.dialogVisible = true;
  }

  editPlan(plan: any) {
    this.currentPlan = { ...plan };
    this.dialogVisible = true;
  }

  async savePlan() {
    try {
      if (this.currentPlan.id) {
        await this.trpc.client.assets.maintenancePlans.update.mutate(this.currentPlan);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('SUCCESS'),
          detail: 'Maintenance plan updated',
        });
      } else {
        await this.trpc.client.assets.maintenancePlans.create.mutate(this.currentPlan);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('SUCCESS'),
          detail: 'Maintenance plan created',
        });
      }
      this.dialogVisible = false;
      await this.loadPlans();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message || 'Failed to save maintenance plan',
      });
    }
  }

  async deletePlan(plan: any) {
    if (confirm('Are you sure you want to delete this maintenance plan?')) {
      try {
        await this.trpc.client.assets.maintenancePlans.delete.mutate({ id: plan.id });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('SUCCESS'),
          detail: 'Maintenance plan deleted',
        });
        await this.loadPlans();
      } catch (error: any) {
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('ERROR'),
          detail: error.message || 'Failed to delete maintenance plan',
        });
      }
    }
  }
}

