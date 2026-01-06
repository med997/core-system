import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { DatePickerModule } from 'primeng/datepicker';
import { MessageService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-depreciation',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    DatePickerModule,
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
              <i class="pi pi-chart-line text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'ASSETS.DEPRECIATION.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'ASSETS.DEPRECIATION.SUBTITLE' | translate }}</p>
        </div>
        <div class="flex gap-2">
          <p-button 
            [label]="'ASSETS.DEPRECIATION.RUN_MONTHLY' | translate" 
            icon="pi pi-calculator" 
            (onClick)="runMonthlyDepreciation()" 
            styleClass="p-button-success">
          </p-button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="glass-panel rounded-xl p-6 border border-surface-200/50">
          <div class="text-sm text-surface-500 mb-2">{{ 'ASSETS.DEPRECIATION.TOTAL_DEPRECIATION' | translate }}</div>
          <div class="text-2xl font-bold text-surface-900">{{ totalDepreciation | number:'1.2-2' }}</div>
        </div>
        <div class="glass-panel rounded-xl p-6 border border-surface-200/50">
          <div class="text-sm text-surface-500 mb-2">{{ 'ASSETS.DEPRECIATION.PROCESSED_ASSETS' | translate }}</div>
          <div class="text-2xl font-bold text-surface-900">{{ processedAssets }}</div>
        </div>
        <div class="glass-panel rounded-xl p-6 border border-surface-200/50">
          <div class="text-sm text-surface-500 mb-2">{{ 'ASSETS.DEPRECIATION.PERIOD' | translate }}</div>
          <div class="text-2xl font-bold text-surface-900">{{ currentPeriod }}</div>
        </div>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <div class="mb-4">
          <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'ASSETS.DEPRECIATION.PERIOD' | translate }}</label>
          <p-datepicker 
            [(ngModel)]="selectedPeriod" 
            view="month" 
            dateFormat="mm/yy" 
            (onSelect)="calculateDepreciation()">
          </p-datepicker>
        </div>

        <p-table 
          [value]="depreciationData" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'ASSETS.REGISTRY.ASSET_CODE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'ASSETS.DEPRECIATION.MONTHLY_DEPRECIATION' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'ASSETS.DEPRECIATION.ACCUMULATED_DEPRECIATION' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'ASSETS.DEPRECIATION.BOOK_VALUE' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-item>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0">
              <td class="p-4 font-mono text-sm">{{ item.assetCode }}</td>
              <td class="p-4">{{ item.monthlyDepreciation | number:'1.2-2' }}</td>
              <td class="p-4">{{ item.accumulatedDepreciation | number:'1.2-2' }}</td>
              <td class="p-4 font-bold">{{ item.bookValue | number:'1.2-2' }}</td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <p-toast></p-toast>
    </div>
  `
})
export class DepreciationComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['assets-depreciation'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  depreciationData: any[] = [];
  loading = false;
  selectedPeriod: Date = new Date();
  currentPeriod = '';
  totalDepreciation = 0;
  processedAssets = 0;

  async ngOnInit() {
    const now = new Date();
    this.selectedPeriod = new Date(now.getFullYear(), now.getMonth(), 1);
    this.currentPeriod = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    await this.calculateDepreciation();
  }

  async calculateDepreciation() {
    // This would calculate for all assets - in a real scenario, you'd select an asset
    // For now, we'll just show the run monthly result
    this.loading = true;
    try {
      const period = `${this.selectedPeriod.getFullYear()}-${String(this.selectedPeriod.getMonth() + 1).padStart(2, '0')}`;
      this.currentPeriod = period;
      // Note: This would need to be implemented per asset or for all assets
      this.depreciationData = [];
    } catch (error) {
      console.error('Error calculating depreciation:', error);
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async runMonthlyDepreciation() {
    try {
      this.loading = true;
      const period = `${this.selectedPeriod.getFullYear()}-${String(this.selectedPeriod.getMonth() + 1).padStart(2, '0')}`;
      const result = await this.trpc.client.assets.depreciation.runMonthly.mutate({ period });
      
      this.totalDepreciation = result.totalDepreciation || 0;
      this.processedAssets = result.processedAssets || 0;
      this.depreciationData = result.results || [];
      this.currentPeriod = period;

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: `Depreciation calculated for ${result.processedAssets} assets`,
      });
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message || 'Failed to run monthly depreciation',
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }
}

