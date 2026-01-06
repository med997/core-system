
import { Component, OnInit, ChangeDetectorRef, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrganizationService, Station } from '../../../core/organization/organization.service';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { StationFormComponent } from './station-form.component';
import { KpiCardComponent } from '../../../shared/ui/kpi-card/kpi-card.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { SCREEN_INFO_DATA } from '../../../shared/data/screen-info.data';
import { ScreenInfoDialogComponent } from '../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { BaseTableComponent, BaseTableConfig } from '../../../shared/components/base-table';

@Component({
  selector: 'app-stations-list',
  standalone: true,
  imports: [CommonModule, ButtonModule, ToastModule, ConfirmDialogModule, StationFormComponent, KpiCardComponent, TranslateModule, ScreenInfoDialogComponent, BaseTableComponent],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="space-y-8 animate-fade-in p-6">
      <!-- Header -->
      <div class="flex items-center justify-between flex-wrap gap-4" [dir]="translate.currentLang === 'ar' ? 'rtl' : 'ltr'">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
              <i class="pi pi-building text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight" [dir]="translate.currentLang === 'ar' ? 'rtl' : 'ltr'">
              {{ 'ORGANIZATION.STATIONS.TITLE' | translate }}
            </h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14 rtl:ms-0 rtl:me-14" [dir]="translate.currentLang === 'ar' ? 'rtl' : 'ltr'">
            {{ 'ORGANIZATION.STATIONS.SUBTITLE' | translate }}
          </p>
        </div>
        <p-button
          [label]="'ORGANIZATION.STATIONS.NEW_STATION' | translate"
          icon="pi pi-plus"
          (onClick)="openNew()"
          styleClass="p-button-primary"
        ></p-button>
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
      <app-base-table #baseTable [config]="tableConfig"></app-base-table>

      <app-station-form [(visible)]="dialogVisible" [station]="currentStation" (onSave)="saveStation($event)"></app-station-form>
      <p-confirmDialog [style]="{width: '450px'}"></p-confirmDialog>
      <p-toast></p-toast>
    </div>
  `
})
export class StationsListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['organization-stations'];
  stations: Station[] = [];
  dialogVisible = false;
  currentStation: any = {};

  tableConfig!: BaseTableConfig;

  private orgService = inject(OrganizationService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  translate = inject(TranslateService); // Make public for template access
  private cdr = inject(ChangeDetectorRef);

  ngOnInit() {
    this.initializeTableConfig();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-building',
        title: 'ORGANIZATION.STATIONS.TITLE',
        subtitle: 'ORGANIZATION.STATIONS.SUBTITLE',
        addButton: {
          label: 'ORGANIZATION.STATIONS.NEW_STATION',
          handler: () => this.openNew(),
        },
        screenInfo: this.screenInfo,
      },
      hideHeader: true, // Header is rendered manually in template before KPI cards
      columns: [
        {
          field: 'name',
          header: 'ORGANIZATION.STATIONS.TABLE.NAME_ID',
          type: 'custom',
          sortable: true,
          template: (row: any) => {
            const shortId = row.id?.split('-')[0] || '';
            return `<div class="font-bold text-surface-900">${row.name || ''}</div>
                     <div class="text-xs text-surface-400 font-mono mt-0.5">${shortId}...</div>`;
          },
        },
        {
          field: 'branch',
          header: 'ORGANIZATION.STATIONS.TABLE.BRANCH',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.branch?.name || '-',
        },
        {
          field: 'type',
          header: 'ORGANIZATION.STATIONS.TABLE.TYPE',
          type: 'text',
          sortable: false,
        },
        {
          field: 'location',
          header: 'ORGANIZATION.STATIONS.TABLE.LOCATION',
          type: 'text',
          sortable: false,
        },
        {
          field: 'assets',
          header: 'ORGANIZATION.STATIONS.TABLE.ASSETS',
          type: 'custom',
          sortable: false,
          template: (row: any) => {
            const assets = [];
            if (row.hasGenerators) assets.push('generator');
            if (row.hasSolar) assets.push('solar');
            return assets.length > 0 ? assets.join(', ') : this.translate.instant('ORGANIZATION.STATIONS.TABLE.NO_ASSETS');
          },
        },
      ],
      filters: [
        {
          field: 'search',
          type: 'text',
          label: 'ORGANIZATION.STATIONS.SEARCH',
          placeholder: 'ORGANIZATION.STATIONS.SEARCH_PLACEHOLDER',
        },
      ],
      actions: [
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'ORGANIZATION.STATIONS.EDIT',
          handler: (row: any) => this.editStation(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'ORGANIZATION.STATIONS.DELETE',
          handler: (row: any) => this.deleteStation(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const data = await this.orgService.getStations().toPromise();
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
            branch: station.branch || null,
          })) as Station[];
          this.cdr.detectChanges();
          return {
            items: this.stations,
            total: this.stations.length,
          };
        } catch (error: any) {
          console.error('Error loading stations:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ORGANIZATION.STATIONS.ERROR.LOAD_TITLE') || 'Error',
            detail: this.translate.instant('ORGANIZATION.STATIONS.ERROR.LOAD_MSG') || 'Failed to load stations'
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'ORGANIZATION.STATIONS.TABLE.EMPTY_TITLE',
    };
    this.cdr.detectChanges();
  }

  getOperationalCount(): number {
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
                this.baseTable?.reload();
            });
        }
    });
  }

  saveStation(station: any) {
    if (station.id) {
        this.orgService.updateStation(station.id, station).subscribe(() => {
            this.messageService.add({severity:'success', summary: this.translate.instant('ORGANIZATION.STATIONS.CONFIRM.UPDATED_TITLE'), detail: this.translate.instant('ORGANIZATION.STATIONS.CONFIRM.UPDATED_MSG')});
            this.baseTable?.reload();
        });
    } else {
        this.orgService.createStation(station).subscribe(() => {
            this.messageService.add({severity:'success', summary: this.translate.instant('ORGANIZATION.STATIONS.CONFIRM.CREATED_TITLE'), detail: this.translate.instant('ORGANIZATION.STATIONS.CONFIRM.CREATED_MSG')});
            this.baseTable?.reload();
        });
    }
  }
}

