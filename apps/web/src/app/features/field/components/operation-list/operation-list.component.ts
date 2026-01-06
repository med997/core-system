import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { FormsModule } from '@angular/forms';
import { OperationFormComponent } from '../operation-form/operation-form.component';
import { BaseTableComponent } from '../../../../shared/components/base-table/base-table.component';
import { BaseTableConfig } from '../../../../shared/components/base-table/base-table.types';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-operation-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    ConfirmDialogModule,
    ButtonModule,
    DialogModule,
    FormsModule,
    OperationFormComponent,
    BaseTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './operation-list.component.html',
  styleUrls: ['./operation-list.component.scss']
})
export class OperationListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['field-operations'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  formDialogVisible = false;
  currentOperation: any = null;

  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;
  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    this.initTableConfig();
    this.cdr.detectChanges();
  }

  initTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-cog',
        title: 'FIELD.OPERATIONS.TITLE',
        subtitle: 'FIELD.OPERATIONS.SUBTITLE',
        addButton: {
          label: 'FIELD.OPERATIONS.ADD_NEW',
          handler: () => this.openNew(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        { field: 'operationNumber', header: 'FIELD.OPERATIONS.TABLE.OPERATION_NUMBER', type: 'text', sortable: true },
        {
          field: 'operationType',
          header: 'FIELD.OPERATIONS.TABLE.TYPE',
          type: 'custom',
          sortable: true,
          template: ((translate: TranslateService) => (row: any) => {
            return `<span>${translate.instant('FIELD.OPERATIONS.TYPES.' + row.operationType.toUpperCase())}</span>`;
          })(this.translate),
        },
        { field: 'title', header: 'FIELD.OPERATIONS.TABLE.TITLE', type: 'text', sortable: true },
        {
          field: 'status',
          header: 'FIELD.OPERATIONS.TABLE.STATUS',
          type: 'tag',
          sortable: true,
          tagValueKey: (value: any) => 'FIELD.OPERATIONS.STATUS.' + value.toUpperCase(),
          tagSeverity: (value: any) => this.getStatusSeverity(value),
        },
        {
          field: 'priority',
          header: 'FIELD.OPERATIONS.TABLE.PRIORITY',
          type: 'tag',
          sortable: true,
          tagValueKey: (value: any) => 'FIELD.OPERATIONS.PRIORITY.' + value.toUpperCase(),
          tagSeverity: (value: any) => this.getPrioritySeverity(value),
        },
        {
          field: 'scheduledDate',
          header: 'FIELD.OPERATIONS.TABLE.SCHEDULED_DATE',
          type: 'date',
          sortable: true,
        },
      ],
      filters: [
        {
          field: 'operationType',
          type: 'select',
          label: 'FIELD.OPERATIONS.FILTERS.TYPE',
          placeholder: 'FIELD.OPERATIONS.FILTERS.ALL_TYPES',
          icon: 'pi pi-filter',
          options: [
            { label: 'COMMON.ALL', value: null },
            { label: 'FIELD.OPERATIONS.TYPES.INSTALLATION', value: 'installation' },
            { label: 'FIELD.OPERATIONS.TYPES.MAINTENANCE', value: 'maintenance' },
            { label: 'FIELD.OPERATIONS.TYPES.INSPECTION', value: 'inspection' },
            { label: 'FIELD.OPERATIONS.TYPES.DISCONNECTION', value: 'disconnection' },
            { label: 'FIELD.OPERATIONS.TYPES.RECONNECTION', value: 'reconnection' },
            { label: 'FIELD.OPERATIONS.TYPES.METER_READING', value: 'meter_reading' },
            { label: 'FIELD.OPERATIONS.TYPES.COLLECTION', value: 'collection' },
          ],
        },
        {
          field: 'status',
          type: 'select',
          label: 'FIELD.OPERATIONS.FILTERS.STATUS',
          placeholder: 'FIELD.OPERATIONS.FILTERS.ALL_STATUSES',
          icon: 'pi pi-info-circle',
          options: [
            { label: 'COMMON.ALL', value: null },
            { label: 'FIELD.OPERATIONS.STATUS.DRAFT', value: 'draft' },
            { label: 'FIELD.OPERATIONS.STATUS.SCHEDULED', value: 'scheduled' },
            { label: 'FIELD.OPERATIONS.STATUS.ASSIGNED', value: 'assigned' },
            { label: 'FIELD.OPERATIONS.STATUS.IN_PROGRESS', value: 'in_progress' },
            { label: 'FIELD.OPERATIONS.STATUS.WAITING_CUSTOMER_CABLE', value: 'waiting_customer_cable' },
            { label: 'FIELD.OPERATIONS.STATUS.ON_HOLD', value: 'on_hold' },
            { label: 'FIELD.OPERATIONS.STATUS.COMPLETED', value: 'completed' },
            { label: 'FIELD.OPERATIONS.STATUS.CANCELLED', value: 'cancelled' },
            { label: 'FIELD.OPERATIONS.STATUS.REJECTED', value: 'rejected' },
          ],
        },
        {
          field: 'priority',
          type: 'select',
          label: 'FIELD.OPERATIONS.FILTERS.PRIORITY',
          placeholder: 'FIELD.OPERATIONS.FILTERS.ALL_PRIORITIES',
          icon: 'pi pi-exclamation-triangle',
          options: [
            { label: 'COMMON.ALL', value: null },
            { label: 'FIELD.OPERATIONS.PRIORITY.LOW', value: 'low' },
            { label: 'FIELD.OPERATIONS.PRIORITY.MEDIUM', value: 'medium' },
            { label: 'FIELD.OPERATIONS.PRIORITY.HIGH', value: 'high' },
            { label: 'FIELD.OPERATIONS.PRIORITY.URGENT', value: 'urgent' },
          ],
        },
        {
          field: 'searchTerm',
          type: 'text',
          label: 'COMMON.SEARCH',
          placeholder: 'FIELD.OPERATIONS.FILTERS.SEARCH_PLACEHOLDER',
          icon: 'pi pi-search',
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'FIELD.OPERATIONS.ACTIONS.VIEW',
          handler: (row: any) => this.viewOperation(row),
        },
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'FIELD.OPERATIONS.ACTIONS.EDIT',
          handler: (row: any) => this.editOperation(row),
        },
        {
          type: 'custom',
          icon: 'pi pi-play',
          severity: 'success',
          tooltip: 'FIELD.OPERATIONS.ACTIONS.START',
          handler: (row: any) => this.startOperation(row),
          visible: (row: any) => row.status === 'assigned' || row.status === 'scheduled',
        },
        {
          type: 'custom',
          icon: 'pi pi-check',
          severity: 'success',
          tooltip: 'FIELD.OPERATIONS.ACTIONS.COMPLETE',
          handler: (row: any) => this.completeOperation(row),
          visible: (row: any) => row.status === 'in_progress',
        },
        {
          type: 'custom',
          icon: 'pi pi-times',
          severity: 'danger',
          tooltip: 'FIELD.OPERATIONS.ACTIONS.CANCEL',
          handler: (row: any) => this.cancelOperation(row),
          visible: (row: any) => row.status !== 'completed' && row.status !== 'cancelled',
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'FIELD.OPERATIONS.ACTIONS.DELETE',
          handler: (row: any) => this.deleteOperation(row),
        },
      ],
      apiQuery: async (params: any) => {
        // API returns array, so we need to adapt it
        const result = await this.trpc.client.field.operations.findAll.query({
          operationType: params.operationType || undefined,
          status: params.status || undefined,
          priority: params.priority || undefined,
        });
        
        // Adapt array response to { items, total } format
        const items = Array.isArray(result) ? result : [];
        return {
          items,
          total: items.length,
        };
      },
      pagination: {
        rows: 10,
        rowsPerPageOptions: [10, 25, 50],
      },
      emptyMessage: 'FIELD.OPERATIONS.NO_OPERATIONS',
      globalFilterFields: ['operationNumber', 'title', 'description'],
    };
  }

  openNew() {
    this.currentOperation = null;
    this.formDialogVisible = true;
  }

  editOperation(operation: any) {
    this.currentOperation = { ...operation };
    this.formDialogVisible = true;
  }

  viewOperation(operation: any) {
    this.router.navigate(['/field/operations', operation.id]);
  }

  async deleteOperation(operation: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('FIELD.OPERATIONS.CONFIRM_DELETE', { title: operation.title }),
      header: this.translate.instant('FIELD.OPERATIONS.DELETE_TITLE'),
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-danger',
      accept: async () => {
        try {
          await this.trpc.client.field.operations.delete.mutate({ id: operation.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('FIELD.OPERATIONS.SUCCESS'),
            detail: this.translate.instant('FIELD.OPERATIONS.DELETE_SUCCESS'),
          });
          if (this.baseTable) {
            this.baseTable.reload();
          }
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('FIELD.OPERATIONS.ERRORS.DELETE_FAILED'),
            detail: error.message || this.translate.instant('FIELD.OPERATIONS.ERRORS.UNKNOWN_ERROR'),
          });
        }
      },
    });
  }

  async startOperation(operation: any) {
    try {
      await this.trpc.client.field.operations.start.mutate({ id: operation.id });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('FIELD.OPERATIONS.SUCCESS'),
        detail: this.translate.instant('FIELD.OPERATIONS.START_SUCCESS'),
      });
      if (this.baseTable) {
        this.baseTable.reload();
      }
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.OPERATIONS.ERRORS.START_FAILED'),
        detail: error.message || this.translate.instant('FIELD.OPERATIONS.ERRORS.UNKNOWN_ERROR'),
      });
    }
  }

  async completeOperation(operation: any) {
    try {
      await this.trpc.client.field.operations.complete.mutate({ id: operation.id });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('FIELD.OPERATIONS.SUCCESS'),
        detail: this.translate.instant('FIELD.OPERATIONS.COMPLETE_SUCCESS'),
      });
      if (this.baseTable) {
        this.baseTable.reload();
      }
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.OPERATIONS.ERRORS.COMPLETE_FAILED'),
        detail: error.message || this.translate.instant('FIELD.OPERATIONS.ERRORS.UNKNOWN_ERROR'),
      });
    }
  }

  async cancelOperation(operation: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('FIELD.OPERATIONS.CONFIRM_CANCEL', { title: operation.title }),
      header: this.translate.instant('FIELD.OPERATIONS.CANCEL_TITLE'),
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-warning',
      accept: async () => {
        try {
          await this.trpc.client.field.operations.cancel.mutate({ id: operation.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('FIELD.OPERATIONS.SUCCESS'),
            detail: this.translate.instant('FIELD.OPERATIONS.CANCEL_SUCCESS'),
          });
          if (this.baseTable) {
            this.baseTable.reload();
          }
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('FIELD.OPERATIONS.ERRORS.CANCEL_FAILED'),
            detail: error.message || this.translate.instant('FIELD.OPERATIONS.ERRORS.UNKNOWN_ERROR'),
          });
        }
      },
    });
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    const severityMap: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
      draft: 'secondary',
      scheduled: 'info',
      assigned: 'warn',
      in_progress: 'info',
      waiting_customer_cable: 'warn',
      on_hold: 'warn',
      completed: 'success',
      cancelled: 'danger',
      rejected: 'danger',
    };
    return severityMap[status] || null;
  }

  getPrioritySeverity(priority: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    const severityMap: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
      low: 'info',
      medium: 'warn',
      high: 'warn',
      urgent: 'danger',
    };
    return severityMap[priority] || null;
  }

  onFormSaved() {
    this.formDialogVisible = false;
    if (this.baseTable) {
      this.baseTable.reload();
    }
  }

  onFormCancelled() {
    this.formDialogVisible = false;
  }
}
