import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, TableModule, InputTextModule, ButtonModule, ToastModule, TranslateModule],
  providers: [MessageService],
  template: `
    <div class="card p-4">
      <p-toast></p-toast>
      <h2 class="text-xl font-bold mb-4">{{ 'SETTINGS.TITLE' | translate }}</h2>

      <div class="mb-4">
          <select [(ngModel)]="selectedModule" (change)="loadSettings()" class="p-inputtext p-component w-full md:w-14rem">
              @for (opt of modules; track opt.value) {
                  <option [value]="opt.value">{{ 'SETTINGS.MODULES.' + (opt.value | uppercase) | translate }}</option>
              }
          </select>
      </div>

      <p-table [value]="settings" [editingRowKeys]="editingRowKeys" dataKey="key" editMode="row">
        <ng-template pTemplate="header">
          <tr>
            <th>{{ 'SETTINGS.TABLE.KEY' | translate }}</th>
            <th>{{ 'SETTINGS.TABLE.VALUE' | translate }}</th>
            <th>{{ 'SETTINGS.TABLE.DESC' | translate }}</th>
            <th style="width: 8rem"></th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-setting let-editing="editing" let-ri="rowIndex">
          <tr [pEditableRow]="setting">
            <td>{{ setting.key }}</td>
            <td>
                <p-cellEditor>
                    <ng-template pTemplate="input">
                        <input pInputText type="text" [(ngModel)]="setting.value" required>
                    </ng-template>
                    <ng-template pTemplate="output">
                        {{ setting.value }}
                    </ng-template>
                </p-cellEditor>
            </td>
            <td>{{ setting.description }}</td>
             <td>
                <div class="flex align-items-center justify-content-center gap-2">
                    @if (!editing) {
                        <button pButton pRipple type="button" pInitEditableRow icon="pi pi-pencil" (click)="onRowEditInit(setting)" class="p-button-rounded p-button-text" aria-label="Edit"></button>
                    }
                    @if (editing) {
                        <button pButton pRipple type="button" pSaveEditableRow icon="pi pi-check" (click)="onRowEditSave(setting)" class="p-button-rounded p-button-text p-button-success me-2" aria-label="Save"></button>
                        <button pButton pRipple type="button" pCancelEditableRow icon="pi pi-times" (click)="onRowEditCancel(setting, ri)" class="p-button-rounded p-button-text p-button-danger" aria-label="Cancel"></button>
                    }
                </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </div>
  `
})
export class SettingsComponent implements OnInit {
  private http = inject(HttpClient);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  settings: any[] = [];
  modules = [
      { label: 'General', value: 'general' },
      { label: 'Accounting', value: 'accounting' },
      { label: 'Organization', value: 'organization' }
  ];
  selectedModule = 'general';
  editingRowKeys: { [s: string]: boolean } = {};

  ngOnInit() {
      this.loadSettings();
  }

  loadSettings() {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      this.http.get<any[]>(`/api/settings?module=${this.selectedModule}`).subscribe(data => {
          this.settings = data;
      });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
  onRowEditInit(setting: any) {
      // Intentionally empty
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onRowEditSave(setting: any) {
      if (setting.value !== null) {
          this.http.post('/api/settings', setting).subscribe(() => {
             this.messageService.add({severity:'success', summary: this.translate.instant('SETTINGS.MESSAGES.SUCCESS'), detail: this.translate.instant('SETTINGS.MESSAGES.UPDATED')});
             this.loadSettings();
          });
      }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
  onRowEditCancel(setting: any, index: number) {
      // Logic to revert
  }
}
