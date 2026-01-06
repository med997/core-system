import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { CheckboxModule } from 'primeng/checkbox';
import { Select } from 'primeng/select';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-storage-locations',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    ConfirmDialogModule,
    InputTextModule,
    InputNumberModule,
    CheckboxModule,
    Select,
    TranslateModule,
    FormsModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="space-y-8 animate-fade-in">
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
              <i class="pi pi-map-marker text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.STORAGE_LOCATIONS.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.STORAGE_LOCATIONS.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'INVENTORY.STORAGE_LOCATIONS.NEW_LOCATION' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="locations" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'INVENTORY.STORAGE_LOCATIONS.TABLE.CODE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.STORAGE_LOCATIONS.TABLE.NAME' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.STORAGE_LOCATIONS.TABLE.WAREHOUSE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.STORAGE_LOCATIONS.TABLE.ZONE' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'INVENTORY.STORAGE_LOCATIONS.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-location>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4 font-mono text-sm">{{ location.code }}</td>
              <td class="p-4 font-bold">{{ location.name || '-' }}</td>
              <td class="p-4">{{ location.warehouse?.name || '-' }}</td>
              <td class="p-4">{{ location.zone || '-' }}</td>
              <td class="p-4 text-end">
                <button 
                  (click)="viewLocation(location)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-eye"></i>
                </button>
                <button 
                  (click)="editLocation(location)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-pencil"></i>
                </button>
                <button 
                  (click)="deleteLocation(location)" 
                  class="p-2 text-surface-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-trash"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- Location Dialog -->
      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="(currentLocation.id ? 'INVENTORY.STORAGE_LOCATIONS.EDIT_LOCATION' : 'INVENTORY.STORAGE_LOCATIONS.NEW_LOCATION') | translate"
        [modal]="true"
        [style]="{width: '600px'}">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.STORAGE_LOCATIONS.FORM.WAREHOUSE' | translate }} *</label>
            <p-select 
              [options]="warehouseOptions" 
              [(ngModel)]="currentLocation.warehouseId"
              [placeholder]="'INVENTORY.STORAGE_LOCATIONS.FORM.SELECT_WAREHOUSE' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.STORAGE_LOCATIONS.FORM.CODE' | translate }} *</label>
              <input type="text" pInputText [(ngModel)]="currentLocation.code" class="w-full" />
            </div>
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.STORAGE_LOCATIONS.FORM.NAME' | translate }}</label>
              <input type="text" pInputText [(ngModel)]="currentLocation.name" class="w-full" />
            </div>
          </div>
          <div class="grid grid-cols-4 gap-4">
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.STORAGE_LOCATIONS.FORM.ZONE' | translate }}</label>
              <input type="text" pInputText [(ngModel)]="currentLocation.zone" class="w-full" />
            </div>
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.STORAGE_LOCATIONS.FORM.RACK' | translate }}</label>
              <input type="text" pInputText [(ngModel)]="currentLocation.rack" class="w-full" />
            </div>
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.STORAGE_LOCATIONS.FORM.SHELF' | translate }}</label>
              <input type="text" pInputText [(ngModel)]="currentLocation.shelf" class="w-full" />
            </div>
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.STORAGE_LOCATIONS.FORM.BIN' | translate }}</label>
              <input type="text" pInputText [(ngModel)]="currentLocation.bin" class="w-full" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.STORAGE_LOCATIONS.FORM.CAPACITY' | translate }}</label>
            <p-inputNumber [(ngModel)]="currentLocation.capacity" [showButtons]="true" class="w-full" [min]="0"></p-inputNumber>
          </div>
          <div>
            <p-checkbox 
              [(ngModel)]="currentLocation.isActive"
              [binary]="true">
              {{ 'INVENTORY.STORAGE_LOCATIONS.FORM.IS_ACTIVE' | translate }}
            </p-checkbox>
          </div>
        </div>
        <ng-template pTemplate="footer">
          <p-button 
            [label]="'COMMON.CANCEL' | translate" 
            icon="pi pi-times" 
            (onClick)="dialogVisible = false" 
            [text]="true">
          </p-button>
          <p-button 
            [label]="'COMMON.SAVE' | translate" 
            icon="pi pi-check" 
            (onClick)="saveLocation()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <!-- View Location Dialog -->
      <p-dialog 
        [(visible)]="viewDialogVisible" 
        [header]="'INVENTORY.STORAGE_LOCATIONS.VIEW_LOCATION' | translate"
        [modal]="true"
        [style]="{width: '600px'}">
        <div class="space-y-4" *ngIf="selectedLocation">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.STORAGE_LOCATIONS.TABLE.CODE' | translate }}</label>
              <p class="font-mono text-sm">{{ selectedLocation.code }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.STORAGE_LOCATIONS.TABLE.NAME' | translate }}</label>
              <p>{{ selectedLocation.name || '-' }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.STORAGE_LOCATIONS.TABLE.WAREHOUSE' | translate }}</label>
              <p>{{ selectedLocation.warehouse?.name || '-' }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.STORAGE_LOCATIONS.TABLE.ZONE' | translate }}</label>
              <p>{{ selectedLocation.zone || '-' }}</p>
            </div>
          </div>
        </div>
      </p-dialog>

      <p-confirmDialog [style]="{width: '450px'}"></p-confirmDialog>
      <p-toast></p-toast>
    </div>
  `
})
export class StorageLocationsComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['inventory-storage-locations'];
  locations: any[] = [];
  loading = false;
  dialogVisible = false;
  viewDialogVisible = false;
  currentLocation: any = {};
  selectedLocation: any = null;
  warehouses: any[] = [];
  warehouseOptions: any[] = [];

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await Promise.all([this.loadLocations(), this.loadWarehouses()]);
  }

  async loadLocations() {
    try {
      this.loading = true;
      const result = await this.trpc.client.inventory.storageLocations.findAll.query({});
      this.locations = result || [];
    } catch (error) {
      console.error('Error loading storage locations:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.STORAGE_LOCATIONS.ERROR.LOAD_TITLE'),
        detail: this.translate.instant('INVENTORY.STORAGE_LOCATIONS.ERROR.LOAD_MSG'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async loadWarehouses() {
    try {
      const result = await this.trpc.client.inventory.warehouses.findAll.query();
      this.warehouses = result || [];
      this.warehouseOptions = this.warehouses.map(wh => ({
        label: wh.name,
        value: wh.id,
      }));
    } catch (error) {
      console.error('Error loading warehouses:', error);
    }
  }

  openNew() {
    this.currentLocation = { isActive: true };
    this.dialogVisible = true;
  }

  editLocation(location: any) {
    this.currentLocation = { ...location };
    this.dialogVisible = true;
  }

  async viewLocation(location: any) {
    try {
      const result = await this.trpc.client.inventory.storageLocations.findOne.query({ id: location.id });
      this.selectedLocation = result;
      this.viewDialogVisible = true;
    } catch (error) {
      console.error('Error loading location details:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.STORAGE_LOCATIONS.ERROR.LOAD_DETAILS_TITLE'),
        detail: this.translate.instant('INVENTORY.STORAGE_LOCATIONS.ERROR.LOAD_DETAILS_MSG'),
      });
    }
  }

  async saveLocation() {
    try {
      if (this.currentLocation.id) {
        await this.trpc.client.inventory.storageLocations.update.mutate({
          id: this.currentLocation.id,
          data: this.currentLocation,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('INVENTORY.STORAGE_LOCATIONS.SUCCESS.UPDATED_TITLE'),
          detail: this.translate.instant('INVENTORY.STORAGE_LOCATIONS.SUCCESS.UPDATED_MSG'),
        });
      } else {
        await this.trpc.client.inventory.storageLocations.create.mutate(this.currentLocation);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('INVENTORY.STORAGE_LOCATIONS.SUCCESS.CREATED_TITLE'),
          detail: this.translate.instant('INVENTORY.STORAGE_LOCATIONS.SUCCESS.CREATED_MSG'),
        });
      }
      this.dialogVisible = false;
      await this.loadLocations();
    } catch (error) {
      console.error('Error saving location:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.STORAGE_LOCATIONS.ERROR.SAVE_TITLE'),
        detail: this.translate.instant('INVENTORY.STORAGE_LOCATIONS.ERROR.SAVE_MSG'),
      });
    }
  }

  deleteLocation(location: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('INVENTORY.STORAGE_LOCATIONS.CONFIRM.MESSAGE', { name: location.name || location.code }),
      header: this.translate.instant('INVENTORY.STORAGE_LOCATIONS.CONFIRM.HEADER'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.inventory.storageLocations.remove.mutate({ id: location.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('INVENTORY.STORAGE_LOCATIONS.SUCCESS.DELETED_TITLE'),
            detail: this.translate.instant('INVENTORY.STORAGE_LOCATIONS.SUCCESS.DELETED_MSG'),
          });
          await this.loadLocations();
        } catch (error: any) {
          console.error('Error deleting location:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.STORAGE_LOCATIONS.ERROR.DELETE_TITLE'),
            detail: error.message || this.translate.instant('INVENTORY.STORAGE_LOCATIONS.ERROR.DELETE_MSG'),
          });
        }
      },
    });
  }
}

