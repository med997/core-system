import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TabsModule } from 'primeng/tabs';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { TreeModule } from 'primeng/tree';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-organization-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    TabsModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    TextareaModule,
    DatePickerModule,
    SelectModule,
    TreeModule,
    ToastModule,
    TranslateModule,
    ScreenInfoDialogComponent,
    BaseTableComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <p-tabs [value]="activeTab" (valueChange)="onTabChange($event)">
        <p-tablist>
          <p-tab value="0">{{ 'ORGANIZATION.BUSINESSES' | translate }}</p-tab>
          <p-tab value="1">{{ 'ORGANIZATION.BRANCHES' | translate }}</p-tab>
          <p-tab value="2">{{ 'ORGANIZATION.TREE' | translate }}</p-tab>
        </p-tablist>
        <p-tabpanels>
          <!-- Businesses Tab -->
          <p-tabpanel value="0">
            <app-base-table #businessesTable [config]="businessesTableConfig"></app-base-table>
          </p-tabpanel>

          <!-- Branches Tab -->
          <p-tabpanel value="1">
            <div class="mb-4">
              <p-select
                [options]="businesses || []"
                [(ngModel)]="selectedBusiness"
                [placeholder]="'ORGANIZATION.FILTER_BY_BUSINESS' | translate"
                optionLabel="nameAr"
                optionValue="id"
                [showClear]="true"
                (selectionChange)="onBusinessFilterChange()"
              ></p-select>
              <p-button
                [label]="'ORGANIZATION.NEW_BRANCH' | translate"
                icon="pi pi-plus"
                (click)="openBranchDialog()"
                class="ml-2"
              ></p-button>
            </div>

            <app-base-table #branchesTable [config]="branchesTableConfig"></app-base-table>
          </p-tabpanel>

          <!-- Organization Tree Tab -->
          <p-tabpanel value="2">
            <div class="mb-4">
              <p-select
                [options]="businesses || []"
                [(ngModel)]="selectedBusinessForTree"
                [placeholder]="'ORGANIZATION.SELECT_BUSINESS' | translate"
                optionLabel="nameAr"
                optionValue="id"
                [showClear]="true"
                (selectionChange)="loadTree()"
              ></p-select>
            </div>

            <div *ngIf="treeData && treeData.length > 0" class="bg-surface-50 p-4 rounded-lg">
              <p-tree [value]="treeData || []" [selectionMode]="'single'"></p-tree>
            </div>
            <div *ngIf="!treeData || treeData.length === 0" class="bg-surface-50 p-4 rounded-lg text-center text-gray-500">
              <p>{{ 'ORGANIZATION.NO_DATA' | translate }}</p>
            </div>
          </p-tabpanel>
        </p-tabpanels>
      </p-tabs>

      <!-- Business Dialog -->
      <p-dialog
        [(visible)]="businessDialog"
        [header]="(selectedBusinessData ? 'ORGANIZATION.EDIT_BUSINESS' : 'ORGANIZATION.NEW_BUSINESS') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '900px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.CODE' | translate }} *</label>
              <input pInputText [(ngModel)]="businessForm.code" class="w-full" [disabled]="!!selectedBusinessData" required />
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.NAME_AR' | translate }} *</label>
              <input pInputText [(ngModel)]="businessForm.nameAr" class="w-full" required />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.NAME_EN' | translate }}</label>
              <input pInputText [(ngModel)]="businessForm.nameEn" class="w-full" />
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.LEGAL_NAME' | translate }}</label>
              <input pInputText [(ngModel)]="businessForm.legalName" class="w-full" />
            </div>
          </div>
          <div class="grid grid-cols-3 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.REGISTRATION_NUMBER' | translate }}</label>
              <input pInputText [(ngModel)]="businessForm.registrationNumber" class="w-full" />
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.TAX_NUMBER' | translate }}</label>
              <input pInputText [(ngModel)]="businessForm.taxNumber" class="w-full" />
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.CITY' | translate }}</label>
              <input pInputText [(ngModel)]="businessForm.city" class="w-full" />
            </div>
          </div>
          <div class="grid grid-cols-3 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.PHONE' | translate }}</label>
              <input pInputText [(ngModel)]="businessForm.phone" class="w-full" />
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.EMAIL' | translate }}</label>
              <input pInputText type="email" [(ngModel)]="businessForm.email" class="w-full" />
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.WEBSITE' | translate }}</label>
              <input pInputText [(ngModel)]="businessForm.website" class="w-full" />
            </div>
          </div>
          <div class="grid grid-cols-3 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.FISCAL_YEAR_START' | translate }}</label>
              <p-inputNumber [(ngModel)]="businessForm.fiscalYearStart" [min]="1" [max]="12" styleClass="w-full"></p-inputNumber>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.DEFAULT_CURRENCY' | translate }}</label>
              <p-select
                [options]="currencyOptions"
                [(ngModel)]="businessForm.defaultCurrency"
                class="w-full"
                optionLabel="label"
                optionValue="value"
              ></p-select>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.TIMEZONE' | translate }}</label>
              <input pInputText [(ngModel)]="businessForm.timezone" class="w-full" />
            </div>
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.ADDRESS' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="businessForm.address" rows="2" class="w-full"></textarea>
          </div>
        </div>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="businessDialog = false"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'COMMON.SAVE' | translate"
            icon="pi pi-check"
            (click)="saveBusiness()"
            [loading]="saving"
            [disabled]="!businessForm.code || !businessForm.nameAr"
          ></p-button>
        </ng-template>
      </p-dialog>

      <!-- Branch Dialog -->
      <p-dialog
        [(visible)]="branchDialog"
        [header]="(selectedBranch ? 'ORGANIZATION.EDIT_BRANCH' : 'ORGANIZATION.NEW_BRANCH') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '800px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.BUSINESS' | translate }} *</label>
              <p-select
                [options]="businesses || []"
                [(ngModel)]="branchForm.businessId"
                [placeholder]="'ORGANIZATION.SELECT_BUSINESS' | translate"
                class="w-full"
                optionLabel="nameAr"
                optionValue="id"
                [disabled]="!!selectedBranch"
                required
              ></p-select>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.CODE' | translate }} *</label>
              <input pInputText [(ngModel)]="branchForm.code" class="w-full" [disabled]="!!selectedBranch" required />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.NAME_AR' | translate }} *</label>
              <input pInputText [(ngModel)]="branchForm.nameAr" class="w-full" required />
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.NAME_EN' | translate }}</label>
              <input pInputText [(ngModel)]="branchForm.nameEn" class="w-full" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.REGION' | translate }}</label>
              <input pInputText [(ngModel)]="branchForm.region" class="w-full" />
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.CITY' | translate }}</label>
              <input pInputText [(ngModel)]="branchForm.city" class="w-full" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.PHONE' | translate }}</label>
              <input pInputText [(ngModel)]="branchForm.phone" class="w-full" />
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.EMAIL' | translate }}</label>
              <input pInputText type="email" [(ngModel)]="branchForm.email" class="w-full" />
            </div>
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.ADDRESS' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="branchForm.address" rows="2" class="w-full"></textarea>
          </div>
        </div>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="branchDialog = false"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'COMMON.SAVE' | translate"
            icon="pi pi-check"
            (click)="saveBranch()"
            [loading]="saving"
            [disabled]="!branchForm.businessId || !branchForm.code || !branchForm.nameAr"
          ></p-button>
        </ng-template>
      </p-dialog>
    </div>
  `,
})
export class OrganizationManagementComponent implements OnInit {
  @ViewChild('businessesTable') businessesTable!: BaseTableComponent;
  @ViewChild('branchesTable') branchesTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['organization-business'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  // Data
  businesses: any[] | null = null;
  branches: any[] | null = null;
  treeData: any[] | null = null;
  selectedBusiness: string = '';
  selectedBusinessForTree: string = '';
  selectedBusinessData: any = null;
  selectedBranch: any = null;
  activeTab: number = 0;

  // Loading states
  saving = false;

  // Table configs
  businessesTableConfig!: BaseTableConfig;
  branchesTableConfig!: BaseTableConfig;

  // Dialogs
  businessDialog = false;
  branchDialog = false;

  // Options
  currencyOptions = [
    { label: 'YER', value: 'YER' },
    { label: 'SAR', value: 'SAR' },
    { label: 'USD', value: 'USD' },
  ];

  // Forms
  businessForm = {
    code: '',
    name: '', // Add name field (required for Business)
    nameAr: '',
    nameEn: '',
    legalName: '',
    registrationNumber: '',
    taxNumber: '',
    address: '',
    city: '',
    country: 'اليمن',
    phone: '',
    email: '',
    website: '',
    fiscalYearStart: 1,
    defaultCurrency: 'YER',
    timezone: 'Asia/Aden',
  };

  branchForm = {
    businessId: '', // Use businessId instead of companyId
    code: '',
    nameAr: '',
    nameEn: '',
    region: '',
    city: '',
    address: '',
    phone: '',
    email: '',
  };

  async ngOnInit() {
    this.initializeTableConfigs();
  }

  initializeTableConfigs() {
    // Businesses table config
    this.businessesTableConfig = {
      header: {
        icon: 'pi pi-building',
        title: 'ORGANIZATION.BUSINESSES',
        subtitle: '',
        addButton: {
          label: 'ORGANIZATION.NEW_BUSINESS',
          handler: () => this.openBusinessDialog(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'code',
          header: 'ORGANIZATION.CODE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'nameAr',
          header: 'ORGANIZATION.NAME',
          type: 'text',
          sortable: true,
        },
        {
          field: 'city',
          header: 'ORGANIZATION.CITY',
          type: 'text',
          sortable: false,
        },
        {
          field: 'branches',
          header: 'ORGANIZATION.BRANCHES',
          type: 'custom',
          sortable: false,
          template: (row: any) => (row.branches?.length || 0).toString(),
        },
        {
          field: 'isActive',
          header: 'ORGANIZATION.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => value ? 'success' : 'danger',
        },
      ],
      filters: [
        {
          field: 'search',
          type: 'text',
          label: 'ORGANIZATION.SEARCH',
          placeholder: 'ORGANIZATION.SEARCH_PLACEHOLDER',
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'ORGANIZATION.VIEW',
          handler: (row: any) => this.viewBusiness(row),
        },
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'ORGANIZATION.EDIT',
          handler: (row: any) => this.editBusiness(row),
        },
        {
          type: 'custom',
          icon: 'pi pi-sitemap',
          severity: 'info',
          tooltip: 'ORGANIZATION.VIEW_TREE',
          handler: (row: any) => this.viewBusinessTree(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const result = await this.trpc.client.organization.companiesFindAll.query({});
          this.businesses = Array.isArray(result) ? result : (result?.items || result || []);
          this.cdr.detectChanges();
          return {
            items: this.businesses || [],
            total: Array.isArray(result) ? result.length : (result?.total || (this.businesses?.length || 0)),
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
      emptyMessage: 'ORGANIZATION.NO_BUSINESSES',
    };

    // Branches table config
    this.branchesTableConfig = {
      header: {
        icon: 'pi pi-sitemap',
        title: 'ORGANIZATION.BRANCHES',
        subtitle: '',
        addButton: {
          label: 'ORGANIZATION.NEW_BRANCH',
          handler: () => this.openBranchDialog(),
        },
      },
      columns: [
        {
          field: 'code',
          header: 'ORGANIZATION.CODE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'nameAr',
          header: 'ORGANIZATION.NAME',
          type: 'text',
          sortable: true,
        },
        {
          field: 'business',
          header: 'ORGANIZATION.BUSINESS',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.business?.nameAr || row.business?.name || '-',
        },
        {
          field: 'region',
          header: 'ORGANIZATION.REGION',
          type: 'text',
          sortable: false,
        },
        {
          field: 'stations',
          header: 'ORGANIZATION.STATIONS',
          type: 'custom',
          sortable: false,
          template: (row: any) => (row.stations?.length || 0).toString(),
        },
        {
          field: 'isActive',
          header: 'ORGANIZATION.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => value ? 'success' : 'danger',
        },
      ],
      filters: [
        {
          field: 'businessId',
          type: 'select',
          label: 'ORGANIZATION.BUSINESS',
          placeholder: 'ORGANIZATION.FILTER_BY_BUSINESS',
          options: [],
        },
        {
          field: 'search',
          type: 'text',
          label: 'ORGANIZATION.SEARCH',
          placeholder: 'ORGANIZATION.SEARCH_PLACEHOLDER',
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'ORGANIZATION.VIEW',
          handler: (row: any) => this.viewBranch(row),
        },
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'ORGANIZATION.EDIT',
          handler: (row: any) => this.editBranch(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const input: any = {
            businessId: params.businessId || this.selectedBusiness || undefined,
            search: params.search || undefined,
          };
          const result = await this.trpc.client.organization.branchesFindAll.query(input);
          this.branches = Array.isArray(result) ? result : (result?.items || result || []);
          this.cdr.detectChanges();
          return {
            items: this.branches || [],
            total: Array.isArray(result) ? result.length : (result?.total || (this.branches?.length || 0)),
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
      emptyMessage: 'ORGANIZATION.NO_BRANCHES',
    };

    // Update branches filter options when businesses are loaded
    this.loadBusinessesForFilter();
    this.cdr.detectChanges();
  }

  async loadBusinessesForFilter() {
    try {
      const result = await this.trpc.client.organization.companiesFindAll.query();
      this.businesses = Array.isArray(result) ? result : (result?.items || result || []);
      if (this.branchesTableConfig?.filters && this.businesses) {
        const businessFilter = this.branchesTableConfig.filters.find(f => f.field === 'businessId');
        if (businessFilter) {
          businessFilter.options = this.businesses.map((b: any) => ({
            label: b.nameAr || b.name,
            value: b.id,
          }));
        }
      }
      this.cdr.detectChanges();
    } catch (error: any) {
      console.error('Error loading businesses for filter:', error);
    }
  }

  async loadTree() {
    try {
      const businesses = await this.trpc.client.organization.getTree.query({
        businessId: this.selectedBusinessForTree || undefined,
      });

      this.treeData = businesses.map((business: any) => ({
        label: business.nameAr || business.name,
        data: { type: 'business', id: business.id },
        children: (business.branches || []).map((branch: any) => ({
          label: branch.nameAr,
          data: { type: 'branch', id: branch.id },
          children: (branch.stations || []).map((station: any) => ({
            label: station.name,
            data: { type: 'station', id: station.id },
          })),
        })),
      }));
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    }
  }

  openBusinessDialog() {
    this.selectedBusinessData = null;
    this.businessForm = {
      code: '',
      name: '',
      nameAr: '',
      nameEn: '',
      legalName: '',
      registrationNumber: '',
      taxNumber: '',
      address: '',
      city: '',
      country: 'اليمن',
      phone: '',
      email: '',
      website: '',
      fiscalYearStart: 1,
      defaultCurrency: 'YER',
      timezone: 'Asia/Aden',
    };
    this.businessDialog = true;
  }

  editBusiness(business: any) {
    this.selectedBusinessData = business;
    this.businessForm = {
      code: business.code,
      name: business.name || business.nameAr,
      nameAr: business.nameAr,
      nameEn: business.nameEn || '',
      legalName: business.legalName || '',
      registrationNumber: business.registrationNumber || '',
      taxNumber: business.taxNumber || '',
      address: business.address || '',
      city: business.city || '',
      country: business.country || 'اليمن',
      phone: business.phone || '',
      email: business.email || '',
      website: business.website || '',
      fiscalYearStart: business.fiscalYearStart || 1,
      defaultCurrency: business.defaultCurrency || 'YER',
      timezone: business.timezone || 'Asia/Aden',
    };
    this.businessDialog = true;
  }

  async saveBusiness() {
    if (!this.businessForm.code || !this.businessForm.name || !this.businessForm.nameAr) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('ORGANIZATION.REQUIRED_FIELDS'),
      });
      return;
    }

    this.saving = true;
    try {
      if (this.selectedBusinessData) {
        await this.trpc.client.organization.companiesUpdate.mutate({
          id: this.selectedBusinessData.id,
          ...this.businessForm,
        });
      } else {
        await this.trpc.client.organization.companiesCreate.mutate(this.businessForm);
      }

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant(this.selectedBusinessData ? 'ORGANIZATION.BUSINESS_UPDATED' : 'ORGANIZATION.BUSINESS_CREATED'),
      });

      this.businessDialog = false;
      this.businessesTable?.reload();
      await this.loadBusinessesForFilter();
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

  openBranchDialog() {
    this.selectedBranch = null;
    this.branchForm = {
      businessId: this.selectedBusiness || '',
      code: '',
      nameAr: '',
      nameEn: '',
      region: '',
      city: '',
      address: '',
      phone: '',
      email: '',
    };
    this.branchDialog = true;
  }

  editBranch(branch: any) {
    this.selectedBranch = branch;
    this.branchForm = {
      businessId: branch.businessId || branch.business?.id, // Use businessId instead of companyId
      code: branch.code,
      nameAr: branch.nameAr,
      nameEn: branch.nameEn || '',
      region: branch.region || '',
      city: branch.city || '',
      address: branch.address || '',
      phone: branch.phone || '',
      email: branch.email || '',
    };
    this.branchDialog = true;
  }

  async saveBranch() {
    if (!this.branchForm.businessId || !this.branchForm.code || !this.branchForm.nameAr) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('ORGANIZATION.REQUIRED_FIELDS'),
      });
      return;
    }

    this.saving = true;
    try {
      if (this.selectedBranch) {
        await this.trpc.client.organization.branchesUpdate.mutate({
          id: this.selectedBranch.id,
          ...this.branchForm,
        });
      } else {
        await this.trpc.client.organization.branchesCreate.mutate(this.branchForm);
      }

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant(this.selectedBranch ? 'ORGANIZATION.BRANCH_UPDATED' : 'ORGANIZATION.BRANCH_CREATED'),
      });

      this.branchDialog = false;
      this.branchesTable?.reload();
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

  viewBusiness(business: any) {
    // TODO: Open detail dialog
    console.log('View business:', business);
  }

  viewBranch(branch: any) {
    // TODO: Open detail dialog
    console.log('View branch:', branch);
  }

  onBusinessFilterChange() {
    // Filter value is handled by BaseTableComponent internally
    this.branchesTable?.reload();
  }

  onTabChange(value: string | number | undefined) {
    if (typeof value === 'number') {
      this.activeTab = value;
    } else if (typeof value === 'string') {
      this.activeTab = parseInt(value, 10);
    } else {
      this.activeTab = 0;
    }
  }

  async viewBusinessTree(business: any) {
    this.selectedBusinessForTree = business.id;
    this.activeTab = 2; // Switch to tree tab
    await this.loadTree();
  }
}

