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
import { InspectionFormComponent } from '../inspection-form/inspection-form.component';
import { BaseTableComponent } from '../../../../shared/components/base-table/base-table.component';
import { BaseTableConfig } from '../../../../shared/components/base-table/base-table.types';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-inspection-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    ConfirmDialogModule,
    ButtonModule,
    DialogModule,
    FormsModule,
    InspectionFormComponent,
    BaseTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './inspection-list.component.html',
  styleUrls: ['./inspection-list.component.scss']
})
export class InspectionListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['field-inspections'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  formDialogVisible = false;
  currentInspection: any = null;

  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;
  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    this.initTableConfig();
    this.cdr.detectChanges();
  }

  initTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-check-circle',
        title: 'FIELD.INSPECTIONS.TITLE',
        subtitle: 'FIELD.INSPECTIONS.SUBTITLE',
        addButton: {
          label: 'FIELD.INSPECTIONS.ADD_NEW',
          handler: () => this.openNew(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        { field: 'inspectionNumber', header: 'FIELD.INSPECTIONS.TABLE.INSPECTION_NUMBER', type: 'text', sortable: true },
        {
          field: 'operation',
          header: 'FIELD.INSPECTIONS.TABLE.OPERATION',
          type: 'custom',
          sortable: false,
          template: (row: any) => {
            return row.operation?.operationNumber || '-';
          },
        },
        {
          field: 'inspectionType',
          header: 'FIELD.INSPECTIONS.TABLE.TYPE',
          type: 'custom',
          sortable: true,
          template: ((translate: TranslateService) => (row: any) => {
            return translate.instant('FIELD.INSPECTIONS.TYPE.' + row.inspectionType.toUpperCase());
          })(this.translate),
        },
        {
          field: 'inspector',
          header: 'FIELD.INSPECTIONS.TABLE.INSPECTOR',
          type: 'custom',
          sortable: false,
          template: (row: any) => {
            return row.inspector?.name || '-';
          },
        },
        {
          field: 'inspectionDate',
          header: 'FIELD.INSPECTIONS.TABLE.DATE',
          type: 'date',
          sortable: true,
        },
        {
          field: 'status',
          header: 'FIELD.INSPECTIONS.TABLE.STATUS',
          type: 'tag',
          sortable: true,
          tagValueKey: (value: any) => 'FIELD.INSPECTIONS.STATUS.' + value.toUpperCase(),
          tagSeverity: (value: any) => this.getStatusSeverity(value),
        },
        {
          field: 'overallScore',
          header: 'FIELD.INSPECTIONS.TABLE.SCORE',
          type: 'text',
          sortable: false,
          format: (value: any) => value || '-',
        },
      ],
      filters: [
        {
          field: 'searchTerm',
          type: 'text',
          label: 'COMMON.SEARCH',
          placeholder: 'FIELD.INSPECTIONS.SEARCH_PLACEHOLDER',
          icon: 'pi pi-search',
        },
        {
          field: 'status',
          type: 'select',
          label: 'FIELD.INSPECTIONS.TABLE.STATUS',
          placeholder: 'COMMON.ALL',
          options: [
            { label: 'COMMON.ALL', value: null },
            { label: 'FIELD.INSPECTIONS.STATUS.PENDING', value: 'pending' },
            { label: 'FIELD.INSPECTIONS.STATUS.PASSED', value: 'passed' },
            { label: 'FIELD.INSPECTIONS.STATUS.FAILED', value: 'failed' },
            { label: 'FIELD.INSPECTIONS.STATUS.CONDITIONAL', value: 'conditional' },
          ],
        },
        {
          field: 'inspectionType',
          type: 'select',
          label: 'FIELD.INSPECTIONS.TABLE.TYPE',
          placeholder: 'COMMON.ALL',
          options: [
            { label: 'COMMON.ALL', value: null },
            { label: 'FIELD.INSPECTIONS.TYPE.QUALITY', value: 'quality' },
            { label: 'FIELD.INSPECTIONS.TYPE.SAFETY', value: 'safety' },
            { label: 'FIELD.INSPECTIONS.TYPE.COMPLETION', value: 'completion' },
          ],
        },
        {
          field: 'inspectionDate',
          type: 'daterange',
          label: 'FIELD.INSPECTIONS.TABLE.DATE',
          placeholder: 'COMMON.SELECT_DATE',
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'FIELD.INSPECTIONS.ACTIONS.VIEW',
          handler: (row: any) => this.viewInspection(row),
        },
        {
          type: 'custom',
          icon: 'pi pi-check',
          severity: 'success',
          tooltip: 'FIELD.INSPECTIONS.ACTIONS.APPROVE',
          handler: (row: any) => this.approveInspection(row),
          visible: (row: any) => row.status === 'pending',
        },
        {
          type: 'custom',
          icon: 'pi pi-times',
          severity: 'danger',
          tooltip: 'FIELD.INSPECTIONS.ACTIONS.REJECT',
          handler: (row: any) => this.rejectInspection(row),
          visible: (row: any) => row.status === 'pending',
        },
      ],
      apiQuery: async (params: any) => {
        // API returns array, so we need to adapt it
        const result = await this.trpc.client.field.inspections.findAll.query({
          status: params.status || undefined,
          inspectionType: params.inspectionType || undefined,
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
      emptyMessage: 'FIELD.INSPECTIONS.NO_INSPECTIONS',
    };
  }

  openNew() {
    this.currentInspection = null;
    this.formDialogVisible = true;
  }

  viewInspection(inspection: any) {
    this.router.navigate(['/field/inspections', inspection.id]);
  }

  async approveInspection(inspection: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('FIELD.INSPECTIONS.CONFIRM_APPROVE'),
      header: this.translate.instant('FIELD.INSPECTIONS.APPROVE'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.field.inspections.approve.mutate({
            id: inspection.id,
          });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('FIELD.INSPECTIONS.SUCCESS'),
            detail: this.translate.instant('FIELD.INSPECTIONS.APPROVED_SUCCESS'),
          });
          if (this.baseTable) {
            this.baseTable.reload();
          }
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('FIELD.INSPECTIONS.ERROR'),
            detail: error.message || 'Unknown error',
          });
        }
      },
    });
  }

  async rejectInspection(inspection: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('FIELD.INSPECTIONS.CONFIRM_REJECT'),
      header: this.translate.instant('FIELD.INSPECTIONS.REJECT'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.field.inspections.reject.mutate({
            id: inspection.id,
            notes: 'Rejected by inspector',
          });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('FIELD.INSPECTIONS.SUCCESS'),
            detail: this.translate.instant('FIELD.INSPECTIONS.REJECTED_SUCCESS'),
          });
          if (this.baseTable) {
            this.baseTable.reload();
          }
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('FIELD.INSPECTIONS.ERROR'),
            detail: error.message || 'Unknown error',
          });
        }
      },
    });
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    switch (status) {
      case 'passed':
        return 'success';
      case 'failed':
        return 'danger';
      case 'conditional':
        return 'warn';
      default:
        return 'info';
    }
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
