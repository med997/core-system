import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-station-dashboard',
  standalone: true,
  imports: [CommonModule, CardModule, TableModule, ButtonModule, ToastModule, TranslateModule],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <div>
          <h2 class="text-2xl font-bold">{{ station?.name || 'Station Dashboard' }}</h2>
          <p class="text-gray-600">{{ station?.type }} - {{ station?.location }}</p>
        </div>
        <p-button
          [label]="'ORGANIZATION.STATION_DASHBOARD.VIEW_MAP' | translate"
          icon="pi pi-map"
          (click)="viewOnMap()"
          [text]="true"
        ></p-button>
      </div>

      <!-- Statistics Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <p-card>
          <div class="text-center">
            <div class="text-3xl font-bold text-blue-600">{{ statistics?.assets?.totalAssets || 0 }}</div>
            <div class="text-sm text-gray-600 mt-2">{{ 'ORGANIZATION.STATION_DASHBOARD.TOTAL_ASSETS' | translate }}</div>
          </div>
        </p-card>

        <p-card>
          <div class="text-center">
            <div class="text-3xl font-bold text-green-600">{{ statistics?.maintenance?.activeWorkOrders || 0 }}</div>
            <div class="text-sm text-gray-600 mt-2">{{ 'ORGANIZATION.STATION_DASHBOARD.ACTIVE_WORK_ORDERS' | translate }}</div>
          </div>
        </p-card>

        <p-card>
          <div class="text-center">
            <div class="text-3xl font-bold text-purple-600">{{ statistics?.financial?.postedJournalEntries || 0 }}</div>
            <div class="text-sm text-gray-600 mt-2">{{ 'ORGANIZATION.STATION_DASHBOARD.POSTED_ENTRIES' | translate }}</div>
          </div>
        </p-card>

        <p-card>
          <div class="text-center">
            <div class="text-3xl font-bold text-orange-600">{{ statistics?.activity?.recentWorkOrders || 0 }}</div>
            <div class="text-sm text-gray-600 mt-2">{{ 'ORGANIZATION.STATION_DASHBOARD.RECENT_ACTIVITY' | translate }}</div>
          </div>
        </p-card>
      </div>

      <!-- Details Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Assets Overview -->
        <p-card [header]="'ORGANIZATION.STATION_DASHBOARD.ASSETS_OVERVIEW' | translate">
          <div class="space-y-4">
            <div class="flex justify-between">
              <span>{{ 'ORGANIZATION.STATION_DASHBOARD.GENERATORS' | translate }}</span>
              <span class="font-bold">{{ statistics?.assets?.totalGenerators || 0 }}</span>
            </div>
            <div class="flex justify-between">
              <span>{{ 'ORGANIZATION.STATION_DASHBOARD.TRANSFORMERS' | translate }}</span>
              <span class="font-bold">{{ statistics?.assets?.totalTransformers || 0 }}</span>
            </div>
            <div class="flex justify-between">
              <span>{{ 'ORGANIZATION.STATION_DASHBOARD.CONTROL_PANELS' | translate }}</span>
              <span class="font-bold">{{ statistics?.assets?.totalControlPanels || 0 }}</span>
            </div>
          </div>
        </p-card>

        <!-- Maintenance Overview -->
        <p-card [header]="'ORGANIZATION.STATION_DASHBOARD.MAINTENANCE_OVERVIEW' | translate">
          <div class="space-y-4">
            <div class="flex justify-between">
              <span>{{ 'ORGANIZATION.STATION_DASHBOARD.TOTAL_WORK_ORDERS' | translate }}</span>
              <span class="font-bold">{{ statistics?.maintenance?.totalWorkOrders || 0 }}</span>
            </div>
            <div class="flex justify-between">
              <span>{{ 'ORGANIZATION.STATION_DASHBOARD.ACTIVE_WORK_ORDERS' | translate }}</span>
              <span class="font-bold text-green-600">{{ statistics?.maintenance?.activeWorkOrders || 0 }}</span>
            </div>
            <div *ngIf="statistics?.maintenance?.workOrdersByStatus?.length" class="mt-4">
              <div
                *ngFor="let status of statistics.maintenance.workOrdersByStatus"
                class="flex justify-between text-sm"
              >
                <span>{{ status.status }}</span>
                <span>{{ status.count }}</span>
              </div>
            </div>
          </div>
        </p-card>

        <!-- Financial Overview -->
        <p-card [header]="'ORGANIZATION.STATION_DASHBOARD.FINANCIAL_OVERVIEW' | translate">
          <div class="space-y-4">
            <div class="flex justify-between">
              <span>{{ 'ORGANIZATION.STATION_DASHBOARD.TOTAL_ENTRIES' | translate }}</span>
              <span class="font-bold">{{ statistics?.financial?.totalJournalEntries || 0 }}</span>
            </div>
            <div class="flex justify-between">
              <span>{{ 'ORGANIZATION.STATION_DASHBOARD.POSTED_ENTRIES' | translate }}</span>
              <span class="font-bold text-green-600">{{ statistics?.financial?.postedJournalEntries || 0 }}</span>
            </div>
            <div class="flex justify-between">
              <span>{{ 'ORGANIZATION.STATION_DASHBOARD.DRAFT_ENTRIES' | translate }}</span>
              <span class="font-bold text-yellow-600">{{ statistics?.financial?.draftJournalEntries || 0 }}</span>
            </div>
            <div class="pt-4 border-t">
              <div class="flex justify-between">
                <span class="font-semibold">{{ 'ORGANIZATION.STATION_DASHBOARD.TOTAL_DEBIT' | translate }}</span>
                <span class="font-bold font-mono">{{ statistics?.financial?.totalDebit | number: '1.2-2' }}</span>
              </div>
              <div class="flex justify-between">
                <span class="font-semibold">{{ 'ORGANIZATION.STATION_DASHBOARD.TOTAL_CREDIT' | translate }}</span>
                <span class="font-bold font-mono">{{ statistics?.financial?.totalCredit | number: '1.2-2' }}</span>
              </div>
            </div>
          </div>
        </p-card>

        <!-- Activity Overview -->
        <p-card [header]="'ORGANIZATION.STATION_DASHBOARD.ACTIVITY_OVERVIEW' | translate">
          <div class="space-y-4">
            <div class="flex justify-between">
              <span>{{ 'ORGANIZATION.STATION_DASHBOARD.RECENT_JOURNAL_ENTRIES' | translate }}</span>
              <span class="font-bold">{{ statistics?.activity?.recentJournalEntries || 0 }}</span>
            </div>
            <div class="flex justify-between">
              <span>{{ 'ORGANIZATION.STATION_DASHBOARD.RECENT_WORK_ORDERS' | translate }}</span>
              <span class="font-bold">{{ statistics?.activity?.recentWorkOrders || 0 }}</span>
            </div>
          </div>
        </p-card>
      </div>
    </div>
  `,
})
export class StationDashboardComponent implements OnInit {
  private trpc = inject(TrpcService);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);

  stationId: string = '';
  station: any = null;
  statistics: any = null;
  loading = false;

  async ngOnInit() {
    this.stationId = this.route.snapshot.params['id'] || this.route.snapshot.queryParams['id'];
    if (this.stationId) {
      await this.loadStation();
      await this.loadStatistics();
    }
  }

  async loadStation() {
    this.loading = true;
    try {
      this.station = await this.trpc.client.organizations.getStation.query({ id: this.stationId });
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loading = false;
    }
  }

  async loadStatistics() {
    try {
      this.statistics = await this.trpc.client.organizations.getStationStatistics.query({
        stationId: this.stationId,
      });
    } catch (error: any) {
      console.error('Failed to load statistics:', error);
    }
  }

  viewOnMap() {
    window.location.href = `/organization/stations-map?station=${this.stationId}`;
  }
}

