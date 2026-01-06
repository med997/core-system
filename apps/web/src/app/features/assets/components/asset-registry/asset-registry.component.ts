import { Component, OnInit, ChangeDetectorRef, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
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
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-asset-registry',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    ConfirmDialogModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    DatePickerModule,
    Select,
    FormsModule,
    ScreenInfoDialogComponent,
    BaseTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './asset-registry.component.html',
  styleUrls: ['./asset-registry.component.scss']
})
export class AssetRegistryComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['assets-registry'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  translate = inject(TranslateService); // Make public for template access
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

  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    // Load stations for dropdown
    await this.loadStations();
    
    // Read query parameters for station filter
    this.route.queryParams.subscribe(params => {
      this.selectedStationId = params['stationId'] || null;
      this.selectedStationName = params['stationName'] || null;
      this.initializeTableConfig();
    });
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-building',
        title: 'ASSETS.REGISTRY.TITLE',
        subtitle: 'ASSETS.REGISTRY.SUBTITLE',
        addButton: {
          label: 'ASSETS.REGISTRY.REGISTER_ASSET',
          handler: () => this.registerNewAsset(),
        },
        screenInfo: this.screenInfo,
      },
      hideHeader: true, // Header is rendered manually in template before KPI cards
      columns: [
        {
          field: 'assetCode',
          header: 'ASSETS.REGISTRY.ASSET_CODE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'name',
          header: 'BILLING.NAME',
          type: 'text',
          sortable: true,
        },
        {
          field: 'referenceType',
          header: 'ASSETS.REGISTRY.TYPE',
          type: 'custom',
          sortable: true,
          template: (row: any, field: string) => row.referenceType || row.category?.name || 'Other',
        },
        {
          field: 'purchaseDate',
          header: 'ASSETS.REGISTRY.PURCHASE_DATE',
          type: 'date',
          sortable: true,
        },
        {
          field: 'currentValue',
          header: 'ASSETS.REGISTRY.CURRENT_VALUE',
          type: 'custom',
          sortable: true,
          template: (row: any, field: string) => {
            const val = row.currentValue || row.purchaseCost || 0;
            return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(val) || 0);
          },
        },
      ],
      filters: [
        {
          field: 'referenceType',
          type: 'select',
          label: 'ASSETS.REGISTRY.TYPE',
          placeholder: 'COMMON.ALL',
          options: [], // Will be populated when assets are loaded
        },
        {
          field: 'status',
          type: 'select',
          label: 'BILLING.STATUS',
          placeholder: 'COMMON.ALL',
          options: [
            { label: 'Active', value: 'active' },
            { label: 'Inactive', value: 'inactive' },
            { label: 'Disposed', value: 'disposed' },
          ],
        },
      ],
      actions: [
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'COMMON.EDIT',
          handler: (row: any) => this.editAsset(row),
        },
        {
          type: 'custom',
          icon: 'pi pi-calculator',
          severity: 'info',
          tooltip: 'ASSETS.REGISTRY.DEPRECIATION',
          handler: (row: any) => this.calculateDepreciation(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'ASSETS.REGISTRY.DISPOSE',
          handler: (row: any) => this.disposeAsset(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {
            stationId: this.selectedStationId || params.stationId || undefined,
            status: params.status || undefined,
            page: params.page || 1,
            limit: params.limit || 20,
          };
          const result: any = await this.trpc.client.assets.assets.findAll.query(queryParams);
          // Update assets for stats calculations
          this.assets = Array.isArray(result) ? result : (result?.items || result || []);
          this.groupAssetsByType();
          this.calculateStats();
          this.cdr.detectChanges(); // Trigger change detection for stats
          
          // Filter by referenceType if provided
          let filteredAssets = this.assets;
          if (params.referenceType) {
            filteredAssets = this.assets.filter(asset => {
              const type = asset.referenceType || asset.category?.name || 'Other';
              return type === params.referenceType;
            });
          }
          
          // API returns array directly
          return {
            items: filteredAssets,
            total: filteredAssets.length,
          };
        } catch (error) {
          console.error('Error loading assets:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('ASSETS.REGISTRY.FAILED_TO_LOAD'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'ASSETS.REGISTRY.NO_ASSETS',
    };
    this.cdr.detectChanges();
  }

  async loadStations() {
    try {
      const result = await this.trpc.client.organizations.getStations.query();
      this.stations = result || [];
    } catch (error) {
      console.error('Error loading stations:', error);
    }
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
    
    // Update table config with new type options
    if (this.tableConfig) {
      const typeOptions = this.assetTypes.map(type => ({
        label: type,
        value: type,
      }));
      const typeFilter = this.tableConfig.filters.find(f => f.field === 'referenceType');
      if (typeFilter) {
        typeFilter.options = typeOptions.length > 0 ? typeOptions : [{ label: 'Other', value: 'Other' }];
      }
    }
  }

  clearStationFilter() {
    this.selectedStationId = null;
    this.selectedStationName = null;
    this.router.navigate(['/assets/accounting'], { queryParams: {} });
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
      this.baseTable?.reload();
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
      this.baseTable?.reload();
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
          this.baseTable?.reload();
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
