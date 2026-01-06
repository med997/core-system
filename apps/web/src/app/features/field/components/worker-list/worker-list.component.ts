import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { WorkerFormComponent } from '../worker-form/worker-form.component';
import { WorkerDetailComponent } from '../worker-detail/worker-detail.component';
import { BaseTableComponent } from '../../../../shared/components/base-table/base-table.component';
import { BaseTableConfig, ActionConfig } from '../../../../shared/components/base-table/base-table.types';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { ViewChild } from '@angular/core';

@Component({
  selector: 'app-worker-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    ConfirmDialogModule,
    WorkerFormComponent,
    WorkerDetailComponent,
    BaseTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './worker-list.component.html',
  styleUrls: ['./worker-list.component.scss'],
})
export class WorkerListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['field-workers'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  // Dialogs
  showAddDialog = false;
  showEditDialog = false;
  showDetailDialog = false;
  selectedWorker: any = null;

  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;
  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    this.initTableConfig();
    this.cdr.detectChanges();
  }

  initTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-user',
        title: 'FIELD.WORKERS.TITLE',
        subtitle: 'FIELD.WORKERS.SUBTITLE',
        addButton: {
          label: 'FIELD.WORKERS.ADD_NEW',
          handler: () => this.onAdd(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        { field: 'workerCode', header: 'FIELD.WORKERS.CODE', type: 'text', sortable: true },
        { field: 'name', header: 'FIELD.WORKERS.NAME', type: 'text', sortable: true },
        { field: 'phone', header: 'FIELD.WORKERS.PHONE', type: 'text', sortable: false },
        { field: 'email', header: 'FIELD.WORKERS.EMAIL', type: 'text', sortable: false },
        {
          field: 'rating',
          header: 'FIELD.WORKERS.RATING',
          type: 'custom',
          sortable: false,
          template: (row: any) => {
            return `
              <div class="flex items-center gap-1">
                <i class="pi pi-star-fill text-yellow-500"></i>
                <span>${row.rating || 0}</span>
              </div>
            `;
          },
        },
        {
          field: 'isActive',
          header: 'FIELD.WORKERS.STATUS',
          type: 'tag',
          sortable: true,
        },
        {
          field: 'isAvailable',
          header: 'FIELD.WORKERS.AVAILABILITY',
          type: 'tag',
          sortable: true,
        },
      ],
      filters: [
        {
          field: 'searchTerm',
          type: 'text',
          label: 'COMMON.SEARCH',
          placeholder: 'FIELD.WORKERS.SEARCH_PLACEHOLDER',
          icon: 'pi pi-search',
        },
        {
          field: 'isActive',
          type: 'select',
          label: 'FIELD.WORKERS.STATUS',
          placeholder: 'FIELD.WORKERS.SELECT_STATUS',
          options: [
            { label: 'COMMON.ALL', value: null },
            { label: 'FIELD.WORKERS.ACTIVE', value: true },
            { label: 'FIELD.WORKERS.INACTIVE', value: false },
          ],
        },
        {
          field: 'isAvailable',
          type: 'select',
          label: 'FIELD.WORKERS.AVAILABILITY',
          placeholder: 'FIELD.WORKERS.SELECT_AVAILABILITY',
          options: [
            { label: 'COMMON.ALL', value: null },
            { label: 'FIELD.WORKERS.AVAILABLE', value: true },
            { label: 'FIELD.WORKERS.NOT_AVAILABLE', value: false },
          ],
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'FIELD.WORKERS.VIEW_DETAILS',
          handler: (row: any) => this.onView(row),
        },
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'FIELD.WORKERS.EDIT',
          handler: (row: any) => this.onEdit(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'FIELD.WORKERS.DELETE',
          handler: (row: any) => this.onDelete(row),
        },
      ],
      apiQuery: async (params: any) => {
        // API returns array, so we need to adapt it
        const result = await this.trpc.client.field.workers.findAll.query({
          isActive: params.isActive !== null && params.isActive !== undefined ? params.isActive : undefined,
          isAvailable: params.isAvailable !== null && params.isAvailable !== undefined ? params.isAvailable : undefined,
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
      emptyMessage: 'FIELD.WORKERS.NO_DATA',
      globalFilterFields: ['workerCode', 'name', 'phone', 'email'],
    };
  }

  onAdd() {
    this.selectedWorker = null;
    this.showAddDialog = true;
  }

  onEdit(worker: any) {
    this.selectedWorker = worker;
    this.showEditDialog = true;
  }

  onView(worker: any) {
    this.selectedWorker = worker;
    this.showDetailDialog = true;
  }

  async onDelete(worker: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('FIELD.WORKERS.DELETE_CONFIRM', { name: worker.name }),
      header: this.translate.instant('COMMON.CONFIRM'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.field.workers.delete.mutate({ id: worker.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('FIELD.WORKERS.DELETE_SUCCESS'),
          });
          // Reload base table data
          if (this.baseTable) {
            this.baseTable.reload();
          }
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('FIELD.WORKERS.DELETE_ERROR'),
            detail: error.message,
          });
        }
      },
    });
  }

  onFormSaved() {
    this.showAddDialog = false;
    this.showEditDialog = false;
    // Reload base table data
    if (this.baseTable) {
      this.baseTable.reload();
    }
  }

  onFormCanceled() {
    this.showAddDialog = false;
    this.showEditDialog = false;
    this.selectedWorker = null;
  }
}
