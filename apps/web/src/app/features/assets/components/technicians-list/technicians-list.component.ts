import { Component, OnInit, ChangeDetectorRef, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-technicians-list',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    InputTextModule,
    TranslateModule,
    FormsModule,
    ScreenInfoDialogComponent,
    BaseTableComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="space-y-8 animate-fade-in">

      <app-base-table #baseTable [config]="tableConfig"></app-base-table>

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
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['assets-technicians'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  dialogVisible = false;
  currentTechnician: any = {};

  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    this.initializeTableConfig();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-user',
        title: 'ASSETS.TECHNICIANS.TITLE',
        subtitle: 'ASSETS.TECHNICIANS.SUBTITLE',
        addButton: {
          label: 'ASSETS.TECHNICIANS.NEW_TECHNICIAN',
          handler: () => this.openNew(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'code',
          header: 'ASSETS.TECHNICIANS.TECHNICIAN_CODE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'name',
          header: 'ASSETS.TECHNICIANS.NAME',
          type: 'text',
          sortable: true,
        },
      ],
      filters: [
        {
          field: 'search',
          type: 'text',
          label: 'ASSETS.TECHNICIANS.SEARCH',
          placeholder: 'ASSETS.TECHNICIANS.SEARCH_PLACEHOLDER',
        },
      ],
      actions: [
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'COMMON.EDIT',
          handler: (row: any) => this.editTechnician(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'COMMON.DELETE',
          handler: (row: any) => this.deleteTechnician(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {
            search: params.search || undefined,
            page: params.page || 1,
            limit: params.limit || 20,
          };
          const result: any = await this.trpc.client.assets.technicians.findAll.query(queryParams);
          // API might return array or { items, total }
          if (Array.isArray(result)) {
            return {
              items: result || [],
              total: result?.length || 0,
            };
          }
          return {
            items: result?.items || result || [],
            total: result?.total || result?.length || 0,
          };
        } catch (error) {
          console.error('Error loading technicians:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ERROR'),
            detail: 'Failed to load technicians',
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'ASSETS.TECHNICIANS.NO_DATA',
    };
    this.cdr.detectChanges();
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
      this.baseTable?.reload();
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
        this.baseTable?.reload();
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

