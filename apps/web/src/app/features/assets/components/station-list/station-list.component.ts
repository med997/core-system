import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-station-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    TranslateModule,
    ToastModule,
    ScreenInfoDialogComponent,
    BaseTableComponent,
  ],
  providers: [MessageService],
  templateUrl: './station-list.component.html',
  styleUrls: ['./station-list.component.scss']
})
export class StationListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['assets-stations'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);

  stations: any[] = [];
  solarStations: any[] = [];
  activeTab: 'all' | 'solar' = 'all';
  stats = {
    total: 0,
    totalCapacity: 0,
    active: 0,
    solarCapacity: 0,
    dailyProduction: 0,
    co2Saved: 0
  };

  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    await this.loadSolarStations();
    this.initializeTableConfig();
  }

  async loadSolarStations() {
    try {
      const result = await this.trpc.client.organizations.getStations.query();
      this.stations = result || [];
      
      // Load solar assets and filter stations with solar
      try {
        const assets = await this.trpc.client.assets.assets.findAll.query({});
        const solarAssets = (assets || []).filter((asset: any) => 
          asset.referenceType === 'solar' || 
          asset.name?.toLowerCase().includes('solar') ||
          asset.name?.toLowerCase().includes('panel')
        );
        
        // Get stations that have solar assets or hasSolar flag
        this.solarStations = this.stations.filter((station: any) => 
          station.hasSolar || 
          solarAssets.some((asset: any) => asset.stationId === station.id)
        );
      } catch (error) {
        console.error('Error loading solar assets:', error);
      }
      
      this.calculateStats();
    } catch (error: any) {
      console.error('Error loading stations:', error);
    }
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-building',
        title: 'ASSETS.MANAGEMENT_TITLE',
        subtitle: 'ASSETS.MANAGEMENT_DESC',
        screenInfo: this.screenInfo,
      },
      hideHeader: true, // Header is rendered manually in template before KPI cards
      columns: [
        {
          field: 'name',
          header: 'BILLING.NAME',
          type: 'custom',
          sortable: true,
          template: (row: any, field: string) => {
            return `${row.name}<br><small class="text-surface-500">ID: ${row.id}</small>`;
          },
        },
        {
          field: 'type',
          header: 'BILLING.TYPE',
          type: 'custom',
          sortable: false,
          template: (row: any, field: string) => {
            const typeClass = row.type === 'generation_distribution' ? 'bg-blue-100 text-blue-800' :
                             row.type === 'solar' || row.hasSolar ? 'bg-yellow-100 text-yellow-800' :
                             row.type === 'distribution_only' ? 'bg-gray-100 text-gray-800' :
                             'bg-green-100 text-green-800';
            const typeText = row.type || '-';
            const solarBadge = row.hasSolar ? '<span class="ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800"><i class="pi pi-sun mr-1"></i> Solar</span>' : '';
            return `<span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${typeClass}">${typeText}</span>${solarBadge}`;
          },
        },
        {
          field: 'location',
          header: 'ORGANIZATION.STATIONS.TABLE.LOCATION',
          type: 'text',
          sortable: false,
        },
        {
          field: 'isActive',
          header: 'BILLING.STATUS',
          type: 'boolean',
          sortable: true,
          tagValueKey: (value: any) => value ? 'COMMON.ACTIVE' : 'COMMON.INACTIVE',
        },
      ],
      filters: [],
      actions: [
        {
          type: 'custom',
          icon: 'pi pi-plus',
          severity: 'success',
          tooltip: 'ASSETS.STATIONS.INSERT_ASSET',
          handler: (row: any) => this.insertNewAsset(row),
        },
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'ASSETS.STATIONS.VIEW_ASSETS',
          handler: (row: any) => this.viewAssets(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const result = await this.trpc.client.organizations.getStations.query();
          const allStations = result || [];
          
          // Filter by active tab
          const displayStations = this.activeTab === 'solar' ? 
            allStations.filter((station: any) => 
              station.hasSolar || 
              this.solarStations.some((s: any) => s.id === station.id)
            ) : 
            allStations;
          
          // Update stats
          this.stations = allStations;
          this.calculateStats();
          
          return {
            items: displayStations,
            total: displayStations.length,
          };
        } catch (error: any) {
          console.error('Error loading stations:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('ORGANIZATION.STATIONS.MESSAGES.FAILED_TO_LOAD'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: this.activeTab === 'solar' ? 'ASSETS.STATIONS.NO_SOLAR_STATIONS' : 'ASSETS.STATIONS.NO_STATIONS',
    };
    this.cdr.detectChanges();
  }

  calculateStats() {
    this.stats.total = this.stations.length;
    this.stats.active = this.stations.filter(s => s.isActive).length;
    
    // Calculate solar stats
    this.stats.solarCapacity = this.solarStations.reduce((sum, station) => {
      return sum + (Number(station.totalCapacity) || 0);
    }, 0) / 1000; // Convert to kW
    this.stats.dailyProduction = this.stats.solarCapacity * 6; // Estimate: 6 hours of sun
    this.stats.co2Saved = this.stats.dailyProduction * 0.5; // Estimate: 0.5 tons CO2 per MWh
    
    // Calculate total capacity from assets if available
    this.stats.totalCapacity = 0; // Will be calculated from assets if needed
  }

  insertNewAsset(station: any) {
    // Navigate to asset registry with station filter
    this.router.navigate(['/assets/accounting'], { 
      queryParams: { stationId: station.id, stationName: station.name } 
    });
  }

  viewAssets(station: any) {
    // Navigate to station detail page to view assets
    this.router.navigate(['/assets', station.id]);
  }

  setTab(tab: 'all' | 'solar') {
    this.activeTab = tab;
    // Update empty message
    if (this.tableConfig) {
      this.tableConfig.emptyMessage = tab === 'solar' ? 'ASSETS.STATIONS.NO_SOLAR_STATIONS' : 'ASSETS.STATIONS.NO_STATIONS';
    }
    this.baseTable?.reload();
  }
}
