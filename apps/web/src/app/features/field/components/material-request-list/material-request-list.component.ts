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
import { MaterialRequestFormComponent } from '../material-request-form/material-request-form.component';
import { BaseTableComponent } from '../../../../shared/components/base-table/base-table.component';
import { BaseTableConfig } from '../../../../shared/components/base-table/base-table.types';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-material-request-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    ConfirmDialogModule,
    ButtonModule,
    DialogModule,
    FormsModule,
    MaterialRequestFormComponent,
    BaseTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './material-request-list.component.html',
  styleUrls: ['./material-request-list.component.scss']
})
export class MaterialRequestListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['field-material-requests'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  formDialogVisible = false;
  currentRequest: any = null;

  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;
  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    this.initTableConfig();
    this.cdr.detectChanges();
  }

  initTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-shopping-bag',
        title: 'FIELD.MATERIAL_REQUESTS.TITLE',
        subtitle: 'FIELD.MATERIAL_REQUESTS.SUBTITLE',
        addButton: {
          label: 'FIELD.MATERIAL_REQUESTS.ADD_NEW',
          handler: () => this.openNew(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        { field: 'requestNumber', header: 'FIELD.MATERIAL_REQUESTS.TABLE.REQUEST_NUMBER', type: 'text', sortable: true },
        {
          field: 'requestDate',
          header: 'FIELD.MATERIAL_REQUESTS.TABLE.REQUEST_DATE',
          type: 'date',
          sortable: true,
        },
        {
          field: 'operation',
          header: 'FIELD.MATERIAL_REQUESTS.TABLE.OPERATION',
          type: 'custom',
          sortable: false,
          template: (row: any) => {
            return row.operation?.operationNumber || '-';
          },
        },
        {
          field: 'requester',
          header: 'FIELD.MATERIAL_REQUESTS.TABLE.REQUESTED_BY',
          type: 'custom',
          sortable: false,
          template: (row: any) => {
            return row.requester?.name || '-';
          },
        },
        {
          field: 'status',
          header: 'FIELD.MATERIAL_REQUESTS.TABLE.STATUS',
          type: 'tag',
          sortable: true,
          tagValueKey: (value: any) => 'FIELD.MATERIAL_REQUESTS.STATUS.' + value.toUpperCase(),
          tagSeverity: (value: any) => this.getStatusSeverity(value),
        },
      ],
      filters: [
        {
          field: 'searchTerm',
          type: 'text',
          label: 'COMMON.SEARCH',
          placeholder: 'FIELD.MATERIAL_REQUESTS.SEARCH_PLACEHOLDER',
          icon: 'pi pi-search',
        },
        {
          field: 'status',
          type: 'select',
          label: 'FIELD.MATERIAL_REQUESTS.TABLE.STATUS',
          placeholder: 'COMMON.ALL',
          options: [
            { label: 'COMMON.ALL', value: null },
            { label: 'FIELD.MATERIAL_REQUESTS.STATUS.PENDING', value: 'pending' },
            { label: 'FIELD.MATERIAL_REQUESTS.STATUS.APPROVED', value: 'approved' },
            { label: 'FIELD.MATERIAL_REQUESTS.STATUS.ISSUED', value: 'issued' },
            { label: 'FIELD.MATERIAL_REQUESTS.STATUS.PARTIALLY_ISSUED', value: 'partially_issued' },
            { label: 'FIELD.MATERIAL_REQUESTS.STATUS.COMPLETED', value: 'completed' },
            { label: 'FIELD.MATERIAL_REQUESTS.STATUS.CANCELLED', value: 'cancelled' },
          ],
        },
        {
          field: 'requestDate',
          type: 'daterange',
          label: 'FIELD.MATERIAL_REQUESTS.TABLE.REQUEST_DATE',
          placeholder: 'COMMON.SELECT_DATE',
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'FIELD.MATERIAL_REQUESTS.ACTIONS.VIEW',
          handler: (row: any) => this.viewRequest(row),
        },
        {
          type: 'custom',
          icon: 'pi pi-check',
          severity: 'success',
          tooltip: 'FIELD.MATERIAL_REQUESTS.ACTIONS.APPROVE',
          handler: (row: any) => this.approveRequest(row),
          visible: (row: any) => row.status === 'pending',
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'FIELD.MATERIAL_REQUESTS.ACTIONS.DELETE',
          handler: (row: any) => this.deleteRequest(row),
          visible: (row: any) => row.status === 'pending',
        },
      ],
      apiQuery: async (params: any) => {
        // API returns array, so we need to adapt it
        const result = await this.trpc.client.field.materialRequests.findAll.query({
          status: params.status || undefined,
          startDate: params.requestDateFrom || undefined,
          endDate: params.requestDateTo || undefined,
          searchTerm: params.searchTerm || undefined,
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
      emptyMessage: 'FIELD.MATERIAL_REQUESTS.NO_REQUESTS',
    };
  }

  openNew() {
    this.currentRequest = null;
    this.formDialogVisible = true;
  }

  viewRequest(request: any) {
    this.router.navigate(['/field/material-requests', request.id]);
  }

  async approveRequest(request: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('FIELD.MATERIAL_REQUESTS.CONFIRM_APPROVE', { number: request.requestNumber }),
      header: this.translate.instant('COMMON.CONFIRM'),
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-success',
      accept: async () => {
        try {
          await this.trpc.client.field.materialRequests.approve.mutate({ id: request.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('FIELD.MATERIAL_REQUESTS.APPROVE_SUCCESS'),
          });
          if (this.baseTable) {
            this.baseTable.reload();
          }
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('FIELD.MATERIAL_REQUESTS.ERRORS.APPROVE_FAILED'),
            detail: error.message || 'Unknown error',
          });
        }
      },
    });
  }

  async deleteRequest(request: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('FIELD.MATERIAL_REQUESTS.CONFIRM_DELETE', { number: request.requestNumber }),
      header: this.translate.instant('COMMON.CONFIRM'),
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-danger',
      accept: async () => {
        try {
          await this.trpc.client.field.materialRequests.delete.mutate({ id: request.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('FIELD.MATERIAL_REQUESTS.DELETE_SUCCESS'),
          });
          if (this.baseTable) {
            this.baseTable.reload();
          }
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('FIELD.MATERIAL_REQUESTS.ERRORS.DELETE_FAILED'),
            detail: error.message || 'Unknown error',
          });
        }
      },
    });
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    const severityMap: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
      pending: 'warn',
      approved: 'info',
      issued: 'success',
      partially_issued: 'warn',
      completed: 'success',
      cancelled: 'danger',
    };
    return severityMap[status] || null;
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
