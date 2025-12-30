import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-station-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    TranslateModule,
    ToastModule,
    TableModule,
    ButtonModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService],
  templateUrl: './station-list.component.html',
  styleUrls: ['./station-list.component.scss']
})
export class StationListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['assets-stations'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);

  stations: any[] = [];
  solarStations: any[] = [];
  loading = false;
  activeTab: 'all' | 'solar' = 'all';
  stats = {
    total: 0,
    totalCapacity: 0,
    active: 0,
    solarCapacity: 0,
    dailyProduction: 0,
    co2Saved: 0
  };

  async ngOnInit() {
    await this.loadStations();
  }

  async loadStations() {
    try {
      this.loading = true;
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
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('ORGANIZATION.STATIONS.MESSAGES.FAILED_TO_LOAD'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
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
  }

  getDisplayStations() {
    return this.activeTab === 'solar' ? this.solarStations : this.stations;
  }
}
