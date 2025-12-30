import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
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
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-organization-management',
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
    InputNumberModule,
    TextareaModule,
    DatePickerModule,
    SelectModule,
    TreeModule,
    ToastModule,
    TranslateModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <div class="flex items-center gap-2">
          <h2 class="text-2xl font-bold">{{ 'ORGANIZATION.TITLE' | translate }}</h2>
          <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
        </div>
        <p-button
          [label]="'ORGANIZATION.NEW_BUSINESS' | translate"
          icon="pi pi-plus"
          (click)="openBusinessDialog()"
        ></p-button>
      </div>

      <p-tabs [value]="activeTab" (valueChange)="onTabChange($event)">
        <p-tablist>
          <p-tab value="0">{{ 'ORGANIZATION.BUSINESSES' | translate }}</p-tab>
          <p-tab value="1">{{ 'ORGANIZATION.BRANCHES' | translate }}</p-tab>
          <p-tab value="2">{{ 'ORGANIZATION.TREE' | translate }}</p-tab>
        </p-tablist>
        <p-tabpanels>
          <!-- Businesses Tab -->
          <p-tabpanel value="0">
            <p-table [value]="businesses || []" styleClass="p-datatable-sm" [loading]="loading">
              <ng-template pTemplate="header">
                <tr>
                  <th style="width: 120px">{{ 'ORGANIZATION.CODE' | translate }}</th>
                  <th>{{ 'ORGANIZATION.NAME' | translate }}</th>
                  <th style="width: 120px">{{ 'ORGANIZATION.CITY' | translate }}</th>
                  <th style="width: 100px">{{ 'ORGANIZATION.BRANCHES' | translate }}</th>
                  <th style="width: 100px">{{ 'ORGANIZATION.STATUS' | translate }}</th>
                  <th style="width: 150px">{{ 'ORGANIZATION.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-business>
                <tr>
                  <td class="font-mono text-sm">{{ business.code }}</td>
                  <td class="font-semibold">{{ business.nameAr }}</td>
                  <td>{{ business.city || '-' }}</td>
                  <td class="text-center">{{ business.branches?.length || 0 }}</td>
                  <td>
                    <span
                      [class]="
                        'px-2 py-1 rounded text-xs font-semibold ' +
                        (business.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800')
                      "
                    >
                      {{ business.isActive ? ('ORGANIZATION.ACTIVE' | translate) : ('ORGANIZATION.INACTIVE' | translate) }}
                    </span>
                  </td>
                  <td>
                    <div class="flex gap-2">
                      <p-button
                        icon="pi pi-eye"
                        styleClass="p-button-text p-button-sm"
                        (click)="viewBusiness(business)"
                      ></p-button>
                      <p-button
                        icon="pi pi-pencil"
                        styleClass="p-button-text p-button-sm"
                        (click)="editBusiness(business)"
                      ></p-button>
                      <p-button
                        icon="pi pi-sitemap"
                        styleClass="p-button-text p-button-sm"
                        (click)="viewBusinessTree(business)"
                        [title]="'ORGANIZATION.VIEW_TREE' | translate"
                      ></p-button>
                    </div>
                  </td>
                </tr>
              </ng-template>
            </p-table>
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
                (selectionChange)="loadBranches()"
              ></p-select>
              <p-button
                [label]="'ORGANIZATION.NEW_BRANCH' | translate"
                icon="pi pi-plus"
                (click)="openBranchDialog()"
                class="ml-2"
              ></p-button>
            </div>

            <p-table [value]="branches || []" styleClass="p-datatable-sm" [loading]="loadingBranches">
              <ng-template pTemplate="header">
                <tr>
                  <th style="width: 120px">{{ 'ORGANIZATION.CODE' | translate }}</th>
                  <th>{{ 'ORGANIZATION.NAME' | translate }}</th>
                  <th>{{ 'ORGANIZATION.BUSINESS' | translate }}</th>
                  <th style="width: 120px">{{ 'ORGANIZATION.REGION' | translate }}</th>
                  <th style="width: 100px">{{ 'ORGANIZATION.STATIONS' | translate }}</th>
                  <th style="width: 100px">{{ 'ORGANIZATION.STATUS' | translate }}</th>
                  <th style="width: 150px">{{ 'ORGANIZATION.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-branch>
                <tr>
                  <td class="font-mono text-sm">{{ branch.code }}</td>
                  <td class="font-semibold">{{ branch.nameAr }}</td>
                  <td>{{ branch.business?.nameAr || branch.business?.name }}</td>
                  <td>{{ branch.region || '-' }}</td>
                  <td class="text-center">{{ branch.stations?.length || 0 }}</td>
                  <td>
                    <span
                      [class]="
                        'px-2 py-1 rounded text-xs font-semibold ' +
                        (branch.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800')
                      "
                    >
                      {{ branch.isActive ? ('ORGANIZATION.ACTIVE' | translate) : ('ORGANIZATION.INACTIVE' | translate) }}
                    </span>
                  </td>
                  <td>
                    <div class="flex gap-2">
                      <p-button
                        icon="pi pi-eye"
                        styleClass="p-button-text p-button-sm"
                        (click)="viewBranch(branch)"
                      ></p-button>
                      <p-button
                        icon="pi pi-pencil"
                        styleClass="p-button-text p-button-sm"
                        (click)="editBranch(branch)"
                      ></p-button>
                    </div>
                  </td>
                </tr>
              </ng-template>
            </p-table>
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
  loading = false;
  loadingBranches = false;
  saving = false;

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
    await Promise.all([this.loadBusinesses(), this.loadBranches()]);
  }

  async loadBusinesses() {
    this.loading = true;
    try {
      // Use companiesFindAll (aliased to businessesFindAll for backward compatibility)
      this.businesses = await this.trpc.client.organization.companiesFindAll.query();
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async loadBranches() {
    this.loadingBranches = true;
    try {
      const input: any = {};
      if (this.selectedBusiness) {
        input.businessId = this.selectedBusiness;
      }
      this.branches = await this.trpc.client.organization.branchesFindAll.query(input);
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loadingBranches = false;
      this.cdr.detectChanges();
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
      await this.loadBusinesses();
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
      await this.loadBranches();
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

