import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-contractors-list',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    InputTextModule,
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
              <i class="pi pi-users text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'ASSETS.CONTRACTORS.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'ASSETS.CONTRACTORS.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'ASSETS.CONTRACTORS.NEW_CONTRACTOR' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="contractors" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'ASSETS.CONTRACTORS.CONTRACTOR_CODE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'ASSETS.CONTRACTORS.NAME' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'ASSETS.CONTRACTORS.CONTACT_PERSON' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'ASSETS.CONTRACTORS.STATUS' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'COMMON.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-contractor>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4 font-mono text-sm">{{ contractor.contractorCode || '-' }}</td>
              <td class="p-4">{{ contractor.name }}</td>
              <td class="p-4">{{ contractor.contactPerson || '-' }}</td>
              <td class="p-4">{{ contractor.status || 'active' }}</td>
              <td class="p-4 text-end">
                <button 
                  (click)="editContractor(contractor)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-pencil"></i>
                </button>
                <button 
                  (click)="deleteContractor(contractor)" 
                  class="p-2 text-surface-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-trash"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="(currentContractor.id ? 'ASSETS.CONTRACTORS.EDIT_CONTRACTOR' : 'ASSETS.CONTRACTORS.NEW_CONTRACTOR') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '800px' }">
        <form (ngSubmit)="saveContractor()">
          <div class="space-y-6">
            <!-- Basic Information Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'ASSETS.CONTRACTORS.BASIC_INFO' | translate }}
              </h3>
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'ASSETS.CONTRACTORS.NAME' | translate }} *
                  </label>
                  <input 
                    type="text" 
                    pInputText 
                    [(ngModel)]="currentContractor.name" 
                    [name]="'name'"
                    class="w-full" 
                    required
                    [placeholder]="'ASSETS.CONTRACTORS.NAME_PLACEHOLDER' | translate"
                  />
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'ASSETS.CONTRACTORS.CONTRACTOR_CODE' | translate }}
                    </label>
                    <input 
                      type="text" 
                      pInputText 
                      [(ngModel)]="currentContractor.contractorCode" 
                      [name]="'contractorCode'"
                      class="w-full" 
                      [placeholder]="'ASSETS.CONTRACTORS.CODE_PLACEHOLDER' | translate"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'ASSETS.CONTRACTORS.CONTACT_PERSON' | translate }}
                    </label>
                    <input 
                      type="text" 
                      pInputText 
                      [(ngModel)]="currentContractor.contactPerson" 
                      [name]="'contactPerson'"
                      class="w-full" 
                      [placeholder]="'ASSETS.CONTRACTORS.CONTACT_PERSON_PLACEHOLDER' | translate"
                    />
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'ASSETS.CONTRACTORS.PHONE' | translate }}
                    </label>
                    <input 
                      type="text" 
                      pInputText 
                      [(ngModel)]="currentContractor.phone" 
                      [name]="'phone'"
                      class="w-full" 
                      [placeholder]="'ASSETS.CONTRACTORS.PHONE_PLACEHOLDER' | translate"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'ASSETS.CONTRACTORS.TAX_NUMBER' | translate }}
                    </label>
                    <input 
                      type="text" 
                      pInputText 
                      [(ngModel)]="currentContractor.taxNumber" 
                      [name]="'taxNumber'"
                      class="w-full" 
                      [placeholder]="'ASSETS.CONTRACTORS.TAX_NUMBER_PLACEHOLDER' | translate"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
        <ng-template pTemplate="footer">
          <p-button 
            [label]="'COMMON.CANCEL' | translate" 
            icon="pi pi-times" 
            (onClick)="dialogVisible = false" 
            [text]="true">
          </p-button>
          <p-button 
            [label]="'COMMON.SAVE' | translate" 
            icon="pi pi-check" 
            (onClick)="saveContractor()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <p-toast></p-toast>
    </div>
  `
})
export class ContractorsListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['assets-contractors'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  contractors: any[] = [];
  loading = false;
  dialogVisible = false;
  currentContractor: any = {};

  async ngOnInit() {
    await this.loadContractors();
  }

  async loadContractors() {
    try {
      this.loading = true;
      const result = await this.trpc.client.assets.contractors.findAll.query({});
      this.contractors = result || [];
    } catch (error) {
      console.error('Error loading contractors:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: 'Failed to load contractors',
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  openNew() {
    this.currentContractor = {};
    this.dialogVisible = true;
  }

  editContractor(contractor: any) {
    this.currentContractor = { ...contractor };
    this.dialogVisible = true;
  }

  async saveContractor() {
    try {
      if (this.currentContractor.id) {
        await this.trpc.client.assets.contractors.update.mutate(this.currentContractor);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('SUCCESS'),
          detail: 'Contractor updated',
        });
      } else {
        await this.trpc.client.assets.contractors.create.mutate(this.currentContractor);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('SUCCESS'),
          detail: 'Contractor created',
        });
      }
      this.dialogVisible = false;
      await this.loadContractors();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message || 'Failed to save contractor',
      });
    }
  }

  async deleteContractor(contractor: any) {
    if (confirm('Are you sure you want to delete this contractor?')) {
      try {
        await this.trpc.client.assets.contractors.delete.mutate({ id: contractor.id });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('SUCCESS'),
          detail: 'Contractor deleted',
        });
        await this.loadContractors();
      } catch (error: any) {
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('ERROR'),
          detail: error.message || 'Failed to delete contractor',
        });
      }
    }
  }
}

