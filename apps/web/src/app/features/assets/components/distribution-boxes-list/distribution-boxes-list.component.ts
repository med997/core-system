import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { TextareaModule } from 'primeng/textarea';
import { DatePickerModule } from 'primeng/datepicker';
import { TooltipModule } from 'primeng/tooltip';
import { from } from 'rxjs';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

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
    TranslateModule,
    ButtonModule,
    TableModule,
    TagModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    SelectModule,
    FormsModule,
    TextareaModule,
    DatePickerModule,
    TooltipModule,
    ScreenInfoDialogComponent,
  ],
  templateUrl: './distribution-boxes-list.component.html',
  styleUrls: ['./distribution-boxes-list.component.scss']
})
export class DistributionBoxesListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['assets-distribution-boxes'];
  boxes: DistributionBox[] = [];
  stations: any[] = [];
  loading = false;
  displayDialog = false;
  selectedBox: DistributionBox | null = null;
  isEditMode = false;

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
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.loadBoxes();
    this.loadStations();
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

  loadBoxes() {
    this.loading = true;
    from(this.trpc.client.assets.distributionBoxes.findAll.query()).subscribe({
      next: (data: any) => {
        this.boxes = data as DistributionBox[];
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error loading distribution boxes:', error);
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('COMMON.ERROR'),
          detail: this.translate.instant('ASSETS.DISTRIBUTION_BOXES.FAILED_TO_LOAD'),
        });
        this.loading = false;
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
          this.loadBoxes();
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
          this.loadBoxes();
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
          this.loadBoxes();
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

