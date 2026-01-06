import { Component, OnInit, ChangeDetectorRef, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { MessageService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-maintenance-plans-list',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    InputTextModule,
    TextareaModule,
    TranslateModule,
    FormsModule,
    ScreenInfoDialogComponent,
    BaseTableComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="space-y-8 animate-fade-in">

      <app-base-table #baseTable [config]="tableConfig"></app-base-table>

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
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['assets-maintenance-plans'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  dialogVisible = false;
  currentPlan: any = {};

  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    this.initializeTableConfig();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-calendar',
        title: 'ASSETS.MAINTENANCE_PLANS.TITLE',
        subtitle: 'ASSETS.MAINTENANCE_PLANS.SUBTITLE',
        addButton: {
          label: 'ASSETS.MAINTENANCE_PLANS.NEW_PLAN',
          handler: () => this.openNew(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'name',
          header: 'ASSETS.MAINTENANCE_PLANS.PLAN_NAME',
          type: 'text',
          sortable: true,
        },
      ],
      filters: [
        {
          field: 'search',
          type: 'text',
          label: 'ASSETS.MAINTENANCE_PLANS.SEARCH',
          placeholder: 'ASSETS.MAINTENANCE_PLANS.SEARCH_PLACEHOLDER',
        },
      ],
      actions: [
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'COMMON.EDIT',
          handler: (row: any) => this.editPlan(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'COMMON.DELETE',
          handler: (row: any) => this.deletePlan(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {
            search: params.search || undefined,
            page: params.page || 1,
            limit: params.limit || 20,
          };
          const result: any = await this.trpc.client.assets.maintenancePlans.findAll.query(queryParams);
          // API might return array or { items, total }
          if (Array.isArray(result)) {
            return {
              items: result || [],
              total: result?.length || 0,
            };
          }
          return {
            items: result?.items || result || [],
            total: result?.total || result?.length || 0,
          };
        } catch (error) {
          console.error('Error loading maintenance plans:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ERROR'),
            detail: 'Failed to load maintenance plans',
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'ASSETS.MAINTENANCE_PLANS.NO_PLANS',
    };
    this.cdr.detectChanges();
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
      this.baseTable?.reload();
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
        this.baseTable?.reload();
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

