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
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

interface DistributionBox {
  id: string;
  boxCode: string;
  boxName?: string;
  boxType: string;
  latitude?: number;
  longitude?: number;
  address?: string;
  maxConnections: number;
  currentConnections: number;
  status: string;
  installationDate?: Date;
  installationCost?: number;
  notes?: string;
  station?: {
    id: string;
    name: string;
  };
}

@Component({
  selector: 'app-distribution-boxes-list',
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
    ScreenInfoDialogComponent,
    BaseTableComponent,
  ],
  templateUrl: './distribution-boxes-list.component.html',
  styleUrls: ['./distribution-boxes-list.component.scss']
})
export class DistributionBoxesListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['assets-distribution-boxes'];
  boxes: DistributionBox[] = [];
  stations: any[] = [];
  displayDialog = false;
  selectedBox: DistributionBox | null = null;
  isEditMode = false;

  tableConfig!: BaseTableConfig;

  boxTypes = [
    { label: 'تقليدي', value: 'traditional' },
    { label: 'فيبر', value: 'fiber' },
    { label: 'ذكي', value: 'smart' },
  ];

  statuses = [
    { label: 'نشط', value: 'active' },
    { label: 'مخطط', value: 'planned' },
    { label: 'معطل', value: 'decommissioned' },
  ];

  formData: Partial<DistributionBox> & { stationId?: string } = {
    boxCode: '',
    boxName: '',
    boxType: 'traditional',
    maxConnections: 20,
    currentConnections: 0,
    status: 'active',
    stationId: undefined,
  };

  constructor(
    public trpc: TrpcService,
    private translate: TranslateService,
    private messageService: MessageService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadStations();
    this.initializeTableConfig();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-box',
        title: 'ASSETS.DISTRIBUTION_BOXES.TITLE',
        subtitle: '',
        addButton: {
          label: 'ASSETS.DISTRIBUTION_BOXES.ADD_NEW',
          handler: () => this.openDialog(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'boxCode',
          header: 'ASSETS.DISTRIBUTION_BOXES.CODE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'boxName',
          header: 'ASSETS.DISTRIBUTION_BOXES.NAME',
          type: 'text',
          sortable: true,
        },
        {
          field: 'boxType',
          header: 'ASSETS.DISTRIBUTION_BOXES.TYPE',
          type: 'custom',
          sortable: false,
          template: (row: any) => this.getBoxTypeLabel(row.boxType),
        },
        {
          field: 'connections',
          header: 'ASSETS.DISTRIBUTION_BOXES.CONNECTIONS',
          type: 'custom',
          sortable: false,
          template: (row: any) => `${row.currentConnections}/${row.maxConnections}`,
        },
        {
          field: 'station',
          header: 'ASSETS.DISTRIBUTION_BOXES.STATION',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.station?.name || '-',
        },
        {
          field: 'status',
          header: 'ASSETS.DISTRIBUTION_BOXES.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              active: 'success',
              planned: 'info',
              decommissioned: 'secondary',
            };
            return map[value] || 'secondary';
          },
        },
      ],
      filters: [
        {
          field: 'status',
          type: 'select',
          label: 'ASSETS.DISTRIBUTION_BOXES.STATUS',
          placeholder: 'COMMON.ALL',
          options: this.statuses.map((s: any) => ({
            label: s.label,
            value: s.value,
          })),
        },
      ],
      actions: [
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'COMMON.EDIT',
          handler: (row: any) => this.openDialog(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'COMMON.DELETE',
          handler: (row: any) => this.deleteBox(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const data: any = await this.trpc.client.assets.distributionBoxes.findAll.query({
            businessId: undefined,
            stationId: params.stationId || undefined,
            boxType: params.boxType || undefined,
            status: params.status || undefined,
          });
          this.boxes = Array.isArray(data) ? data : (data?.items || data || []);
          return {
            items: this.boxes,
            total: Array.isArray(data) ? data.length : (data?.total || this.boxes.length),
          };
        } catch (error: any) {
          console.error('Error loading distribution boxes:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('ASSETS.DISTRIBUTION_BOXES.FAILED_TO_LOAD'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 10,
        rowsPerPageOptions: [10, 20, 50],
      },
      emptyMessage: 'ASSETS.DISTRIBUTION_BOXES.NO_DATA',
    };
  }

  loadStations() {
    from(this.trpc.client.organizations.getStations.query()).subscribe({
      next: (data: any) => {
        this.stations = data || [];
      },
      error: (error: any) => {
        console.error('Error loading stations:', error);
      },
    });
  }


  openDialog(box?: DistributionBox) {
    if (box) {
      this.selectedBox = box;
      this.isEditMode = true;
      this.formData = { 
        ...box,
        stationId: box.station?.id,
      };
    } else {
      this.selectedBox = null;
      this.isEditMode = false;
      this.formData = {
        boxCode: '',
        boxName: '',
        boxType: 'traditional',
        maxConnections: 20,
        currentConnections: 0,
        status: 'active',
        stationId: undefined,
      };
    }
    this.displayDialog = true;
  }

  closeDialog() {
    this.displayDialog = false;
    this.selectedBox = null;
    this.formData = {
      boxCode: '',
      boxName: '',
      boxType: 'traditional',
      maxConnections: 20,
      currentConnections: 0,
      status: 'active',
      stationId: undefined,
    };
  }

  saveBox() {
    if (!this.formData.boxCode || !this.formData.boxType || !this.formData.stationId) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('COMMON.WARNING'),
        detail: this.translate.instant('ASSETS.DISTRIBUTION_BOXES.REQUIRED_FIELDS'),
      });
      return;
    }

    if (this.isEditMode && this.selectedBox) {
      // Remove null values for latitude/longitude to avoid validation errors
      const updateData: any = {
        id: this.selectedBox.id,
        ...this.formData,
      };
      if (updateData.latitude === null || updateData.latitude === undefined) {
        delete updateData.latitude;
      }
      if (updateData.longitude === null || updateData.longitude === undefined) {
        delete updateData.longitude;
      }
      
      from(this.trpc.client.assets.distributionBoxes.update.mutate(updateData)).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('ASSETS.DISTRIBUTION_BOXES.UPDATED'),
          });
          this.closeDialog();
          this.baseTable?.reload();
        },
        error: (error: any) => {
          console.error('Error updating distribution box:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('ASSETS.DISTRIBUTION_BOXES.UPDATE_FAILED'),
          });
        },
      });
    } else {
      // Remove null values for latitude/longitude to avoid validation errors
      const createData: any = {
        stationId: this.formData.stationId || '',
        ...this.formData,
      };
      if (createData.latitude === null || createData.latitude === undefined) {
        delete createData.latitude;
      }
      if (createData.longitude === null || createData.longitude === undefined) {
        delete createData.longitude;
      }
      
      from(this.trpc.client.assets.distributionBoxes.create.mutate(createData)).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('ASSETS.DISTRIBUTION_BOXES.CREATED'),
          });
          this.closeDialog();
          this.baseTable?.reload();
        },
        error: (error: any) => {
          console.error('Error creating distribution box:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('ASSETS.DISTRIBUTION_BOXES.CREATE_FAILED'),
          });
        },
      });
    }
  }

  deleteBox(box: DistributionBox) {
    if (confirm(this.translate.instant('ASSETS.DISTRIBUTION_BOXES.CONFIRM_DELETE'))) {
      from(this.trpc.client.assets.distributionBoxes.delete.mutate({ id: box.id })).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('ASSETS.DISTRIBUTION_BOXES.DELETED'),
          });
          this.baseTable?.reload();
        },
        error: (error: any) => {
          console.error('Error deleting distribution box:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('ASSETS.DISTRIBUTION_BOXES.DELETE_FAILED'),
          });
        },
      });
    }
  }

  getBoxTypeLabel(type: string): string {
    const boxType = this.boxTypes.find(bt => bt.value === type);
    return boxType ? boxType.label : type;
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    const severityMap: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
      active: 'success',
      planned: 'info',
      decommissioned: 'warn',
    };
    return severityMap[status] || null;
  }

  getStatusLabel(status: string): string {
    const statusObj = this.statuses.find(s => s.value === status);
    return statusObj ? statusObj.label : status;
  }
}

