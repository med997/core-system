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
  selector: 'app-technicians-list',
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
              <i class="pi pi-user text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'ASSETS.TECHNICIANS.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'ASSETS.TECHNICIANS.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'ASSETS.TECHNICIANS.NEW_TECHNICIAN' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="technicians" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'ASSETS.TECHNICIANS.TECHNICIAN_CODE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'ASSETS.TECHNICIANS.NAME' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'COMMON.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-technician>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4 font-mono text-sm">{{ technician.code }}</td>
              <td class="p-4">{{ technician.name }}</td>
              <td class="p-4 text-end">
                <button 
                  (click)="editTechnician(technician)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-pencil"></i>
                </button>
                <button 
                  (click)="deleteTechnician(technician)" 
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
        [header]="(currentTechnician.id ? 'ASSETS.TECHNICIANS.EDIT_TECHNICIAN' : 'ASSETS.TECHNICIANS.NEW_TECHNICIAN') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '800px' }">
        <form (ngSubmit)="saveTechnician()">
          <div class="space-y-6">
            <!-- Basic Information Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'ASSETS.TECHNICIANS.BASIC_INFO' | translate }}
              </h3>
              <div class="space-y-4">
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'ASSETS.TECHNICIANS.TECHNICIAN_CODE' | translate }} *
                    </label>
                    <input 
                      type="text" 
                      pInputText 
                      [(ngModel)]="currentTechnician.code" 
                      [name]="'code'"
                      class="w-full" 
                      required
                      [placeholder]="'ASSETS.TECHNICIANS.CODE_PLACEHOLDER' | translate"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'ASSETS.TECHNICIANS.NAME' | translate }} *
                    </label>
                    <input 
                      type="text" 
                      pInputText 
                      [(ngModel)]="currentTechnician.name" 
                      [name]="'name'"
                      class="w-full" 
                      required
                      [placeholder]="'ASSETS.TECHNICIANS.NAME_PLACEHOLDER' | translate"
                    />
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'ASSETS.TECHNICIANS.PHONE' | translate }}
                    </label>
                    <input 
                      type="text" 
                      pInputText 
                      [(ngModel)]="currentTechnician.phone" 
                      [name]="'phone'"
                      class="w-full" 
                      [placeholder]="'ASSETS.TECHNICIANS.PHONE_PLACEHOLDER' | translate"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'ASSETS.TECHNICIANS.EMAIL' | translate }}
                    </label>
                    <input 
                      type="email" 
                      pInputText 
                      [(ngModel)]="currentTechnician.email" 
                      [name]="'email'"
                      class="w-full" 
                      [placeholder]="'ASSETS.TECHNICIANS.EMAIL_PLACEHOLDER' | translate"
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
            (onClick)="saveTechnician()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <p-toast></p-toast>
    </div>
  `
})
export class TechniciansListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['assets-technicians'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  technicians: any[] = [];
  loading = false;
  dialogVisible = false;
  currentTechnician: any = {};

  async ngOnInit() {
    await this.loadTechnicians();
  }

  async loadTechnicians() {
    try {
      this.loading = true;
      const result = await this.trpc.client.assets.technicians.findAll.query({});
      this.technicians = result || [];
    } catch (error) {
      console.error('Error loading technicians:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: 'Failed to load technicians',
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  openNew() {
    this.currentTechnician = {};
    this.dialogVisible = true;
  }

  editTechnician(technician: any) {
    this.currentTechnician = { ...technician };
    this.dialogVisible = true;
  }

  async saveTechnician() {
    try {
      if (this.currentTechnician.id) {
        await this.trpc.client.assets.technicians.update.mutate(this.currentTechnician);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('SUCCESS'),
          detail: 'Technician updated',
        });
      } else {
        await this.trpc.client.assets.technicians.create.mutate(this.currentTechnician);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('SUCCESS'),
          detail: 'Technician created',
        });
      }
      this.dialogVisible = false;
      await this.loadTechnicians();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message || 'Failed to save technician',
      });
    }
  }

  async deleteTechnician(technician: any) {
    if (confirm('Are you sure you want to delete this technician?')) {
      try {
        await this.trpc.client.assets.technicians.delete.mutate({ id: technician.id });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('SUCCESS'),
          detail: 'Technician deleted',
        });
        await this.loadTechnicians();
      } catch (error: any) {
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('ERROR'),
          detail: error.message || 'Failed to delete technician',
        });
      }
    }
  }
}

