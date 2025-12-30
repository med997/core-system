import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { TabsModule } from 'primeng/tabs';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-business-settings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    InputTextModule,
    TextareaModule,
    ButtonModule,
    ToastModule,
    TabsModule,
    TranslateModule,
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">{{ 'ORGANIZATION.BUSINESS_SETTINGS.TITLE' | translate }}</h2>
        <p-button
          [label]="'COMMON.SAVE' | translate"
          icon="pi pi-save"
          (click)="saveSettings()"
          [loading]="saving"
        ></p-button>
      </div>

      <p-tabs value="0">
        <p-tablist>
          <p-tab value="0">{{ 'ORGANIZATION.BUSINESS_SETTINGS.GENERAL' | translate }}</p-tab>
          <p-tab value="1">{{ 'ORGANIZATION.BUSINESS_SETTINGS.ACCOUNTING' | translate }}</p-tab>
          <p-tab value="2">{{ 'ORGANIZATION.BUSINESS_SETTINGS.BILLING' | translate }}</p-tab>
          <p-tab value="3">{{ 'ORGANIZATION.BUSINESS_SETTINGS.NOTIFICATIONS' | translate }}</p-tab>
          <p-tab value="4">{{ 'ORGANIZATION.BUSINESS_SETTINGS.ADVANCED' | translate }}</p-tab>
        </p-tablist>
        <p-tabpanels>
          <!-- General Settings -->
          <p-tabpanel value="0">
            <p-card>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="flex flex-col">
                <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.BUSINESS_SETTINGS.COMPANY_NAME' | translate }}</label>
                <input pInputText [(ngModel)]="business.name" class="w-full" />
              </div>

              <div class="flex flex-col">
                <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.BUSINESS_SETTINGS.EMAIL' | translate }}</label>
                <input pInputText type="email" [(ngModel)]="business.email" class="w-full" />
              </div>

              <div class="flex flex-col">
                <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.BUSINESS_SETTINGS.PHONE' | translate }}</label>
                <input pInputText [(ngModel)]="business.phone" class="w-full" />
              </div>

              <div class="flex flex-col">
                <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.BUSINESS_SETTINGS.TAX_NUMBER' | translate }}</label>
                <input pInputText [(ngModel)]="business.taxNumber" class="w-full" />
              </div>

              <div class="flex flex-col md:col-span-2">
                <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.BUSINESS_SETTINGS.ADDRESS' | translate }}</label>
                <textarea pInputTextarea [(ngModel)]="business.address" rows="3" class="w-full"></textarea>
              </div>
            </div>
          </p-card>
          </p-tabpanel>

          <!-- Accounting Settings -->
          <p-tabpanel value="1">
            <p-card>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="flex flex-col">
                <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.BUSINESS_SETTINGS.FISCAL_YEAR_START' | translate }}</label>
                <input
                  pInputText
                  type="date"
                  [(ngModel)]="settings.accounting.fiscalYearStart"
                  class="w-full"
                />
              </div>

              <div class="flex flex-col">
                <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.BUSINESS_SETTINGS.CURRENCY' | translate }}</label>
                <input pInputText [(ngModel)]="settings.accounting.currency" class="w-full" placeholder="YER" />
              </div>

              <div class="flex flex-col">
                <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.BUSINESS_SETTINGS.DECIMAL_PLACES' | translate }}</label>
                <input
                  pInputText
                  type="number"
                  [(ngModel)]="settings.accounting.decimalPlaces"
                  min="0"
                  max="4"
                  class="w-full"
                />
              </div>

              <div class="flex flex-col">
                <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.BUSINESS_SETTINGS.AUTO_POST_JOURNAL' | translate }}</label>
                <input
                  pInputText
                  type="checkbox"
                  [(ngModel)]="settings.accounting.autoPostJournal"
                  class="w-4 h-4"
                />
              </div>
            </div>
          </p-card>
          </p-tabpanel>

          <!-- Billing Settings -->
          <p-tabpanel value="2">
            <p-card>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="flex flex-col">
                <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.BUSINESS_SETTINGS.DEFAULT_PAYMENT_TERMS' | translate }}</label>
                <input
                  pInputText
                  type="number"
                  [(ngModel)]="settings.billing.defaultPaymentTerms"
                  class="w-full"
                  placeholder="30"
                />
              </div>

              <div class="flex flex-col">
                <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.BUSINESS_SETTINGS.INVOICE_PREFIX' | translate }}</label>
                <input pInputText [(ngModel)]="settings.billing.invoicePrefix" class="w-full" placeholder="INV" />
              </div>

              <div class="flex flex-col">
                <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.BUSINESS_SETTINGS.TAX_RATE' | translate }}</label>
                <input
                  pInputText
                  type="number"
                  [(ngModel)]="settings.billing.taxRate"
                  min="0"
                  max="100"
                  step="0.01"
                  class="w-full"
                  placeholder="5"
                />
              </div>
            </div>
          </p-card>
          </p-tabpanel>

          <!-- Notifications Settings -->
          <p-tabpanel value="3">
            <p-card>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="flex flex-col">
                <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.BUSINESS_SETTINGS.EMAIL_NOTIFICATIONS' | translate }}</label>
                <input
                  pInputText
                  type="checkbox"
                  [(ngModel)]="settings.notifications.emailEnabled"
                  class="w-4 h-4"
                />
              </div>

              <div class="flex flex-col">
                <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.BUSINESS_SETTINGS.SMS_NOTIFICATIONS' | translate }}</label>
                <input
                  pInputText
                  type="checkbox"
                  [(ngModel)]="settings.notifications.smsEnabled"
                  class="w-4 h-4"
                />
              </div>

              <div class="flex flex-col">
                <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.BUSINESS_SETTINGS.NOTIFICATION_EMAIL' | translate }}</label>
                <input
                  pInputText
                  type="email"
                  [(ngModel)]="settings.notifications.notificationEmail"
                  class="w-full"
                />
              </div>
            </div>
          </p-card>
          </p-tabpanel>

          <!-- Advanced Settings -->
          <p-tabpanel value="4">
            <p-card>
            <div class="space-y-4">
              <div class="flex flex-col">
                <label class="mb-2 text-sm font-medium">{{ 'ORGANIZATION.BUSINESS_SETTINGS.SETTINGS_JSON' | translate }}</label>
                <textarea
                  pInputTextarea
                  [(ngModel)]="settingsJson"
                  rows="10"
                  class="w-full font-mono text-sm"
                  [placeholder]="'ORGANIZATION.BUSINESS_SETTINGS.JSON_PLACEHOLDER' | translate"
                ></textarea>
                <p class="text-xs text-gray-500 mt-2">{{ 'ORGANIZATION.BUSINESS_SETTINGS.JSON_HELP' | translate }}</p>
              </div>
            </div>
          </p-card>
          </p-tabpanel>
        </p-tabpanels>
      </p-tabs>
    </div>
  `,
})
export class BusinessSettingsComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);

  loading = false;
  saving = false;

  business: any = {
    name: '',
    email: '',
    phone: '',
    address: '',
    taxNumber: '',
  };

  settings: any = {
    accounting: {
      fiscalYearStart: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
      currency: 'YER',
      decimalPlaces: 2,
      autoPostJournal: false,
    },
    billing: {
      defaultPaymentTerms: 30,
      invoicePrefix: 'INV',
      taxRate: 5,
    },
    notifications: {
      emailEnabled: true,
      smsEnabled: false,
      notificationEmail: '',
    },
  };

  settingsJson = '';

  async ngOnInit() {
    await this.loadBusiness();
    await this.loadSettings();
  }

  async loadBusiness() {
    this.loading = true;
    try {
      const business = await this.trpc.client.organizations.findMyBusiness.query();
      if (business) {
        this.business = {
          name: business.name || '',
          email: business.email || '',
          phone: business.phone || '',
          address: business.address || '',
          taxNumber: (business as any).taxNumber || '',
        };
      }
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

  async loadSettings() {
    try {
      const result = await this.trpc.client.organizations.getBusinessSettings.query({});
      if (result.settings) {
        // Merge with default settings
        this.settings = {
          ...this.settings,
          ...result.settings,
        };
        this.settingsJson = JSON.stringify(result.settings, null, 2);
      }
    } catch (error: any) {
      console.error('Failed to load settings:', error);
    }
  }

  async saveSettings() {
    this.saving = true;
    try {
      // Update business info
      await this.trpc.client.organizations.updateMyBusiness.mutate({
        name: this.business.name,
        email: this.business.email,
        phone: this.business.phone,
        address: this.business.address,
        taxNumber: this.business.taxNumber,
      });

      // Update settings
      await this.trpc.client.organizations.updateBusinessSettings.mutate({
        settings: this.settings,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('ORGANIZATION.BUSINESS_SETTINGS.SAVED'),
      });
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
}

