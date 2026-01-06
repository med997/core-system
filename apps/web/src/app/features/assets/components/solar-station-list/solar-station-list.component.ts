import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-solar-station-list',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    TranslateModule,
    ToastModule,
    ScreenInfoDialogComponent,
    BaseTableComponent,
  ],
  providers: [MessageService],
  templateUrl: './solar-station-list.component.html',
  styleUrls: ['./solar-station-list.component.scss']
})
export class SolarStationListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['assets-solar-stations'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  solarStations: any[] = [];
  stats = {
    totalCapacity: 0,
    dailyProduction: 0,
    co2Saved: 0
  };

  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    this.initializeTableConfig();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-sun',
        title: 'ASSETS.SOLAR.TITLE',
        subtitle: 'ASSETS.SOLAR.SUBTITLE',
        addButton: {
          label: 'ASSETS.SOLAR.ADD_BUTTON',
          handler: () => {},
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'name',
          header: 'BILLING.NAME',
          type: 'custom',
          sortable: true,
          template: (row: any, field: string) => {
            return `<div class="text-sm font-medium text-surface-900">${row.name || '-'}</div>
                     <div class="text-xs text-surface-500">${row.assetCode || row.id || '-'}</div>`;
          },
        },
        {
          field: 'capacity',
          header: 'ASSETS.SOLAR.TOTAL_CAPACITY',
          type: 'custom',
          sortable: false,
          template: (row: any, field: string) => {
            const capacity = (row.purchaseCost || 0) / 1000;
            return `${capacity.toFixed(0)} kW`;
          },
        },
        {
          field: 'currentValue',
          header: 'ASSETS.REGISTRY.CURRENT_VALUE',
          type: 'number',
          sortable: false,
        },
        {
          field: 'status',
          header: 'BILLING.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => value === 'active' ? 'success' : 'secondary',
        },
      ],
      filters: [
        {
          field: 'search',
          type: 'text',
          label: 'ASSETS.SOLAR.SEARCH',
          placeholder: 'ASSETS.SOLAR.SEARCH_PLACEHOLDER',
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'COMMON.VIEW',
          handler: (row: any) => {},
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const assets: any = await this.trpc.client.assets.assets.findAll.query({
            businessId: undefined,
            stationId: params.stationId || undefined,
            status: params.status || undefined,
          });
          // Filter for solar-related assets
          this.solarStations = (Array.isArray(assets) ? assets : (assets?.items || assets || [])).filter((asset: any) => 
            asset.referenceType === 'solar' || 
            asset.name?.toLowerCase().includes('solar') ||
            asset.name?.toLowerCase().includes('panel')
          );
          this.calculateStats();
          this.cdr.detectChanges(); // Trigger change detection for stats
          return {
            items: this.solarStations,
            total: this.solarStations.length,
          };
        } catch (error: any) {
          console.error('Error loading solar stations:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('ASSETS.SOLAR.FAILED_TO_LOAD'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'ASSETS.SOLAR.NO_DATA',
    };
    this.cdr.detectChanges();
  }

  calculateStats() {
    this.stats.totalCapacity = this.solarStations.reduce((sum, station) => {
      return sum + (Number(station.purchaseCost) || 0);
    }, 0) / 1000; // Convert to kW (assuming cost represents capacity)
    this.stats.dailyProduction = this.stats.totalCapacity * 6; // Estimate: 6 hours of sun
    this.stats.co2Saved = this.stats.dailyProduction * 0.5; // Estimate: 0.5 tons CO2 per MWh
  }
}
