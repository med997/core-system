import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { CheckboxModule } from 'primeng/checkbox';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { OrganizationService } from '../../../../core/organization/organization.service';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-service-catalog-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    TableModule,
    TabsModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    InputNumberModule,
    SelectModule,
    CheckboxModule,
    ToastModule,
    TranslateModule,
    BaseTableComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <!-- Filters -->
      <div class="mb-4 flex gap-2 flex-wrap">
        <p-select
          [options]="categoryOptions"
          [(ngModel)]="selectedCategory"
          [placeholder]="'SERVICE_CATALOG.FILTER_BY_CATEGORY' | translate"
          [showClear]="true"
          (selectionChange)="onFilterChange()"
        ></p-select>
        <p-select
          [options]="statusOptions"
          [(ngModel)]="selectedStatus"
          [placeholder]="'SERVICE_CATALOG.FILTER_BY_STATUS' | translate"
          [showClear]="true"
          (selectionChange)="onFilterChange()"
        ></p-select>
        <input
          pInputText
          [(ngModel)]="searchText"
          [placeholder]="'SERVICE_CATALOG.SEARCH' | translate"
          (input)="onFilterChange()"
          class="w-64"
        />
      </div>

      <p-tabs value="0">
        <p-tablist>
          <p-tab value="0">{{ 'SERVICE_CATALOG.SERVICES' | translate }}</p-tab>
          <p-tab value="1">{{ 'SERVICE_CATALOG.PRICING' | translate }}</p-tab>
        </p-tablist>
        <p-tabpanels>
          <!-- Services Tab -->
          <p-tabpanel value="0">
            <app-base-table #servicesTable [config]="servicesTableConfig"></app-base-table>
          </p-tabpanel>

          <!-- Pricing Tab -->
          <p-tabpanel value="1">
            <div class="mb-4 flex gap-2">
              <p-select
                [options]="stations || []"
                [(ngModel)]="selectedStation"
                [placeholder]="'SERVICE_CATALOG.SELECT_STATION' | translate"
                optionLabel="name"
                optionValue="id"
                (selectionChange)="loadStationPricing()"
              ></p-select>
            </div>

            <p-table [value]="stationPricing || []" styleClass="p-datatable-sm" [loading]="loadingPricing">
              <ng-template pTemplate="header">
                <tr>
                  <th style="width: 120px">{{ 'SERVICE_CATALOG.CODE' | translate }}</th>
                  <th>{{ 'SERVICE_CATALOG.NAME' | translate }}</th>
                  <th class="text-right" style="width: 120px">{{ 'SERVICE_CATALOG.DEFAULT_COST' | translate }}</th>
                  <th class="text-right" style="width: 120px">{{ 'SERVICE_CATALOG.CUSTOM_COST' | translate }}</th>
                  <th class="text-right" style="width: 120px">{{ 'SERVICE_CATALOG.DEFAULT_FEE' | translate }}</th>
                  <th class="text-right" style="width: 120px">{{ 'SERVICE_CATALOG.CUSTOM_FEE' | translate }}</th>
                  <th style="width: 100px">{{ 'SERVICE_CATALOG.STATUS' | translate }}</th>
                  <th style="width: 100px">{{ 'SERVICE_CATALOG.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-pricing>
                <tr>
                  <td class="font-mono text-sm">{{ pricing.service.serviceCode }}</td>
                  <td class="font-semibold">{{ pricing.service.serviceName }}</td>
                  <td class="text-right font-mono">{{ pricing.service.defaultCost | number: '1.2-2' }}</td>
                  <td class="text-right font-mono font-semibold">
                    {{ pricing.customCost ? (pricing.customCost | number: '1.2-2') : '-' }}
                  </td>
                  <td class="text-right font-mono">{{ pricing.service.technicianFee | number: '1.2-2' }}</td>
                  <td class="text-right font-mono font-semibold">
                    {{ pricing.customTechnicianFee ? (pricing.customTechnicianFee | number: '1.2-2') : '-' }}
                  </td>
                  <td>
                    <span
                      [class]="
                        'px-2 py-1 rounded text-xs font-semibold ' +
                        (pricing.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800')
                      "
                    >
                      {{ pricing.isActive ? ('SERVICE_CATALOG.ACTIVE' | translate) : ('SERVICE_CATALOG.INACTIVE' | translate) }}
                    </span>
                  </td>
                  <td>
                    <p-button
                      icon="pi pi-pencil"
                      styleClass="p-button-text p-button-sm"
                      (click)="editPricing(pricing)"
                    ></p-button>
                  </td>
                </tr>
              </ng-template>
            </p-table>
          </p-tabpanel>
        </p-tabpanels>
      </p-tabs>

      <!-- Service Dialog -->
      <p-dialog
        [(visible)]="serviceDialog"
        [header]="(selectedService ? 'SERVICE_CATALOG.EDIT_SERVICE' : 'SERVICE_CATALOG.NEW_SERVICE') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '900px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'SERVICE_CATALOG.CODE' | translate }} *</label>
              <input pInputText [(ngModel)]="serviceForm.serviceCode" class="w-full" [disabled]="!!selectedService" required />
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'SERVICE_CATALOG.CATEGORY' | translate }} *</label>
              <p-select
                [options]="categoryOptions"
                [(ngModel)]="serviceForm.category"
                [placeholder]="'SERVICE_CATALOG.SELECT_CATEGORY' | translate"
                class="w-full"
                optionLabel="label"
                optionValue="value"
                required
              ></p-select>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'SERVICE_CATALOG.NAME' | translate }} *</label>
              <input pInputText [(ngModel)]="serviceForm.serviceName" class="w-full" required />
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'SERVICE_CATALOG.NAME_EN' | translate }}</label>
              <input pInputText [(ngModel)]="serviceForm.serviceNameEn" class="w-full" />
            </div>
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'SERVICE_CATALOG.DESCRIPTION' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="serviceForm.description" rows="3" class="w-full"></textarea>
          </div>
          <div class="grid grid-cols-3 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'SERVICE_CATALOG.DEFAULT_COST' | translate }} *</label>
              <p-inputNumber
                [(ngModel)]="serviceForm.defaultCost"
                [showButtons]="true"
                [min]="0"
                
                class="w-full"
                required
              ></p-inputNumber>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'SERVICE_CATALOG.COST_TYPE' | translate }} *</label>
              <p-select
                [options]="costTypeOptions"
                [(ngModel)]="serviceForm.costType"
                [placeholder]="'SERVICE_CATALOG.SELECT_COST_TYPE' | translate"
                class="w-full"
                optionLabel="label"
                optionValue="value"
                required
              ></p-select>
            </div>
            <div class="flex flex-col" *ngIf="serviceForm.costType !== 'fixed'">
              <label class="mb-2 text-sm font-medium">{{ 'SERVICE_CATALOG.UNIT_OF_MEASURE' | translate }}</label>
              <input pInputText [(ngModel)]="serviceForm.unitOfMeasure" class="w-full" />
            </div>
          </div>
          <div class="grid grid-cols-3 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'SERVICE_CATALOG.TECHNICIAN_FEE' | translate }}</label>
              <p-inputNumber
                [(ngModel)]="serviceForm.technicianFee"
                [showButtons]="true"
                [min]="0"
                
                class="w-full"
              ></p-inputNumber>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'SERVICE_CATALOG.FEE_TYPE' | translate }}</label>
              <p-select
                [options]="feeTypeOptions"
                [(ngModel)]="serviceForm.feeType"
                [placeholder]="'SERVICE_CATALOG.SELECT_FEE_TYPE' | translate"
                class="w-full"
                optionLabel="label"
                optionValue="value"
              ></p-select>
            </div>
            <div class="flex flex-col" *ngIf="serviceForm.feeType === 'percentage'">
              <label class="mb-2 text-sm font-medium">{{ 'SERVICE_CATALOG.FEE_PERCENTAGE' | translate }}</label>
              <p-inputNumber
                [(ngModel)]="serviceForm.feePercentage"
                [showButtons]="true"
                [min]="0"
                [max]="100"
                
                class="w-full"
              ></p-inputNumber>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex items-center gap-2">
              <p-checkbox [(ngModel)]="serviceForm.isActive" [binary]="true" inputId="isActive"></p-checkbox>
              <label for="isActive" class="text-sm">{{ 'SERVICE_CATALOG.IS_ACTIVE' | translate }}</label>
            </div>
            <div class="flex items-center gap-2">
              <p-checkbox [(ngModel)]="serviceForm.isBillableToCustomer" [binary]="true" inputId="isBillable"></p-checkbox>
              <label for="isBillable" class="text-sm">{{ 'SERVICE_CATALOG.IS_BILLABLE' | translate }}</label>
            </div>
          </div>
        </div>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="serviceDialog = false"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'COMMON.SAVE' | translate"
            icon="pi pi-check"
            (click)="saveService()"
            [loading]="saving"
            [disabled]="!serviceForm.serviceCode || !serviceForm.serviceName || !serviceForm.category || !serviceForm.defaultCost"
          ></p-button>
        </ng-template>
      </p-dialog>

      <!-- Pricing Dialog -->
      <p-dialog
        [(visible)]="pricingDialog"
        [header]="'SERVICE_CATALOG.SET_PRICING' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '700px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div *ngIf="selectedService" class="space-y-4">
          <div class="bg-surface-50 p-4 rounded-lg">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="text-sm font-medium text-gray-600">{{ 'SERVICE_CATALOG.SERVICE' | translate }}</label>
                <div class="font-semibold">{{ selectedService.serviceName }}</div>
                <div class="text-xs text-gray-500 font-mono">{{ selectedService.serviceCode }}</div>
              </div>
              <div>
                <label class="text-sm font-medium text-gray-600">{{ 'SERVICE_CATALOG.DEFAULT_COST' | translate }}</label>
                <div class="font-mono font-semibold">{{ selectedService.defaultCost | number: '1.2-2' }}</div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'SERVICE_CATALOG.SELECT_STATION' | translate }} *</label>
              <p-select
                [options]="stations || []"
                [(ngModel)]="pricingForm.stationId"
                [placeholder]="'SERVICE_CATALOG.SELECT_STATION' | translate"
                class="w-full"
                optionLabel="name"
                optionValue="id"
                required
              ></p-select>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'SERVICE_CATALOG.CUSTOM_COST' | translate }}</label>
              <p-inputNumber
                [(ngModel)]="pricingForm.customCost"
                [showButtons]="true"
                [min]="0"
                
                class="w-full"
              ></p-inputNumber>
              <small class="text-gray-500">{{ 'SERVICE_CATALOG.LEAVE_EMPTY_FOR_DEFAULT' | translate }}</small>
            </div>
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'SERVICE_CATALOG.CUSTOM_TECHNICIAN_FEE' | translate }}</label>
            <p-inputNumber
              [(ngModel)]="pricingForm.customTechnicianFee"
              [showButtons]="true"
              [min]="0"
              
              class="w-full"
            ></p-inputNumber>
            <small class="text-gray-500">{{ 'SERVICE_CATALOG.LEAVE_EMPTY_FOR_DEFAULT' | translate }}</small>
          </div>
          <div class="flex items-center gap-2">
            <p-checkbox [(ngModel)]="pricingForm.isActive" [binary]="true" inputId="pricingActive"></p-checkbox>
            <label for="pricingActive" class="text-sm">{{ 'SERVICE_CATALOG.IS_ACTIVE' | translate }}</label>
          </div>
        </div>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="pricingDialog = false"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'COMMON.SAVE' | translate"
            icon="pi pi-check"
            (click)="savePricing()"
            [loading]="saving"
            [disabled]="!pricingForm.stationId"
          ></p-button>
        </ng-template>
      </p-dialog>
    </div>
  `,
})
export class ServiceCatalogManagementComponent implements OnInit {
  @ViewChild('servicesTable') servicesTable!: BaseTableComponent;

  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  // Data
  services: any[] | null = null;
  stationPricing: any[] | null = null;
  stations: any[] | null = null;
  selectedService: any = null;
  selectedPricing: any = null;

  // Filters
  selectedCategory: string = '';
  selectedStatus: string = '';
  searchText: string = '';
  selectedStation: string = '';
  businessId: string | null = null;
  private orgService = inject(OrganizationService);

  // Loading states
  loadingPricing = false;
  saving = false;

  servicesTableConfig!: BaseTableConfig;

  // Dialogs
  serviceDialog = false;
  pricingDialog = false;

  // Options
  categoryOptions = [
    { label: 'Installation', value: 'installation' },
    { label: 'Maintenance', value: 'maintenance' },
    { label: 'Migration', value: 'migration' },
    { label: 'Survey', value: 'survey' },
    { label: 'Other', value: 'other' },
  ];

  statusOptions = [
    { label: 'Active', value: 'true' },
    { label: 'Inactive', value: 'false' },
  ];

  costTypeOptions = [
    { label: 'Fixed', value: 'fixed' },
    { label: 'Per Unit', value: 'per_unit' },
    { label: 'Per Hour', value: 'per_hour' },
    { label: 'Per Meter', value: 'per_meter' },
  ];

  feeTypeOptions = [
    { label: 'Fixed', value: 'fixed' },
    { label: 'Percentage', value: 'percentage' },
  ];

  // Forms
  serviceForm = {
    serviceCode: '',
    serviceName: '',
    serviceNameEn: '',
    description: '',
    category: '',
    defaultCost: 0,
    costType: 'fixed',
    unitOfMeasure: '',
    technicianFee: 0,
    feeType: 'fixed',
    feePercentage: 0,
    isActive: true,
    isBillableToCustomer: true,
  };

  pricingForm = {
    stationId: '',
    customCost: null as number | null,
    customTechnicianFee: null as number | null,
    isActive: true,
  };

  async ngOnInit() {
    // Get business ID from organization service
    this.orgService.getMyBusiness().subscribe({
      next: (business) => {
        if (business?.id) {
          this.businessId = business.id;
          this.initializeTableConfig();
          this.loadStations(this.businessId!);
        } else {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ERROR'),
            detail: this.translate.instant('ORGANIZATION.NO_BUSINESS'),
          });
        }
      },
      error: (error: any) => {
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('ERROR'),
          detail: error.message || 'Failed to load business',
        });
      },
    });
  }

  initializeTableConfig() {
    this.servicesTableConfig = {
      header: {
        icon: 'pi pi-list',
        title: 'SERVICE_CATALOG.TITLE',
        subtitle: '',
        addButton: {
          label: 'SERVICE_CATALOG.NEW_SERVICE',
          handler: () => this.openServiceDialog(),
        },
      },
      columns: [
        {
          field: 'serviceCode',
          header: 'SERVICE_CATALOG.CODE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'serviceName',
          header: 'SERVICE_CATALOG.NAME',
          type: 'text',
          sortable: true,
        },
        {
          field: 'category',
          header: 'SERVICE_CATALOG.CATEGORY',
          type: 'tag',
          sortable: false,
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              installation: 'info',
              maintenance: 'warn',
              migration: 'success',
              survey: 'info',
              other: 'secondary',
            };
            return map[value] || 'secondary';
          },
        },
        {
          field: 'defaultCost',
          header: 'SERVICE_CATALOG.COST',
          type: 'number',
          sortable: true,
        },
        {
          field: 'technicianFee',
          header: 'SERVICE_CATALOG.FEE',
          type: 'number',
          sortable: true,
        },
        {
          field: 'isActive',
          header: 'SERVICE_CATALOG.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => value ? 'success' : 'danger',
        },
      ],
      filters: [
        {
          field: 'category',
          type: 'select',
          label: 'SERVICE_CATALOG.CATEGORY',
          placeholder: 'SERVICE_CATALOG.FILTER_BY_CATEGORY',
          options: this.categoryOptions.map((o: any) => ({
            label: o.label,
            value: o.value,
          })),
        },
        {
          field: 'isActive',
          type: 'select',
          label: 'SERVICE_CATALOG.STATUS',
          placeholder: 'SERVICE_CATALOG.FILTER_BY_STATUS',
          options: this.statusOptions.map((o: any) => ({
            label: o.label,
            value: o.value === 'true',
          })),
        },
        {
          field: 'search',
          type: 'text',
          label: 'SERVICE_CATALOG.SEARCH',
          placeholder: 'SERVICE_CATALOG.SEARCH',
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'SERVICE_CATALOG.VIEW',
          handler: (row: any) => this.viewService(row),
        },
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'SERVICE_CATALOG.EDIT',
          handler: (row: any) => this.editService(row),
        },
        {
          type: 'custom',
          icon: 'pi pi-dollar',
          severity: 'info',
          tooltip: 'SERVICE_CATALOG.MANAGE_PRICING',
          handler: (row: any) => this.openPricingDialog(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'SERVICE_CATALOG.DELETE',
          handler: (row: any) => this.deleteService(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const result = await this.trpc.client.serviceCatalog.findAll.query({
            category: params.category || undefined,
            isActive: params.isActive !== undefined ? params.isActive : undefined,
            search: params.search || undefined,
          });
          this.services = Array.isArray(result) ? result : (result?.items || result || []);
          this.cdr.detectChanges();
          return {
            items: this.services || [],
            total: Array.isArray(result) ? result.length : (result?.total || (this.services?.length || 0)),
          };
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ERROR'),
            detail: error.message,
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'SERVICE_CATALOG.NO_SERVICES',
    };
    this.cdr.detectChanges();
  }

  async onFilterChange() {
    // Filters are handled by BaseTableComponent now
    this.servicesTable?.reload();
  }

  async loadStations(businessId?: string) {
    // TODO: Load stations from stations router
    // Stations don't need businessId filter for now
    this.stations = null; // Placeholder
  }

  async loadStationPricing() {
    if (!this.selectedStation) {
      this.stationPricing = null;
      return;
    }

    this.loadingPricing = true;
    try {
      this.stationPricing = await this.trpc.client.serviceCatalog.getStationPricing.query({
        stationId: this.selectedStation,
      });
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loadingPricing = false;
      this.cdr.detectChanges();
    }
  }

  openServiceDialog() {
    this.selectedService = null;
    this.serviceForm = {
      serviceCode: '',
      serviceName: '',
      serviceNameEn: '',
      description: '',
      category: '',
      defaultCost: 0,
      costType: 'fixed',
      unitOfMeasure: '',
      technicianFee: 0,
      feeType: 'fixed',
      feePercentage: 0,
      isActive: true,
      isBillableToCustomer: true,
    };
    this.serviceDialog = true;
  }

  editService(service: any) {
    this.selectedService = service;
    this.serviceForm = {
      serviceCode: service.serviceCode,
      serviceName: service.serviceName,
      serviceNameEn: service.serviceNameEn || '',
      description: service.description || '',
      category: service.category,
      defaultCost: Number(service.defaultCost),
      costType: service.costType,
      unitOfMeasure: service.unitOfMeasure || '',
      technicianFee: Number(service.technicianFee),
      feeType: service.feeType,
      feePercentage: service.feePercentage ? Number(service.feePercentage) : 0,
      isActive: service.isActive,
      isBillableToCustomer: service.isBillableToCustomer,
    };
    this.serviceDialog = true;
  }

  async saveService() {
    if (!this.serviceForm.serviceCode || !this.serviceForm.serviceName || !this.serviceForm.category || !this.serviceForm.defaultCost) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('SERVICE_CATALOG.REQUIRED_FIELDS'),
      });
      return;
    }

    if (!this.businessId) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('ORGANIZATION.NO_BUSINESS'),
      });
      return;
    }

    this.saving = true;
    try {
      if (this.selectedService) {
        await this.trpc.client.serviceCatalog.update.mutate({
          id: this.selectedService.id,
          ...this.serviceForm,
          category: this.serviceForm.category as 'installation' | 'maintenance' | 'migration' | 'survey' | 'other',
          costType: this.serviceForm.costType as 'fixed' | 'per_unit' | 'per_hour' | 'per_meter',
          feeType: this.serviceForm.feeType as 'fixed' | 'percentage' | undefined,
        });
      } else {
        await this.trpc.client.serviceCatalog.create.mutate({
          ...this.serviceForm,
          category: this.serviceForm.category as 'installation' | 'maintenance' | 'migration' | 'survey' | 'other',
          costType: this.serviceForm.costType as 'fixed' | 'per_unit' | 'per_hour' | 'per_meter',
          feeType: this.serviceForm.feeType as 'fixed' | 'percentage' | undefined,
        });
      }

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant(this.selectedService ? 'SERVICE_CATALOG.SERVICE_UPDATED' : 'SERVICE_CATALOG.SERVICE_CREATED'),
      });

      this.serviceDialog = false;
      if (this.businessId) {
        if (this.businessId) {
        this.servicesTable?.reload();
      }
      }
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.saving = false;
    }
  }

  async deleteService(service: any) {
    if (!confirm(this.translate.instant('SERVICE_CATALOG.CONFIRM_DELETE'))) {
      return;
    }

    try {
      await this.trpc.client.serviceCatalog.delete.mutate({
        id: service.id,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('SERVICE_CATALOG.SERVICE_DELETED'),
      });

      // businessId already defined in component
      if (this.businessId) {
        this.servicesTable?.reload();
      }
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    }
  }

  openPricingDialog(service: any) {
    this.selectedService = service;
    this.pricingForm = {
      stationId: '',
      customCost: null,
      customTechnicianFee: null,
      isActive: true,
    };
    this.pricingDialog = true;
  }

  editPricing(pricing: any) {
    this.selectedService = pricing.service;
    this.selectedPricing = pricing;
    this.pricingForm = {
      stationId: pricing.stationId,
      customCost: pricing.customCost ? Number(pricing.customCost) : null,
      customTechnicianFee: pricing.customTechnicianFee ? Number(pricing.customTechnicianFee) : null,
      isActive: pricing.isActive,
    };
    this.pricingDialog = true;
  }

  async savePricing() {
    if (!this.pricingForm.stationId) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('SERVICE_CATALOG.STATION_REQUIRED'),
      });
      return;
    }

    this.saving = true;
    try {
      await this.trpc.client.serviceCatalog.setStationPricing.mutate({
        stationId: this.pricingForm.stationId,
        serviceId: this.selectedService.id,
        customCost: this.pricingForm.customCost || undefined,
        customTechnicianFee: this.pricingForm.customTechnicianFee || undefined,
        isActive: this.pricingForm.isActive,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('SERVICE_CATALOG.PRICING_SAVED'),
      });

      this.pricingDialog = false;
      await this.loadStationPricing();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.saving = false;
    }
  }

  viewService(service: any) {
    // TODO: Open detail dialog
    console.log('View service:', service);
  }
}

