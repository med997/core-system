
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrganizationService, Station } from '../../../core/organization/organization.service';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToolbarModule } from 'primeng/toolbar';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { StationFormComponent } from './station-form.component';
import { KpiCardComponent } from '../../../shared/ui/kpi-card/kpi-card.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ScreenInfoDialogComponent } from '../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../shared/data/screen-info.data';

@Component({
  selector: 'app-stations-list',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, ToolbarModule, ToastModule, ConfirmDialogModule, StationFormComponent, KpiCardComponent, TranslateModule, ScreenInfoDialogComponent],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="space-y-8 animate-fade-in">
       <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
            <div class="flex items-center gap-3 mb-1">
                <div class="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
                    <i class="pi pi-building text-xl"></i>
                </div>
                <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'ORGANIZATION.STATIONS.TITLE' | translate }}</h1>
                <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
            </div>
            <p class="text-surface-500 text-lg ms-14">{{ 'ORGANIZATION.STATIONS.SUBTITLE' | translate }}</p>
        </div>
        <p-button [label]="'ORGANIZATION.STATIONS.NEW_STATION' | translate" icon="pi pi-plus" (onClick)="openNew()" 
            styleClass="p-button-primary shadow-lg shadow-primary-500/20"></p-button>
      </div>

       <!-- Mini-Dashboard / KPI Widgets -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <app-kpi-card 
          [title]="'ORGANIZATION.STATIONS.TOTAL_STATIONS' | translate" 
          [value]="stations.length" 
          icon="pi pi-building" 
          [trend]="8" 
          [description]="'ORGANIZATION.STATIONS.DESC_TOTAL' | translate"
        ></app-kpi-card>
        
        <app-kpi-card 
          [title]="'ORGANIZATION.STATIONS.OPERATIONAL' | translate" 
          [value]="getOperationalCount()" 
          icon="pi pi-check-circle" 
          [trend]="100" 
          [description]="'ORGANIZATION.STATIONS.DESC_OPERATIONAL' | translate"
          color="success"
        ></app-kpi-card>
        
        <app-kpi-card 
          [title]="'ORGANIZATION.STATIONS.IN_MAINTENANCE' | translate" 
          [value]="0" 
          icon="pi pi-exclamation-circle" 
          [trend]="0" 
          [description]="'ORGANIZATION.STATIONS.DESC_MAINTENANCE' | translate"
          color="warning"
        ></app-kpi-card>
        
        <app-kpi-card 
          [title]="'ORGANIZATION.STATIONS.TOTAL_ASSETS' | translate" 
          [value]="getAssetCount()" 
          icon="pi pi-cog" 
          [trend]="12" 
          [description]="'ORGANIZATION.STATIONS.DESC_ASSETS' | translate"
          color="info"
        ></app-kpi-card>
      </div>

      <!-- Table Card -->
      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table [value]="stations" [tableStyle]="{ 'min-width': '50rem' }" styleClass="p-datatable-sm">
            
            <ng-template pTemplate="header">
                <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
                    <th class="p-4 font-semibold">{{ 'ORGANIZATION.STATIONS.TABLE.NAME_ID' | translate }}</th>
                    <th class="p-4 font-semibold">{{ 'ORGANIZATION.STATIONS.TABLE.BRANCH' | translate }}</th>
                    <th class="p-4 font-semibold">{{ 'ORGANIZATION.STATIONS.TABLE.TYPE' | translate }}</th>
                    <th class="p-4 font-semibold">{{ 'ORGANIZATION.STATIONS.TABLE.LOCATION' | translate }}</th>
                    <th class="p-4 font-semibold">{{ 'ORGANIZATION.STATIONS.TABLE.ASSETS' | translate }}</th>
                    <th class="p-4 font-semibold text-end">{{ 'ORGANIZATION.STATIONS.TABLE.ACTIONS' | translate }}</th>
                </tr>
            </ng-template>

            <ng-template pTemplate="body" let-station>
                <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
                    <td class="p-4">
                        <div class="font-bold text-surface-900">{{ station.name }}</div>
                        <div class="text-xs text-surface-400 font-mono mt-0.5">{{ station.id.split('-')[0] }}...</div>
                    </td>
                    <td class="p-4">
                        <div class="text-sm text-surface-600">
                            {{ station.branch?.nameAr || station.branch?.name || ('ORGANIZATION.STATIONS.TABLE.NO_BRANCH' | translate) }}
                        </div>
                        <div class="text-xs text-surface-400" *ngIf="station.branch?.code">
                            {{ station.branch.code }}
                        </div>
                    </td>
                    <td class="p-4">
                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-50 text-primary-700 border border-primary-100">
                            {{ station.type | titlecase }}
                        </span>
                    </td>
                    <td class="p-4">
                         <div class="flex items-center text-surface-600 text-sm">
                            <i class="pi pi-map-marker text-surface-400 me-2"></i>
                            {{ station.location || 'N/A' }}
                         </div>
                    </td>
                    <td class="p-4">
                        <div class="flex gap-2">
                             <span *ngIf="station.hasGenerators" [title]="'ORGANIZATION.STATIONS.FORM.GENERATORS' | translate" 
                                class="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 shadow-sm">
                                <i class="pi pi-bolt text-xs"></i>
                             </span>
                             <span *ngIf="station.hasSolar" [title]="'ORGANIZATION.STATIONS.FORM.SOLAR' | translate" 
                                class="w-8 h-8 rounded-full bg-yellow-50 text-yellow-600 flex items-center justify-center border border-yellow-100 shadow-sm">
                                <i class="pi pi-sun text-xs"></i>
                             </span>
                             <span *ngIf="!station.hasGenerators && !station.hasSolar" class="text-surface-400 text-xs italic">{{ 'ORGANIZATION.STATIONS.TABLE.NO_ASSETS' | translate }}</span>
                        </div>
                    </td>
                    <td class="p-4 text-end">
                        <button (click)="editStation(station)" class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                            <i class="pi pi-pencil"></i>
                        </button>
                         <button (click)="deleteStation(station)" class="p-2 text-surface-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                            <i class="pi pi-trash"></i>
                        </button>
                    </td>
                </tr>
            </ng-template>

             <ng-template pTemplate="emptymessage">
                <tr>
                    <td colspan="6" class="py-12 text-center text-surface-500">
                        <div class="flex flex-col items-center">
                            <div class="w-16 h-16 bg-surface-100 rounded-full flex items-center justify-center mb-4 text-surface-300">
                                <i class="pi pi-inbox text-3xl"></i>
                            </div>
                            <p class="font-medium text-lg text-surface-600">{{ 'ORGANIZATION.STATIONS.TABLE.EMPTY_TITLE' | translate }}</p>
                            <p class="text-sm mt-1">{{ 'ORGANIZATION.STATIONS.TABLE.EMPTY_DESC' | translate }}</p>
                             <p-button [label]="'ORGANIZATION.STATIONS.TABLE.CREATE_BUTTON' | translate" icon="pi pi-plus" (onClick)="openNew()" [text]="true" styleClass="mt-2 text-primary-600"></p-button>
                        </div>
                    </td>
                </tr>
            </ng-template>

        </p-table>
      </div>

      <app-station-form [(visible)]="dialogVisible" [station]="currentStation" (onSave)="saveStation($event)"></app-station-form>
      <p-confirmDialog [style]="{width: '450px'}"></p-confirmDialog>
      <p-toast></p-toast>
    </div>
  `
})
export class StationsListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['organization-stations'];
  stations: Station[] = [];
  dialogVisible = false;
  currentStation: any = {};

  constructor(
    private orgService: OrganizationService, 
    private messageService: MessageService, 
    private confirmationService: ConfirmationService, 
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadStations();
  }

  loadStations() {
    this.orgService.getStations().subscribe({
      next: (data) => {
        console.log('Stations data received:', data);
        // Map and ensure all required fields have default values
        this.stations = (Array.isArray(data) ? data : []).map((station: any) => ({
          id: station.id,
          name: station.name || '',
          type: station.type || 'generation_distribution',
          location: station.location || null,
          latitude: station.latitude || null,
          longitude: station.longitude || null,
          hasGenerators: station.hasGenerators ?? false,
          hasSolar: station.hasSolar ?? false,
          isActive: station.isActive ?? true,
        })) as Station[];
        console.log('Mapped stations:', this.stations);
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading stations:', error);
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('ORGANIZATION.STATIONS.ERROR.LOAD_TITLE') || 'Error',
          detail: this.translate.instant('ORGANIZATION.STATIONS.ERROR.LOAD_MSG') || 'Failed to load stations'
        });
      }
    });
  }

  getOperationalCount(): number {
    // Mock logic: assume all are operational for now
    return this.stations.length;
  }

  getAssetCount(): number {
      return this.stations.reduce((acc, curr) => {
          let count = 0;
          if (curr.hasGenerators) count++;
          if (curr.hasSolar) count++;
          return acc + count;
      }, 0);
  }

  openNew() {
    this.currentStation = { hasGenerators: false, hasSolar: false };
    this.dialogVisible = true;
  }

  editStation(station: Station) {
    this.currentStation = { ...station };
    this.dialogVisible = true;
  }

  deleteStation(station: Station) {
    this.confirmationService.confirm({
        message: this.translate.instant('ORGANIZATION.STATIONS.CONFIRM.MESSAGE', { name: station.name }),
        header: this.translate.instant('ORGANIZATION.STATIONS.CONFIRM.HEADER'),
        icon: 'pi pi-exclamation-triangle',
        accept: () => {
            this.orgService.deleteStation(station.id).subscribe(() => {
                this.messageService.add({severity:'success', summary: this.translate.instant('ORGANIZATION.STATIONS.CONFIRM.DELETED_TITLE'), detail: this.translate.instant('ORGANIZATION.STATIONS.CONFIRM.DELETED_MSG')});
                this.loadStations();
            });
        }
    });
  }

  saveStation(station: any) {
    if (station.id) {
        this.orgService.updateStation(station.id, station).subscribe(() => {
            this.messageService.add({severity:'success', summary: this.translate.instant('ORGANIZATION.STATIONS.CONFIRM.UPDATED_TITLE'), detail: this.translate.instant('ORGANIZATION.STATIONS.CONFIRM.UPDATED_MSG')});
            this.loadStations();
        });
    } else {
        this.orgService.createStation(station).subscribe(() => {
            this.messageService.add({severity:'success', summary: this.translate.instant('ORGANIZATION.STATIONS.CONFIRM.CREATED_TITLE'), detail: this.translate.instant('ORGANIZATION.STATIONS.CONFIRM.CREATED_MSG')});
            this.loadStations();
        });
    }
  }
}

