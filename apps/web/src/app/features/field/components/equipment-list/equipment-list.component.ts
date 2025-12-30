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
import { EquipmentFormComponent } from '../equipment-form/equipment-form.component';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-equipment-list',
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
    EquipmentFormComponent,
    ScreenInfoDialogComponent,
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

  equipment: any[] = [];
  loading = false;
  formDialogVisible = false;
  currentEquipment: any = null;
  selectedType: string | null = null;
  selectedStatus: string | null = null;
  searchTerm = '';

  types: any[] = [];
  statuses: any[] = [];

  async ngOnInit() {
    this.initOptions();
    await this.loadEquipment();
  }

  initOptions() {
    this.types = [
      { label: this.translate.instant('COMMON.ALL'), value: null },
      { label: this.translate.instant('FIELD.EQUIPMENT.TYPES.TOOL'), value: 'tool' },
      { label: this.translate.instant('FIELD.EQUIPMENT.TYPES.VEHICLE'), value: 'vehicle' },
      { label: this.translate.instant('FIELD.EQUIPMENT.TYPES.DEVICE'), value: 'device' },
      { label: this.translate.instant('FIELD.EQUIPMENT.TYPES.OTHER'), value: 'other' },
    ];

    this.statuses = [
      { label: this.translate.instant('COMMON.ALL'), value: null },
      { label: this.translate.instant('FIELD.EQUIPMENT.STATUS.AVAILABLE'), value: 'available' },
      { label: this.translate.instant('FIELD.EQUIPMENT.STATUS.IN_USE'), value: 'in_use' },
      { label: this.translate.instant('FIELD.EQUIPMENT.STATUS.MAINTENANCE'), value: 'maintenance' },
      { label: this.translate.instant('FIELD.EQUIPMENT.STATUS.DAMAGED'), value: 'damaged' },
      { label: this.translate.instant('FIELD.EQUIPMENT.STATUS.RETIRED'), value: 'retired' },
    ];
  }

  async loadEquipment() {
    this.loading = true;
    try {
      const result = await this.trpc.client.field.equipment.findAll.query({
        equipmentType: this.selectedType || undefined,
        status: this.selectedStatus || undefined,
        searchTerm: this.searchTerm || undefined,
      });
      this.equipment = result || [];
      this.cdr.detectChanges();
    } catch (error: any) {
      console.error('Error loading equipment:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.EQUIPMENT.ERRORS.LOAD_FAILED'),
        detail: error.message || 'Unknown error',
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onFilterChange() {
    this.loadEquipment();
  }

  onSearch() {
    this.loadEquipment();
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
          await this.loadEquipment();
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
    this.loadEquipment();
  }

  onFormCancelled() {
    this.formDialogVisible = false;
  }
}

