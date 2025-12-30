import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';
import { CardModule } from 'primeng/card';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { FormsModule } from '@angular/forms';
import { OperationFormComponent } from '../operation-form/operation-form.component';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-operation-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    ConfirmDialogModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    Select,
    FormsModule,
    TooltipModule,
    TagModule,
    CardModule,
    OperationFormComponent,
    ScreenInfoDialogComponent,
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

  operations: any[] = [];
  loading = false;
  dialogVisible = false;
  formDialogVisible = false;
  currentOperation: any = null;
  selectedOperationType: string | null = null;
  selectedStatus: string | null = null;
  selectedPriority: string | null = null;
  searchTerm = '';

  operationTypes: any[] = [];
  statuses: any[] = [];
  priorities: any[] = [];

  async ngOnInit() {
    this.initOptions();
    await this.loadOperations();
  }

  async loadOperations() {
    this.loading = true;
    try {
      const result = await this.trpc.client.field.operations.findAll.query({
        operationType: (this.selectedOperationType as any) || undefined,
        status: (this.selectedStatus as any) || undefined,
        priority: (this.selectedPriority as any) || undefined,
      });
      this.operations = result || [];
      this.cdr.detectChanges();
    } catch (error: any) {
      console.error('Error loading operations:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.OPERATIONS.ERRORS.LOAD_FAILED'),
        detail: error.message || this.translate.instant('FIELD.OPERATIONS.ERRORS.UNKNOWN_ERROR'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onFilterChange() {
    this.loadOperations();
  }

  onSearch() {
    this.loadOperations();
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
          await this.loadOperations();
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
      await this.loadOperations();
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
      await this.loadOperations();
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
          await this.loadOperations();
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
    this.loadOperations();
  }

  onFormCancelled() {
    this.formDialogVisible = false;
  }

  initOptions() {
    this.operationTypes = [
      { label: this.translate.instant('COMMON.ALL'), value: null },
      { label: this.translate.instant('FIELD.OPERATIONS.TYPES.INSTALLATION'), value: 'installation' },
      { label: this.translate.instant('FIELD.OPERATIONS.TYPES.MAINTENANCE'), value: 'maintenance' },
      { label: this.translate.instant('FIELD.OPERATIONS.TYPES.INSPECTION'), value: 'inspection' },
      { label: this.translate.instant('FIELD.OPERATIONS.TYPES.DISCONNECTION'), value: 'disconnection' },
      { label: this.translate.instant('FIELD.OPERATIONS.TYPES.RECONNECTION'), value: 'reconnection' },
      { label: this.translate.instant('FIELD.OPERATIONS.TYPES.METER_READING'), value: 'meter_reading' },
      { label: this.translate.instant('FIELD.OPERATIONS.TYPES.COLLECTION'), value: 'collection' },
    ];

    this.statuses = [
      { label: this.translate.instant('COMMON.ALL'), value: null },
      { label: this.translate.instant('FIELD.OPERATIONS.STATUS.DRAFT'), value: 'draft' },
      { label: this.translate.instant('FIELD.OPERATIONS.STATUS.SCHEDULED'), value: 'scheduled' },
      { label: this.translate.instant('FIELD.OPERATIONS.STATUS.ASSIGNED'), value: 'assigned' },
      { label: this.translate.instant('FIELD.OPERATIONS.STATUS.IN_PROGRESS'), value: 'in_progress' },
      { label: this.translate.instant('FIELD.OPERATIONS.STATUS.WAITING_CUSTOMER_CABLE'), value: 'waiting_customer_cable' },
      { label: this.translate.instant('FIELD.OPERATIONS.STATUS.ON_HOLD'), value: 'on_hold' },
      { label: this.translate.instant('FIELD.OPERATIONS.STATUS.COMPLETED'), value: 'completed' },
      { label: this.translate.instant('FIELD.OPERATIONS.STATUS.CANCELLED'), value: 'cancelled' },
      { label: this.translate.instant('FIELD.OPERATIONS.STATUS.REJECTED'), value: 'rejected' },
    ];

    this.priorities = [
      { label: this.translate.instant('COMMON.ALL'), value: null },
      { label: this.translate.instant('FIELD.OPERATIONS.PRIORITY.LOW'), value: 'low' },
      { label: this.translate.instant('FIELD.OPERATIONS.PRIORITY.MEDIUM'), value: 'medium' },
      { label: this.translate.instant('FIELD.OPERATIONS.PRIORITY.HIGH'), value: 'high' },
      { label: this.translate.instant('FIELD.OPERATIONS.PRIORITY.URGENT'), value: 'urgent' },
    ];
  }
}

