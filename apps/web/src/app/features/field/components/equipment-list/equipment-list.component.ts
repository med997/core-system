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
import { EquipmentFormComponent } from '../equipment-form/equipment-form.component';
import { BaseTableComponent } from '../../../../shared/components/base-table/base-table.component';
import { BaseTableConfig } from '../../../../shared/components/base-table/base-table.types';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-equipment-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    ConfirmDialogModule,
    ButtonModule,
    DialogModule,
    FormsModule,
    EquipmentFormComponent,
    BaseTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './equipment-list.component.html',
  styleUrls: ['./equipment-list.component.scss']
})
export class EquipmentListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['field-equipment'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  formDialogVisible = false;
  currentEquipment: any = null;

  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;
  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    this.initTableConfig();
    this.cdr.detectChanges();
  }

  initTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-wrench',
        title: 'FIELD.EQUIPMENT.TITLE',
        subtitle: 'FIELD.EQUIPMENT.SUBTITLE',
        addButton: {
          label: 'FIELD.EQUIPMENT.ADD_NEW',
          handler: () => this.openNew(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        { field: 'equipmentCode', header: 'FIELD.EQUIPMENT.TABLE.EQUIPMENT_CODE', type: 'text', sortable: true },
        { field: 'name', header: 'FIELD.EQUIPMENT.TABLE.NAME', type: 'text', sortable: true },
        {
          field: 'equipmentType',
          header: 'FIELD.EQUIPMENT.TABLE.TYPE',
          type: 'custom',
          sortable: true,
          template: ((translate: TranslateService) => (row: any) => {
            return translate.instant('FIELD.EQUIPMENT.TYPES.' + row.equipmentType.toUpperCase());
          })(this.translate),
        },
        {
          field: 'brand',
          header: 'FIELD.EQUIPMENT.TABLE.BRAND',
          type: 'text',
          sortable: false,
          format: (value: any) => value || '-',
        },
        {
          field: 'status',
          header: 'FIELD.EQUIPMENT.TABLE.STATUS',
          type: 'tag',
          sortable: true,
          tagValueKey: (value: any) => 'FIELD.EQUIPMENT.STATUS.' + value.toUpperCase(),
          tagSeverity: (value: any) => this.getStatusSeverity(value),
        },
      ],
      filters: [
        {
          field: 'searchTerm',
          type: 'text',
          label: 'COMMON.SEARCH',
          placeholder: 'FIELD.EQUIPMENT.SEARCH_PLACEHOLDER',
          icon: 'pi pi-search',
        },
        {
          field: 'equipmentType',
          type: 'select',
          label: 'FIELD.EQUIPMENT.TABLE.TYPE',
          placeholder: 'COMMON.ALL',
          options: [
            { label: 'COMMON.ALL', value: null },
            { label: 'FIELD.EQUIPMENT.TYPES.TOOL', value: 'tool' },
            { label: 'FIELD.EQUIPMENT.TYPES.VEHICLE', value: 'vehicle' },
            { label: 'FIELD.EQUIPMENT.TYPES.DEVICE', value: 'device' },
            { label: 'FIELD.EQUIPMENT.TYPES.OTHER', value: 'other' },
          ],
        },
        {
          field: 'status',
          type: 'select',
          label: 'FIELD.EQUIPMENT.TABLE.STATUS',
          placeholder: 'COMMON.ALL',
          options: [
            { label: 'COMMON.ALL', value: null },
            { label: 'FIELD.EQUIPMENT.STATUS.AVAILABLE', value: 'available' },
            { label: 'FIELD.EQUIPMENT.STATUS.IN_USE', value: 'in_use' },
            { label: 'FIELD.EQUIPMENT.STATUS.MAINTENANCE', value: 'maintenance' },
            { label: 'FIELD.EQUIPMENT.STATUS.DAMAGED', value: 'damaged' },
            { label: 'FIELD.EQUIPMENT.STATUS.RETIRED', value: 'retired' },
          ],
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'FIELD.EQUIPMENT.ACTIONS.VIEW',
          handler: (row: any) => this.viewEquipment(row),
        },
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'FIELD.EQUIPMENT.ACTIONS.EDIT',
          handler: (row: any) => this.editEquipment(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'FIELD.EQUIPMENT.ACTIONS.DELETE',
          handler: (row: any) => this.deleteEquipment(row),
        },
      ],
      apiQuery: async (params: any) => {
        // API returns array, so we need to adapt it
        const result = await this.trpc.client.field.equipment.findAll.query({
          equipmentType: params.equipmentType || undefined,
          status: params.status || undefined,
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
      emptyMessage: 'FIELD.EQUIPMENT.NO_EQUIPMENT',
    };
  }

  openNew() {
    this.currentEquipment = null;
    this.formDialogVisible = true;
  }

  editEquipment(equipment: any) {
    this.currentEquipment = { ...equipment };
    this.formDialogVisible = true;
  }

  viewEquipment(equipment: any) {
    this.router.navigate(['/field/equipment', equipment.id]);
  }

  async deleteEquipment(equipment: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('FIELD.EQUIPMENT.CONFIRM_DELETE', { name: equipment.name }),
      header: this.translate.instant('COMMON.CONFIRM'),
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-danger',
      accept: async () => {
        try {
          await this.trpc.client.field.equipment.delete.mutate({ id: equipment.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('FIELD.EQUIPMENT.DELETE_SUCCESS'),
          });
          if (this.baseTable) {
            this.baseTable.reload();
          }
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('FIELD.EQUIPMENT.ERRORS.DELETE_FAILED'),
            detail: error.message || 'Unknown error',
          });
        }
      },
    });
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    const severityMap: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
      available: 'success',
      in_use: 'info',
      maintenance: 'warn',
      damaged: 'danger',
      retired: 'secondary',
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
