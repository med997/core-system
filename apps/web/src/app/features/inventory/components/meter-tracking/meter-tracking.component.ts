import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { Select } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-meter-tracking',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    InputTextModule,
    TextareaModule,
    Select,
    TagModule,
    TranslateModule,
    FormsModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="space-y-8 animate-fade-in">
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
              <i class="pi pi-sitemap text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.METER_TRACKING.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.METER_TRACKING.SUBTITLE' | translate }}</p>
        </div>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <div class="mb-4 flex gap-4">
          <input 
            type="text" 
            pInputText 
            [(ngModel)]="searchSerial"
            [placeholder]="'INVENTORY.METER_TRACKING.SEARCH_SERIAL' | translate"
            class="flex-1"
            (keyup.enter)="searchBySerial()">
          <p-button 
            [label]="'INVENTORY.METER_TRACKING.SEARCH' | translate" 
            icon="pi pi-search" 
            (onClick)="searchBySerial()">
          </p-button>
          <p-button 
            [label]="'INVENTORY.METER_TRACKING.FILTER_BY_STATUS' | translate" 
            icon="pi pi-filter" 
            (onClick)="openStatusFilter()"
            [text]="true">
          </p-button>
        </div>

        <p-table 
          [value]="meters" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'INVENTORY.METER_TRACKING.TABLE.SERIAL' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.METER_TRACKING.TABLE.STATUS' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.METER_TRACKING.TABLE.WAREHOUSE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.METER_TRACKING.TABLE.STATION' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'INVENTORY.METER_TRACKING.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-meter>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4 font-mono text-sm">{{ meter.serialNumber }}</td>
              <td class="p-4">
                <p-tag [value]="meter.currentStatus" [severity]="getStatusSeverity(meter.currentStatus)"></p-tag>
              </td>
              <td class="p-4">{{ meter.currentWarehouseId || '-' }}</td>
              <td class="p-4">{{ meter.currentStationId || '-' }}</td>
              <td class="p-4 text-end">
                <button 
                  (click)="updateStatus(meter)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-pencil"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- Update Status Dialog -->
      <p-dialog 
        [(visible)]="statusDialogVisible" 
        [header]="'INVENTORY.METER_TRACKING.UPDATE_STATUS' | translate"
        [modal]="true"
        [style]="{width: '500px'}">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.METER_TRACKING.FORM.SERIAL' | translate }}</label>
            <input type="text" pInputText [(ngModel)]="currentMeter.serialNumber" class="w-full" readonly />
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.METER_TRACKING.FORM.STATUS' | translate }} *</label>
            <p-select 
              [options]="statusOptions" 
              [(ngModel)]="currentMeter.status"
              [placeholder]="'INVENTORY.METER_TRACKING.FORM.SELECT_STATUS' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.METER_TRACKING.FORM.NOTES' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="currentMeter.notes" rows="3" class="w-full"></textarea>
          </div>
        </div>
        <ng-template pTemplate="footer">
          <p-button 
            [label]="'COMMON.CANCEL' | translate" 
            icon="pi pi-times" 
            (onClick)="statusDialogVisible = false" 
            [text]="true">
          </p-button>
          <p-button 
            [label]="'COMMON.SAVE' | translate" 
            icon="pi pi-check" 
            (onClick)="saveStatus()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <!-- Status Filter Dialog -->
      <p-dialog 
        [(visible)]="filterDialogVisible" 
        [header]="'INVENTORY.METER_TRACKING.FILTER_BY_STATUS' | translate"
        [modal]="true"
        [style]="{width: '400px'}">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.METER_TRACKING.FORM.STATUS' | translate }}</label>
            <p-select 
              [options]="statusOptions" 
              [(ngModel)]="filterStatus"
              [placeholder]="'INVENTORY.METER_TRACKING.FORM.SELECT_STATUS' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>
        </div>
        <ng-template pTemplate="footer">
          <p-button 
            [label]="'COMMON.CANCEL' | translate" 
            icon="pi pi-times" 
            (onClick)="filterDialogVisible = false" 
            [text]="true">
          </p-button>
          <p-button 
            [label]="'INVENTORY.METER_TRACKING.SEARCH' | translate" 
            icon="pi pi-search" 
            (onClick)="filterByStatus()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <p-toast></p-toast>
    </div>
  `
})
export class MeterTrackingComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['inventory-meter-tracking'];
  meters: any[] = [];
  loading = false;
  statusDialogVisible = false;
  filterDialogVisible = false;
  currentMeter: any = {};
  searchSerial = '';
  filterStatus = '';
  statusOptions = [
    { label: 'IN_MAIN_WAREHOUSE', value: 'in_main_warehouse' },
    { label: 'IN_STATION_WAREHOUSE', value: 'in_station_warehouse' },
    { label: 'WITH_TECHNICIAN', value: 'with_technician' },
    { label: 'INSTALLED', value: 'installed' },
  ];

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    // Load initial data if needed
  }

  async searchBySerial() {
    if (!this.searchSerial.trim()) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('INVENTORY.METER_TRACKING.WARNING.SERIAL_REQUIRED'),
      });
      return;
    }

    try {
      this.loading = true;
      const result = await this.trpc.client.inventory.meterTracking.trackBySerial.query({
        serialNumber: this.searchSerial,
      });
      this.meters = result ? [result] : [];
    } catch (error) {
      console.error('Error searching meter:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.METER_TRACKING.ERROR.SEARCH_TITLE'),
        detail: this.translate.instant('INVENTORY.METER_TRACKING.ERROR.SEARCH_MSG'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async filterByStatus() {
    if (!this.filterStatus) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('INVENTORY.METER_TRACKING.WARNING.STATUS_REQUIRED'),
      });
      return;
    }

    try {
      this.loading = true;
      const result = await this.trpc.client.inventory.meterTracking.findByStatus.query({
        status: this.filterStatus,
      });
      this.meters = result || [];
      this.filterDialogVisible = false;
    } catch (error) {
      console.error('Error filtering meters:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.METER_TRACKING.ERROR.FILTER_TITLE'),
        detail: this.translate.instant('INVENTORY.METER_TRACKING.ERROR.FILTER_MSG'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  updateStatus(meter: any) {
    this.currentMeter = {
      serialNumber: meter.serialNumber,
      status: meter.currentStatus,
      notes: '',
    };
    this.statusDialogVisible = true;
  }

  async saveStatus() {
    try {
      await this.trpc.client.inventory.meterTracking.updateStatus.mutate(this.currentMeter);
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('INVENTORY.METER_TRACKING.SUCCESS.UPDATED_TITLE'),
        detail: this.translate.instant('INVENTORY.METER_TRACKING.SUCCESS.UPDATED_MSG'),
      });
      this.statusDialogVisible = false;
      if (this.searchSerial) {
        await this.searchBySerial();
      }
    } catch (error: any) {
      console.error('Error updating status:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.METER_TRACKING.ERROR.UPDATE_TITLE'),
        detail: error.message || this.translate.instant('INVENTORY.METER_TRACKING.ERROR.UPDATE_MSG'),
      });
    }
  }

  openStatusFilter() {
    this.filterStatus = '';
    this.filterDialogVisible = true;
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    const statusMap: { [key: string]: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined } = {
      in_main_warehouse: 'info',
      in_station_warehouse: 'warn',
      with_technician: 'warn',
      installed: 'success',
    };
    return statusMap[status] || 'secondary';
  }
}

