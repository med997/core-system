import { Component, OnInit, ChangeDetectorRef, inject, ViewChild } from '@angular/core';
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
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-contractors-list',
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
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['assets-contractors'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  dialogVisible = false;
  currentContractor: any = {};

  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    this.initializeTableConfig();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-users',
        title: 'ASSETS.CONTRACTORS.TITLE',
        subtitle: 'ASSETS.CONTRACTORS.SUBTITLE',
        addButton: {
          label: 'ASSETS.CONTRACTORS.NEW_CONTRACTOR',
          handler: () => this.openNew(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'contractorCode',
          header: 'ASSETS.CONTRACTORS.CONTRACTOR_CODE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'name',
          header: 'ASSETS.CONTRACTORS.NAME',
          type: 'text',
          sortable: true,
        },
        {
          field: 'contactPerson',
          header: 'ASSETS.CONTRACTORS.CONTACT_PERSON',
          type: 'text',
          sortable: false,
        },
        {
          field: 'status',
          header: 'ASSETS.CONTRACTORS.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => value === 'active' ? 'success' : 'secondary',
        },
      ],
      filters: [
        {
          field: 'search',
          type: 'text',
          label: 'ASSETS.CONTRACTORS.SEARCH',
          placeholder: 'ASSETS.CONTRACTORS.SEARCH_PLACEHOLDER',
        },
      ],
      actions: [
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'COMMON.EDIT',
          handler: (row: any) => this.editContractor(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'COMMON.DELETE',
          handler: (row: any) => this.deleteContractor(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {
            search: params.search || undefined,
            page: params.page || 1,
            limit: params.limit || 20,
          };
          const result: any = await this.trpc.client.assets.contractors.findAll.query(queryParams);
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
          console.error('Error loading contractors:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ERROR'),
            detail: 'Failed to load contractors',
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'ASSETS.CONTRACTORS.NO_DATA',
    };
    this.cdr.detectChanges();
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
      this.baseTable?.reload();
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
        this.baseTable?.reload();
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

