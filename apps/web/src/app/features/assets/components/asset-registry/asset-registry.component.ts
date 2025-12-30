import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-asset-registry',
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
    InputNumberModule,
    DatePickerModule,
    Select,
    FormsModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './asset-registry.component.html',
  styleUrls: ['./asset-registry.component.scss']
})
export class AssetRegistryComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['assets-registry'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  assets: any[] = [];
  groupedAssets: { [key: string]: any[] } = {};
  assetTypes: string[] = [];
  stations: any[] = [];
  loading = false;
  dialogVisible = false;
  currentAsset: any = {};
  selectedStationId: string | null = null;
  selectedStationName: string | null = null;
  stats = {
    totalValue: 0,
    depreciation: 0,
    newAssets: 0
  };

  async ngOnInit() {
    // Load stations for dropdown
    await this.loadStations();
    
    // Read query parameters for station filter
    this.route.queryParams.subscribe(params => {
      this.selectedStationId = params['stationId'] || null;
      this.selectedStationName = params['stationName'] || null;
      this.loadAssets();
    });
  }

  async loadStations() {
    try {
      const result = await this.trpc.client.organizations.getStations.query();
      this.stations = result || [];
    } catch (error) {
      console.error('Error loading stations:', error);
    }
  }

  async loadAssets() {
    try {
      this.loading = true;
      // Filter by stationId if provided
      const queryParams: any = {};
      if (this.selectedStationId) {
        queryParams.stationId = this.selectedStationId;
      }
      const result = await this.trpc.client.assets.assets.findAll.query(queryParams);
      this.assets = result || [];
      this.groupAssetsByType();
      this.calculateStats();
    } catch (error) {
      console.error('Error loading assets:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('ASSETS.REGISTRY.FAILED_TO_LOAD'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  clearStationFilter() {
    this.selectedStationId = null;
    this.selectedStationName = null;
    this.router.navigate(['/assets/accounting'], { queryParams: {} });
  }

  groupAssetsByType() {
    this.groupedAssets = {};
    this.assetTypes = [];

    this.assets.forEach(asset => {
      const type = asset.referenceType || asset.category?.name || 'Other';
      if (!this.groupedAssets[type]) {
        this.groupedAssets[type] = [];
        this.assetTypes.push(type);
      }
      this.groupedAssets[type].push(asset);
    });

    // Sort types alphabetically
    this.assetTypes.sort();
  }

  calculateStats() {
    this.stats.totalValue = this.assets.reduce((sum, asset) => {
      return sum + (Number(asset.purchaseCost) || 0) + (Number(asset.installationCost) || 0);
    }, 0);
    this.stats.depreciation = this.assets.reduce((sum, asset) => {
      return sum + (Number(asset.accumulatedDepreciation) || 0);
    }, 0);
    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();
    this.stats.newAssets = this.assets.filter(asset => {
      if (asset.purchaseDate) {
        const date = new Date(asset.purchaseDate);
        return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
      }
      return false;
    }).length;
  }

  registerNewAsset() {
    this.currentAsset = {
      status: 'active',
      condition: 'good',
      purchaseDate: null,
      stationId: this.selectedStationId || undefined, // Pre-fill stationId if filtering by station
    };
    this.dialogVisible = true;
  }

  editAsset(asset: any) {
    this.currentAsset = { 
      ...asset,
      // Convert purchaseDate string to Date object if it exists
      purchaseDate: asset.purchaseDate ? new Date(asset.purchaseDate) : null,
    };
    this.dialogVisible = true;
  }

  async saveAsset() {
    try {
      // Prepare data for API - convert Date to ISO string if it exists
      const assetData: any = { ...this.currentAsset };
      if (assetData.purchaseDate instanceof Date) {
        assetData.purchaseDate = assetData.purchaseDate.toISOString().split('T')[0]; // Format as YYYY-MM-DD
      } else if (assetData.purchaseDate === null || assetData.purchaseDate === undefined) {
        // Remove purchaseDate if it's null/undefined to avoid sending it
        delete assetData.purchaseDate;
      }

      if (this.currentAsset.id) {
        await this.trpc.client.assets.assets.update.mutate(assetData);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('ASSETS.REGISTRY.ASSET_UPDATED'),
        });
      } else {
        await this.trpc.client.assets.assets.create.mutate(assetData);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('ASSETS.REGISTRY.ASSET_CREATED'),
        });
      }
      this.dialogVisible = false;
      await this.loadAssets();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message || this.translate.instant('ASSETS.REGISTRY.FAILED_TO_SAVE'),
      });
    }
  }

  async runDepreciation() {
    try {
      this.loading = true;
      const result = await this.trpc.client.assets.depreciation.runMonthly.mutate({});
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('ASSETS.REGISTRY.DEPRECIATION_CALCULATED') + `: ${result.processedAssets} assets`,
      });
      await this.loadAssets();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message || this.translate.instant('ASSETS.REGISTRY.FAILED_TO_RUN_DEPRECIATION'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async calculateDepreciation(asset: any) {
    try {
      const result = await this.trpc.client.assets.depreciation.calculate.query({ assetId: asset.id });
      this.messageService.add({
        severity: 'info',
        summary: this.translate.instant('ASSETS.REGISTRY.DEPRECIATION_CALCULATED'),
        detail: `Monthly: ${result.monthlyDepreciation}, Accumulated: ${result.accumulatedDepreciation}, Book Value: ${result.bookValue}`,
      });
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message || this.translate.instant('ASSETS.REGISTRY.FAILED_TO_CALCULATE_DEPRECIATION'),
      });
    }
  }

  disposeAsset(asset: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('ASSETS.REGISTRY.CONFIRM_DISPOSE', { name: asset.assetCode || asset.name }),
      header: this.translate.instant('ASSETS.REGISTRY.CONFIRM_DISPOSE_HEADER'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.assets.assets.update.mutate({
            id: asset.id,
            status: 'disposed',
          });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('ASSETS.REGISTRY.ASSET_DISPOSED'),
          });
          await this.loadAssets();
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: error.message || this.translate.instant('ASSETS.REGISTRY.FAILED_TO_DISPOSE'),
          });
        }
      }
    });
  }
}
