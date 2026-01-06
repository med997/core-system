import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { MessageService } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { TextareaModule } from 'primeng/textarea';
import { DatePickerModule } from 'primeng/datepicker';
import { TooltipModule } from 'primeng/tooltip';
import { ToastModule } from 'primeng/toast';
import { from } from 'rxjs';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

interface MigrationPlan {
  id: string;
  planCode: string;
  planName?: string;
  description?: string;
  oldBox?: { id: string; boxCode: string; boxName?: string };
  newBox?: { id: string; boxCode: string; boxName?: string };
  costPolicy: string;
  costPercentage?: number;
  totalCustomers: number;
  totalWireSaved?: number;
  totalCost?: number;
  status: string;
  plannedStartDate?: Date;
  plannedEndDate?: Date;
  items?: any[];
}

@Component({
  selector: 'app-migration-plans-list',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    TranslateModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    SelectModule,
    FormsModule,
    TextareaModule,
    DatePickerModule,
    TooltipModule,
    ToastModule,
    BaseTableComponent,
  ],
  templateUrl: './migration-plans-list.component.html',
  styleUrls: ['./migration-plans-list.component.scss']
})
export class MigrationPlansListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['assets-migration-plans'];
  plans: MigrationPlan[] = [];
  boxes: any[] = [];
  displayDialog = false;
  selectedPlan: MigrationPlan | null = null;
  isEditMode = false;

  tableConfig!: BaseTableConfig;

  costPolicies = [
    { label: 'مجاني', value: 'free' },
    { label: 'العداد فقط', value: 'meter_only' },
    { label: 'التكلفة الكاملة', value: 'full_cost' },
    { label: 'جزئي', value: 'partial' },
  ];

  statuses = [
    { label: 'مسودة', value: 'draft' },
    { label: 'موافق عليه', value: 'approved' },
    { label: 'قيد التنفيذ', value: 'in_progress' },
    { label: 'مكتمل', value: 'completed' },
  ];

  formData: Partial<MigrationPlan> & { oldBoxId?: string; newBoxId?: string } = {
    planCode: '',
    planName: '',
    costPolicy: 'meter_only',
    costPercentage: 100,
    status: 'draft',
    oldBoxId: undefined,
    newBoxId: undefined,
  };

  constructor(
    public trpc: TrpcService,
    private translate: TranslateService,
    private messageService: MessageService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadBoxes();
    this.initializeTableConfig();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-sitemap',
        title: 'ASSETS.MIGRATION_PLANS.TITLE',
        subtitle: '',
        addButton: {
          label: 'ASSETS.MIGRATION_PLANS.ADD_NEW',
          handler: () => this.openDialog(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'planCode',
          header: 'ASSETS.MIGRATION_PLANS.PLAN_CODE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'planName',
          header: 'ASSETS.MIGRATION_PLANS.PLAN_NAME',
          type: 'text',
          sortable: true,
        },
        {
          field: 'oldBox',
          header: 'ASSETS.MIGRATION_PLANS.OLD_BOX',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.oldBox?.boxCode || '-',
        },
        {
          field: 'newBox',
          header: 'ASSETS.MIGRATION_PLANS.NEW_BOX',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.newBox?.boxCode || '-',
        },
        {
          field: 'totalCustomers',
          header: 'ASSETS.MIGRATION_PLANS.CUSTOMERS',
          type: 'number',
          sortable: true,
        },
        {
          field: 'totalWireSaved',
          header: 'ASSETS.MIGRATION_PLANS.WIRE_SAVED',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.totalWireSaved ? `${row.totalWireSaved.toFixed(0)} م` : '-',
        },
        {
          field: 'status',
          header: 'ASSETS.MIGRATION_PLANS.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              draft: 'secondary',
              approved: 'success',
              in_progress: 'warn',
              completed: 'info',
            };
            return map[value] || 'secondary';
          },
        },
      ],
      filters: [
        {
          field: 'status',
          type: 'select',
          label: 'ASSETS.MIGRATION_PLANS.STATUS',
          placeholder: 'COMMON.ALL',
          options: this.statuses.map((s: any) => ({
            label: s.label,
            value: s.value,
          })),
        },
      ],
      actions: [
        {
          type: 'custom',
          icon: 'pi pi-pencil',
          severity: 'secondary',
          tooltip: 'COMMON.EDIT',
          handler: (row: any) => this.openDialog(row),
          visible: (row: any) => row.status === 'draft',
        },
        {
          type: 'custom',
          icon: 'pi pi-calculator',
          severity: 'info',
          tooltip: 'ASSETS.MIGRATION_PLANS.CALCULATE',
          handler: (row: any) => this.calculateCosts(row),
        },
        {
          type: 'custom',
          icon: 'pi pi-check',
          severity: 'success',
          tooltip: 'ASSETS.MIGRATION_PLANS.APPROVE',
          handler: (row: any) => this.approvePlan(row),
          visible: (row: any) => row.status === 'draft',
        },
        {
          type: 'custom',
          icon: 'pi pi-file',
          severity: 'warn',
          tooltip: 'ASSETS.MIGRATION_PLANS.GENERATE_INVOICES',
          handler: (row: any) => this.generateInvoices(row),
          visible: (row: any) => row.status === 'approved',
        },
        {
          type: 'custom',
          icon: 'pi pi-wrench',
          severity: 'info',
          tooltip: 'ASSETS.MIGRATION_PLANS.GENERATE_WORK_ORDERS',
          handler: (row: any) => this.generateWorkOrders(row),
          visible: (row: any) => row.status === 'approved' || row.status === 'in_progress',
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
          const data: any = await this.trpc.client.assets.migrationPlans.findAll.query({
            businessId: undefined,
            stationId: params.stationId || undefined,
            status: params.status || undefined,
          });
          this.plans = Array.isArray(data) ? data : (data?.items || data || []);
          return {
            items: this.plans,
            total: Array.isArray(data) ? data.length : (data?.total || this.plans.length),
          };
        } catch (error: any) {
          console.error('Error loading migration plans:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('ASSETS.MIGRATION_PLANS.FAILED_TO_LOAD'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 10,
        rowsPerPageOptions: [10, 20, 50],
      },
      emptyMessage: 'ASSETS.MIGRATION_PLANS.NO_DATA',
    };
  }

  loadBoxes() {
    from(this.trpc.client.assets.distributionBoxes.findAll.query()).subscribe({
      next: (data: any) => {
        this.boxes = data as any[];
      },
      error: (error: any) => {
        console.error('Error loading distribution boxes:', error);
      },
    });
  }

  openDialog(plan?: MigrationPlan) {
    if (plan) {
      this.selectedPlan = plan;
      this.isEditMode = true;
      this.formData = { 
        ...plan,
        oldBoxId: plan.oldBox?.id,
        newBoxId: plan.newBox?.id,
      };
    } else {
      this.selectedPlan = null;
      this.isEditMode = false;
      this.formData = {
        planCode: '',
        planName: '',
        costPolicy: 'meter_only',
        costPercentage: 100,
        status: 'draft',
        oldBoxId: undefined,
        newBoxId: undefined,
      };
    }
    this.displayDialog = true;
  }

  closeDialog() {
    this.displayDialog = false;
    this.selectedPlan = null;
    this.formData = {
      planCode: '',
      planName: '',
      costPolicy: 'meter_only',
      costPercentage: 100,
      status: 'draft',
      oldBoxId: undefined,
      newBoxId: undefined,
    };
  }

  savePlan() {
    if (!this.formData.planCode || !this.formData.costPolicy) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('COMMON.WARNING'),
        detail: this.translate.instant('ASSETS.MIGRATION_PLANS.REQUIRED_FIELDS'),
      });
      return;
    }

    if (this.isEditMode && this.selectedPlan) {
      from(this.trpc.client.assets.migrationPlans.update.mutate({
        id: this.selectedPlan.id,
        ...this.formData,
      } as any)).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('ASSETS.MIGRATION_PLANS.UPDATED'),
          });
          this.closeDialog();
          this.baseTable?.reload();
        },
        error: (error: any) => {
          console.error('Error updating migration plan:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('ASSETS.MIGRATION_PLANS.UPDATE_FAILED'),
          });
        },
      });
    } else {
      from(this.trpc.client.assets.migrationPlans.create.mutate({
        ...this.formData,
      } as any)).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('ASSETS.MIGRATION_PLANS.CREATED'),
          });
          this.closeDialog();
          this.baseTable?.reload();
        },
        error: (error: any) => {
          console.error('Error creating migration plan:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('ASSETS.MIGRATION_PLANS.CREATE_FAILED'),
          });
        },
      });
    }
  }

  deletePlan(plan: MigrationPlan) {
    if (confirm(this.translate.instant('ASSETS.MIGRATION_PLANS.CONFIRM_DELETE'))) {
      from(this.trpc.client.assets.migrationPlans.delete.mutate({ id: plan.id })).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('ASSETS.MIGRATION_PLANS.DELETED'),
          });
          this.baseTable?.reload();
        },
        error: (error: any) => {
          console.error('Error deleting migration plan:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('ASSETS.MIGRATION_PLANS.DELETE_FAILED'),
          });
        },
      });
    }
  }

  calculateCosts(plan: MigrationPlan) {
    from(this.trpc.client.assets.migrationPlans.calculate.mutate({ id: plan.id })).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('ASSETS.MIGRATION_PLANS.CALCULATED'),
        });
        this.baseTable?.reload();
      },
      error: (error: any) => {
        console.error('Error calculating costs:', error);
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('COMMON.ERROR'),
          detail: this.translate.instant('ASSETS.MIGRATION_PLANS.CALCULATE_FAILED'),
        });
      },
    });
  }

  approvePlan(plan: MigrationPlan) {
    from(this.trpc.client.assets.migrationPlans.approve.mutate({ id: plan.id })).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('ASSETS.MIGRATION_PLANS.APPROVED'),
        });
        this.baseTable?.reload();
      },
      error: (error: any) => {
        console.error('Error approving plan:', error);
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('COMMON.ERROR'),
          detail: this.translate.instant('ASSETS.MIGRATION_PLANS.APPROVE_FAILED'),
        });
      },
    });
  }

  generateInvoices(plan: MigrationPlan) {
    from(this.trpc.client.assets.migrationPlans.generateInvoices.mutate({ id: plan.id })).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('ASSETS.MIGRATION_PLANS.INVOICES_GENERATED'),
        });
        this.baseTable?.reload();
      },
      error: (error: any) => {
        console.error('Error generating invoices:', error);
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('COMMON.ERROR'),
          detail: this.translate.instant('ASSETS.MIGRATION_PLANS.GENERATE_INVOICES_FAILED'),
        });
      },
    });
  }

  generateWorkOrders(plan: MigrationPlan) {
    from(this.trpc.client.assets.migrationPlans.generateWorkOrders.mutate({ id: plan.id })).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('ASSETS.MIGRATION_PLANS.WORK_ORDERS_GENERATED'),
        });
        this.baseTable?.reload();
      },
      error: (error: any) => {
        console.error('Error generating work orders:', error);
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('COMMON.ERROR'),
          detail: this.translate.instant('ASSETS.MIGRATION_PLANS.GENERATE_WORK_ORDERS_FAILED'),
        });
      },
    });
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    const severityMap: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
      draft: 'info',
      approved: 'success',
      in_progress: 'warn',
      completed: 'success',
    };
    return severityMap[status] || null;
  }

  getStatusLabel(status: string): string {
    const statusObj = this.statuses.find(s => s.value === status);
    return statusObj ? statusObj.label : status;
  }

  getCostPolicyLabel(policy: string): string {
    const policyObj = this.costPolicies.find(p => p.value === policy);
    return policyObj ? policyObj.label : policy;
  }
}

