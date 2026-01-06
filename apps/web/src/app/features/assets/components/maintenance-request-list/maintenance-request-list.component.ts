import { Component, OnInit, ChangeDetectorRef, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { Select } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { FormsModule } from '@angular/forms';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-maintenance-request-list',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    TranslateModule,
    DialogModule,
    ToastModule,
    InputTextModule,
    TextareaModule,
    Select,
    FormsModule,
    ScreenInfoDialogComponent,
    BaseTableComponent,
  ],
  providers: [MessageService],
  templateUrl: './maintenance-request-list.component.html',
  styleUrls: ['./maintenance-request-list.component.scss']
})
export class MaintenanceRequestListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['assets-maintenance-requests'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  translate = inject(TranslateService); // Make public for template access
  private cdr = inject(ChangeDetectorRef);

  dialogVisible = false;
  currentRequest: any = {};
  requests: any[] = [];
  stats = {
    open: 0,
    urgent: 0,
    completedMonth: 0
  };

  tableConfig!: BaseTableConfig;

  priorityOptions = [
    { label: 'Low', value: 'low' },
    { label: 'Medium', value: 'medium' },
    { label: 'High', value: 'high' },
    { label: 'Critical', value: 'critical' },
  ];

  statusOptions = [
    { label: 'New', value: 'new' },
    { label: 'Assigned', value: 'assigned' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Pending Parts', value: 'pending_parts' },
    { label: 'Completed', value: 'completed' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  async ngOnInit() {
    this.initializeTableConfig();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-wrench',
        title: 'ASSETS.MAINTENANCE.TITLE',
        subtitle: 'ASSETS.MAINTENANCE.SUBTITLE',
        addButton: {
          label: 'ASSETS.MAINTENANCE.NEW_REQUEST',
          handler: () => this.openNew(),
        },
        screenInfo: this.screenInfo,
      },
      hideHeader: true, // Header is rendered manually in template before KPI cards
      columns: [
        {
          field: 'requestNumber',
          header: 'ASSETS.MAINTENANCE.ID',
          type: 'custom',
          sortable: true,
          template: (row: any, field: string) => row.requestNumber || row.id,
        },
        {
          field: 'title',
          header: 'ASSETS.MAINTENANCE.ISSUE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'asset',
          header: 'ASSETS.MAINTENANCE.ASSET',
          type: 'custom',
          sortable: false,
          template: (row: any, field: string) => row.asset?.name || row.assetId || '-',
        },
        {
          field: 'priority',
          header: 'ASSETS.MAINTENANCE.PRIORITY',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              low: 'info',
              medium: 'warn',
              high: 'danger',
              critical: 'danger',
            };
            return map[value] || 'info';
          },
        },
        {
          field: 'status',
          header: 'BILLING.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              new: 'info',
              assigned: 'warn',
              in_progress: 'warn',
              pending_parts: 'danger',
              completed: 'success',
              cancelled: 'secondary',
            };
            return map[value] || 'info';
          },
        },
      ],
      filters: [
        {
          field: 'status',
          type: 'select',
          label: 'BILLING.STATUS',
          placeholder: 'COMMON.ALL',
          options: this.statusOptions.map((o: any) => ({
            label: o.label,
            value: o.value,
          })),
        },
        {
          field: 'priority',
          type: 'select',
          label: 'ASSETS.MAINTENANCE.PRIORITY',
          placeholder: 'COMMON.ALL',
          options: this.priorityOptions.map((o: any) => ({
            label: o.label,
            value: o.value,
          })),
        },
      ],
      actions: [
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'COMMON.EDIT',
          handler: (row: any) => this.editRequest(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'COMMON.DELETE',
          handler: (row: any) => this.deleteRequest(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {
            status: params.status || undefined,
            priority: params.priority || undefined,
            page: params.page || 1,
            limit: params.limit || 20,
          };
          const result: any = await this.trpc.client.assets.maintenanceRequests.findAll.query(queryParams);
          // Update requests for stats calculations
          this.requests = Array.isArray(result) ? result : (result?.items || result || []);
          this.calculateStats();
          this.cdr.detectChanges(); // Trigger change detection for stats
          // API might return array or { items, total }
          if (Array.isArray(result)) {
            return {
              items: this.requests,
              total: this.requests.length,
            };
          }
          return {
            items: this.requests,
            total: result?.total || this.requests.length,
          };
        } catch (error) {
          console.error('Error loading maintenance requests:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ERROR'),
            detail: 'Failed to load maintenance requests',
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'ASSETS.MAINTENANCE.NO_REQUESTS',
    };
    this.cdr.detectChanges();
  }

  calculateStats() {
    this.stats.open = this.requests.filter(r => ['new', 'assigned', 'in_progress'].includes(r.status)).length;
    this.stats.urgent = this.requests.filter(r => ['high', 'critical'].includes(r.priority)).length;
    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();
    this.stats.completedMonth = this.requests.filter(r => {
      if (r.actualCompletion) {
        const date = new Date(r.actualCompletion);
        return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
      }
      return false;
    }).length;
  }

  openNew() {
    this.currentRequest = {
      priority: 'medium',
      status: 'new',
      requestType: 'breakdown',
    };
    this.dialogVisible = true;
  }

  editRequest(request: any) {
    this.currentRequest = { ...request };
    this.dialogVisible = true;
  }

  async saveRequest() {
    try {
      if (this.currentRequest.id) {
        await this.trpc.client.assets.maintenanceRequests.update.mutate(this.currentRequest);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('SUCCESS'),
          detail: 'Maintenance request updated',
        });
      } else {
        await this.trpc.client.assets.maintenanceRequests.create.mutate(this.currentRequest);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('SUCCESS'),
          detail: 'Maintenance request created',
        });
      }
      this.dialogVisible = false;
      this.baseTable?.reload();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message || 'Failed to save maintenance request',
      });
    }
  }

  async deleteRequest(request: any) {
    if (confirm('Are you sure you want to delete this maintenance request?')) {
      try {
        await this.trpc.client.assets.maintenanceRequests.delete.mutate({ id: request.id });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('SUCCESS'),
          detail: 'Maintenance request deleted',
        });
        this.baseTable?.reload();
      } catch (error: any) {
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('ERROR'),
          detail: error.message || 'Failed to delete maintenance request',
        });
      }
    }
  }

  getPrioritySeverity(priority: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    const severityMap: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
      low: 'info',
      medium: 'warn',
      high: 'warn',
      critical: 'danger',
    };
    return severityMap[priority] || null;
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    const severityMap: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
      new: 'info',
      assigned: 'warn',
      in_progress: 'warn',
      pending_parts: 'warn',
      completed: 'success',
      cancelled: 'secondary',
    };
    return severityMap[status] || null;
  }
}
