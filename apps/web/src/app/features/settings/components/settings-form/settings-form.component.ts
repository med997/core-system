import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TabsModule } from 'primeng/tabs';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    InputTextModule,
    TextareaModule,
    ButtonModule,
    CardModule,
    TabsModule,
    ToastModule,
    TranslateModule,
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">{{ 'SETTINGS.TITLE' | translate }}</h2>
        <p-button
          [label]="'COMMON.SAVE_ALL' | translate"
          icon="pi pi-save"
          (click)="saveAllSettings()"
          [loading]="saving"
        ></p-button>
      </div>

      <p-tabs value="0">
        <p-tablist>
          <p-tab value="0">{{ 'SETTINGS.MODULES.GENERAL' | translate }}</p-tab>
          <p-tab value="1">{{ 'SETTINGS.MODULES.ACCOUNTING' | translate }}</p-tab>
          <p-tab value="2">{{ 'SETTINGS.MODULES.ORGANIZATION' | translate }}</p-tab>
          <p-tab value="3">{{ 'SETTINGS.MODULES.NOTIFICATIONS' | translate }}</p-tab>
          <p-tab value="4">{{ 'SETTINGS.ADVANCED' | translate }}</p-tab>
        </p-tablist>
        <p-tabpanels>
          <!-- General Settings -->
          <p-tabpanel value="0">
            <p-card>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="flex flex-col" *ngFor="let setting of generalSettings">
                <label class="mb-2 text-sm font-medium">{{ setting.label }}</label>
                <input
                  pInputText
                  [(ngModel)]="setting.value"
                  [type]="setting.type || 'text'"
                  [placeholder]="setting.placeholder"
                  class="w-full"
                />
                <p class="text-xs text-gray-500 mt-1" *ngIf="setting.description">{{ setting.description }}</p>
              </div>
            </div>
          </p-card>
          </p-tabpanel>

          <!-- Accounting Settings -->
          <p-tabpanel value="1">
            <p-card>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="flex flex-col" *ngFor="let setting of accountingSettings">
                <label class="mb-2 text-sm font-medium">{{ setting.label }}</label>
                <input
                  pInputText
                  [(ngModel)]="setting.value"
                  [type]="setting.type || 'text'"
                  [placeholder]="setting.placeholder"
                  class="w-full"
                />
                <p class="text-xs text-gray-500 mt-1" *ngIf="setting.description">{{ setting.description }}</p>
              </div>
            </div>
          </p-card>
          </p-tabpanel>

          <!-- Organization Settings -->
          <p-tabpanel value="2">
            <p-card>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="flex flex-col" *ngFor="let setting of organizationSettings">
                <label class="mb-2 text-sm font-medium">{{ setting.label }}</label>
                <input
                  pInputText
                  [(ngModel)]="setting.value"
                  [type]="setting.type || 'text'"
                  [placeholder]="setting.placeholder"
                  class="w-full"
                />
                <p class="text-xs text-gray-500 mt-1" *ngIf="setting.description">{{ setting.description }}</p>
              </div>
            </div>
          </p-card>
          </p-tabpanel>

          <!-- Notifications Settings -->
          <p-tabpanel value="3">
            <p-card>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="flex flex-col" *ngFor="let setting of notificationSettings">
                <label class="mb-2 text-sm font-medium">{{ setting.label }}</label>
                <input
                  pInputText
                  [(ngModel)]="setting.value"
                  [type]="setting.type || 'text'"
                  [placeholder]="setting.placeholder"
                  class="w-full"
                />
                <p class="text-xs text-gray-500 mt-1" *ngIf="setting.description">{{ setting.description }}</p>
              </div>
            </div>
          </p-card>
          </p-tabpanel>

          <!-- Advanced Settings (Raw JSON) -->
          <p-tabpanel value="4">
            <p-card>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'SETTINGS.JSON_EDITOR' | translate }}</label>
              <textarea
                pInputTextarea
                [(ngModel)]="settingsJson"
                rows="15"
                class="w-full font-mono text-sm"
                [placeholder]="'SETTINGS.JSON_PLACEHOLDER' | translate"
              ></textarea>
              <p class="text-xs text-gray-500 mt-2">{{ 'SETTINGS.JSON_HELP' | translate }}</p>
            </div>
          </p-card>
          </p-tabpanel>
        </p-tabpanels>
      </p-tabs>
    </div>
  `
})
export class SettingsComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);

  loading = false;
  saving = false;
  settingsJson = '';

  generalSettings: any[] = [
    { key: 'app_name', label: 'Application Name', value: '', type: 'text', placeholder: 'My Application' },
    { key: 'language', label: 'Default Language', value: 'ar', type: 'text', placeholder: 'ar' },
    { key: 'timezone', label: 'Timezone', value: 'Asia/Riyadh', type: 'text', placeholder: 'Asia/Riyadh' },
  ];

  accountingSettings: any[] = [
    { key: 'fiscal_year_start', label: 'Fiscal Year Start', value: '01-01', type: 'text', placeholder: '01-01' },
    { key: 'currency', label: 'Currency', value: 'YER', type: 'text', placeholder: 'YER' },
    { key: 'decimal_places', label: 'Decimal Places', value: '2', type: 'number', placeholder: '2' },
  ];

  organizationSettings: any[] = [
    { key: 'default_station', label: 'Default Station', value: '', type: 'text', placeholder: '' },
    { key: 'auto_assign_station', label: 'Auto Assign Station', value: 'false', type: 'text', placeholder: 'false' },
  ];

  notificationSettings: any[] = [
    { key: 'email_enabled', label: 'Email Notifications', value: 'true', type: 'text', placeholder: 'true' },
    { key: 'sms_enabled', label: 'SMS Notifications', value: 'false', type: 'text', placeholder: 'false' },
    { key: 'notification_email', label: 'Notification Email', value: '', type: 'email', placeholder: 'notifications@example.com' },
  ];

  async ngOnInit() {
    await this.loadSettings();
  }

  async loadSettings() {
    this.loading = true;
    try {
      // Load settings from API
      const settings = await this.trpc.client.settings.findAll.query({});
      const settingsMap = new Map((settings as any[]).map((s: any) => [s.key, s.value]));

      // Update all settings arrays
      [...this.generalSettings, ...this.accountingSettings, ...this.organizationSettings, ...this.notificationSettings].forEach(
        (setting) => {
          if (settingsMap.has(setting.key)) {
            setting.value = settingsMap.get(setting.key);
          }
        }
      );

      // Load JSON
      const allSettings: any = {};
      settings.forEach((s: any) => {
        allSettings[s.key] = s.value;
      });
      this.settingsJson = JSON.stringify(allSettings, null, 2);
    } catch (error: any) {
      console.error('Failed to load settings:', error);
    } finally {
      this.loading = false;
    }
  }

  async saveAllSettings() {
    this.saving = true;
    try {
      const allSettings = [
        ...this.generalSettings,
        ...this.accountingSettings,
        ...this.organizationSettings,
        ...this.notificationSettings,
      ];

      // Save each setting
      for (const setting of allSettings) {
        try {
          await this.trpc.client.settings.update.mutate({
            key: setting.key,
            data: {
              value: setting.value,
              category: this.getCategory(setting.key),
            },
          });
        } catch (error: any) {
          // If setting doesn't exist, create it
          await this.trpc.client.settings.create.mutate({
            key: setting.key,
            value: setting.value,
            category: this.getCategory(setting.key),
          });
        }
      }

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('SETTINGS.MESSAGES.UPDATED'),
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

  private getCategory(key: string): string {
    if (this.generalSettings.find((s) => s.key === key)) return 'general';
    if (this.accountingSettings.find((s) => s.key === key)) return 'accounting';
    if (this.organizationSettings.find((s) => s.key === key)) return 'organization';
    if (this.notificationSettings.find((s) => s.key === key)) return 'notifications';
    return 'general';
  }
}
