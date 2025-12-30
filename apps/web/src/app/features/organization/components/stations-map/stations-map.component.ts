import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-stations-map',
  standalone: true,
  imports: [CommonModule, CardModule, ButtonModule, ToastModule, TranslateModule],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">{{ 'ORGANIZATION.STATIONS_MAP.TITLE' | translate }}</h2>
        <div class="flex gap-2">
          <p-button
            [label]="'ORGANIZATION.STATIONS_MAP.REFRESH' | translate"
            icon="pi pi-refresh"
            (click)="loadStations()"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'ORGANIZATION.STATIONS_MAP.LIST_VIEW' | translate"
            icon="pi pi-list"
            (click)="goToList()"
            [text]="true"
          ></p-button>
        </div>
      </div>

      <!-- Map Container -->
      <div class="relative">
        <div id="map" class="w-full h-[600px] rounded-lg border border-surface-200 bg-gray-100">
          <!-- Map will be rendered here -->
          <div class="flex items-center justify-center h-full text-gray-500">
            <div class="text-center">
              <i class="pi pi-map text-6xl mb-4"></i>
              <p class="text-lg">{{ 'ORGANIZATION.STATIONS_MAP.MAP_LOADING' | translate }}</p>
              <p class="text-sm mt-2">{{ 'ORGANIZATION.STATIONS_MAP.MAP_INTEGRATION_NOTE' | translate }}</p>
            </div>
          </div>
        </div>

        <!-- Stations List Overlay -->
        <div class="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-4 max-w-xs max-h-96 overflow-y-auto">
          <h3 class="font-bold mb-3">{{ 'ORGANIZATION.STATIONS_MAP.STATIONS_LIST' | translate }}</h3>
          <div class="space-y-2">
            <div
              *ngFor="let station of stations"
              class="p-2 border border-surface-200 rounded cursor-pointer hover:bg-surface-50"
              (click)="selectStation(station)"
              [class.bg-blue-50]="selectedStation?.id === station.id"
            >
              <div class="font-semibold text-sm">{{ station.name }}</div>
              <div class="text-xs text-gray-600">{{ station.type }}</div>
              <div class="text-xs text-gray-500">{{ station.location }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Selected Station Info -->
      <div *ngIf="selectedStation" class="mt-6">
        <p-card [header]="'ORGANIZATION.STATIONS_MAP.STATION_INFO' | translate">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-gray-600">{{ 'ORGANIZATION.STATIONS_MAP.NAME' | translate }}</label>
              <div class="font-semibold">{{ selectedStation.name }}</div>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-600">{{ 'ORGANIZATION.STATIONS_MAP.TYPE' | translate }}</label>
              <div>{{ selectedStation.type }}</div>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-600">{{ 'ORGANIZATION.STATIONS_MAP.LOCATION' | translate }}</label>
              <div>{{ selectedStation.location || '-' }}</div>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-600">{{ 'ORGANIZATION.STATIONS_MAP.COORDINATES' | translate }}</label>
              <div class="font-mono text-sm">
                {{ selectedStation.latitude }}, {{ selectedStation.longitude }}
              </div>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-600">{{ 'ORGANIZATION.STATIONS_MAP.HAS_GENERATORS' | translate }}</label>
              <div>
                <span [class]="selectedStation.hasGenerators ? 'text-green-600' : 'text-gray-400'">
                  {{ selectedStation.hasGenerators ? '✓' : '✗' }}
                </span>
              </div>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-600">{{ 'ORGANIZATION.STATIONS_MAP.HAS_SOLAR' | translate }}</label>
              <div>
                <span [class]="selectedStation.hasSolar ? 'text-green-600' : 'text-gray-400'">
                  {{ selectedStation.hasSolar ? '✓' : '✗' }}
                </span>
              </div>
            </div>
            <div class="md:col-span-2">
              <p-button
                [label]="'ORGANIZATION.STATIONS_MAP.VIEW_DASHBOARD' | translate"
                icon="pi pi-chart-bar"
                (click)="viewDashboard(selectedStation.id)"
                styleClass="w-full"
              ></p-button>
            </div>
          </div>
        </p-card>
      </div>

      <!-- Stations Table (Alternative View) -->
      <div class="mt-6">
        <p-card [header]="'ORGANIZATION.STATIONS_MAP.ALL_STATIONS' | translate">
          <table class="w-full">
            <thead>
              <tr class="border-b border-surface-200">
                <th class="text-left p-2">{{ 'ORGANIZATION.STATIONS_MAP.NAME' | translate }}</th>
                <th class="text-left p-2">{{ 'ORGANIZATION.STATIONS_MAP.TYPE' | translate }}</th>
                <th class="text-left p-2">{{ 'ORGANIZATION.STATIONS_MAP.LOCATION' | translate }}</th>
                <th class="text-left p-2">{{ 'ORGANIZATION.STATIONS_MAP.COORDINATES' | translate }}</th>
                <th class="text-center p-2">{{ 'ORGANIZATION.STATIONS_MAP.ACTIONS' | translate }}</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let station of stations" class="border-b border-surface-100 hover:bg-surface-50">
                <td class="p-2 font-semibold">{{ station.name }}</td>
                <td class="p-2">{{ station.type }}</td>
                <td class="p-2">{{ station.location || '-' }}</td>
                <td class="p-2 font-mono text-sm">
                  <span *ngIf="station.latitude && station.longitude">
                    {{ station.latitude }}, {{ station.longitude }}
                  </span>
                  <span *ngIf="!station.latitude || !station.longitude" class="text-gray-400">-</span>
                </td>
                <td class="p-2 text-center">
                  <p-button
                    icon="pi pi-eye"
                    styleClass="p-button-text p-button-sm"
                    (click)="selectStation(station)"
                    [title]="'ORGANIZATION.STATIONS_MAP.VIEW' | translate"
                  ></p-button>
                  <p-button
                    icon="pi pi-chart-bar"
                    styleClass="p-button-text p-button-sm"
                    (click)="viewDashboard(station.id)"
                    [title]="'ORGANIZATION.STATIONS_MAP.DASHBOARD' | translate"
                  ></p-button>
                </td>
              </tr>
            </tbody>
          </table>
        </p-card>
      </div>
    </div>
  `,
})
export class StationsMapComponent implements OnInit {
  private trpc = inject(TrpcService);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);

  stations: any[] = [];
  selectedStation: any = null;
  loading = false;

  async ngOnInit() {
    await this.loadStations();

    // Check if a specific station is requested
    const stationId = this.route.snapshot.queryParams['station'];
    if (stationId) {
      const station = this.stations.find((s) => s.id === stationId);
      if (station) {
        this.selectStation(station);
      }
    }
  }

  async loadStations() {
    this.loading = true;
    try {
      this.stations = await this.trpc.client.organizations.getStationsForMap.query({});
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

  selectStation(station: any) {
    this.selectedStation = station;
    // TODO: Center map on selected station
    // This would require integrating a map library like Leaflet or Google Maps
  }

  viewDashboard(stationId: string) {
    window.location.href = `/organization/station-dashboard/${stationId}`;
  }

  goToList() {
    window.location.href = '/organization/stations';
  }
}

