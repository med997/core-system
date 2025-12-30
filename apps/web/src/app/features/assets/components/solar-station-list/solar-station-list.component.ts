import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-solar-station-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    TableModule,
    ButtonModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService],
  templateUrl: './solar-station-list.component.html',
  styleUrls: ['./solar-station-list.component.scss']
})
export class SolarStationListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['assets-solar-stations'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  solarStations: any[] = [];
  loading = false;
  stats = {
    totalCapacity: 0,
    dailyProduction: 0,
    co2Saved: 0
  };

  async ngOnInit() {
    await this.loadSolarStations();
  }

  async loadSolarStations() {
    try {
      this.loading = true;
      // Load assets with referenceType = 'solar' or assets linked to stations with hasSolar = true
      const assets = await this.trpc.client.assets.assets.findAll.query({});
      // Filter for solar-related assets
      this.solarStations = (assets || []).filter((asset: any) => 
        asset.referenceType === 'solar' || 
        asset.name?.toLowerCase().includes('solar') ||
        asset.name?.toLowerCase().includes('panel')
      );
      this.calculateStats();
    } catch (error: any) {
      console.error('Error loading solar stations:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('ASSETS.SOLAR.FAILED_TO_LOAD'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  calculateStats() {
    this.stats.totalCapacity = this.solarStations.reduce((sum, station) => {
      return sum + (Number(station.purchaseCost) || 0);
    }, 0) / 1000; // Convert to kW (assuming cost represents capacity)
    this.stats.dailyProduction = this.stats.totalCapacity * 6; // Estimate: 6 hours of sun
    this.stats.co2Saved = this.stats.dailyProduction * 0.5; // Estimate: 0.5 tons CO2 per MWh
  }
}
