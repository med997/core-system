import { Component, OnInit, ChangeDetectorRef, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { ContextService } from '../../../../core/services/context.service';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-warehouses-list',
  standalone: true,
  imports: [
    CommonModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    ToastModule,
    ConfirmDialogModule,
    TranslateModule,
    FormsModule,
    ScreenInfoDialogComponent,
    BaseTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="space-y-8 animate-fade-in">

      <app-base-table #baseTable [config]="tableConfig"></app-base-table>

      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="(currentWarehouse.id ? 'INVENTORY.WAREHOUSES.EDIT_WAREHOUSE' : 'INVENTORY.WAREHOUSES.NEW_WAREHOUSE') | translate"
        [modal]="true"
        [style]="{width: '500px'}">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.WAREHOUSES.FORM.CODE' | translate }} *</label>
            <input type="text" pInputText [(ngModel)]="currentWarehouse.code" class="w-full" />
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.WAREHOUSES.FORM.NAME' | translate }} *</label>
            <input type="text" pInputText [(ngModel)]="currentWarehouse.name" class="w-full" />
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.WAREHOUSES.FORM.LOCATION' | translate }}</label>
            <input type="text" pInputText [(ngModel)]="currentWarehouse.location" class="w-full" />
          </div>
        </div>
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
            (onClick)="saveWarehouse()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <p-confirmDialog [style]="{width: '450px'}"></p-confirmDialog>
      <p-toast></p-toast>
    </div>
  `
})
export class WarehousesListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['inventory-warehouses'];
  dialogVisible = false;
  currentWarehouse: any = {};

  tableConfig!: BaseTableConfig;

  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);
  private contextService = inject(ContextService);

  async ngOnInit() {
    // Subscribe to context changes to reload warehouses when business/branch changes
    this.contextService.context$.subscribe(() => {
      this.baseTable?.reload();
    });
    this.initializeTableConfig();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-building',
        title: 'INVENTORY.WAREHOUSES.TITLE',
        subtitle: 'INVENTORY.WAREHOUSES.SUBTITLE',
        addButton: {
          label: 'INVENTORY.WAREHOUSES.NEW_WAREHOUSE',
          handler: () => this.openNew(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'code',
          header: 'INVENTORY.WAREHOUSES.TABLE.CODE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'name',
          header: 'INVENTORY.WAREHOUSES.TABLE.NAME',
          type: 'text',
          sortable: true,
        },
        {
          field: 'location',
          header: 'INVENTORY.WAREHOUSES.TABLE.LOCATION',
          type: 'text',
          sortable: false,
        },
        {
          field: 'type',
          header: 'INVENTORY.WAREHOUSES.TABLE.TYPE',
          type: 'text',
          sortable: false,
        },
        {
          field: 'isActive',
          header: 'INVENTORY.WAREHOUSES.TABLE.STATUS',
          type: 'tag',
          sortable: true,
          tagValueKey: (value: any) => value ? 'INVENTORY.WAREHOUSES.STATUS.ACTIVE' : 'INVENTORY.WAREHOUSES.STATUS.INACTIVE',
          tagSeverity: (value: any) => value ? 'success' : 'danger',
        },
      ],
      filters: [
        {
          field: 'search',
          type: 'text',
          label: 'INVENTORY.WAREHOUSES.SEARCH',
          placeholder: 'INVENTORY.WAREHOUSES.SEARCH_PLACEHOLDER',
        },
      ],
      actions: [
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'COMMON.EDIT',
          handler: (row: any) => this.editWarehouse(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'COMMON.DELETE',
          handler: (row: any) => this.deleteWarehouse(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const businessId = this.contextService.getCurrentBusinessId();
          const branchId = this.contextService.getCurrentBranchId();
          
          const queryParams: any = {
            ...(branchId ? { branchId } : {}),
            search: params.search || undefined,
            page: params.page || 1,
            limit: params.limit || 20,
          };
          const result = await this.trpc.client.inventory.warehouses.findAll.query(queryParams);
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
          console.error('Error loading warehouses:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.WAREHOUSES.ERROR.LOAD_TITLE'),
            detail: this.translate.instant('INVENTORY.WAREHOUSES.ERROR.LOAD_MSG'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'INVENTORY.WAREHOUSES.NO_DATA',
    };
    this.cdr.detectChanges();
  }

  openNew() {
    this.currentWarehouse = { isActive: true };
    this.dialogVisible = true;
  }

  editWarehouse(warehouse: any) {
    this.currentWarehouse = { ...warehouse };
    this.dialogVisible = true;
  }

  async saveWarehouse() {
    try {
      const businessId = this.contextService.getCurrentBusinessId();
      const branchId = this.contextService.getCurrentBranchId();
      
      if (this.currentWarehouse.id) {
        await this.trpc.client.inventory.warehouses.update.mutate({
          id: this.currentWarehouse.id,
          data: this.currentWarehouse,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('INVENTORY.WAREHOUSES.SUCCESS.UPDATED_TITLE'),
          detail: this.translate.instant('INVENTORY.WAREHOUSES.SUCCESS.UPDATED_MSG'),
        });
      } else {
        // Set businessId and branchId from context when creating
        await this.trpc.client.inventory.warehouses.create.mutate({
          ...this.currentWarehouse,
          businessId: businessId || undefined,
          branchId: branchId || undefined,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('INVENTORY.WAREHOUSES.SUCCESS.CREATED_TITLE'),
          detail: this.translate.instant('INVENTORY.WAREHOUSES.SUCCESS.CREATED_MSG'),
        });
      }
      this.dialogVisible = false;
      this.baseTable?.reload();
    } catch (error) {
      console.error('Error saving warehouse:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.WAREHOUSES.ERROR.SAVE_TITLE'),
        detail: this.translate.instant('INVENTORY.WAREHOUSES.ERROR.SAVE_MSG'),
      });
    }
  }

  deleteWarehouse(warehouse: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('INVENTORY.WAREHOUSES.CONFIRM.MESSAGE', { name: warehouse.name }),
      header: this.translate.instant('INVENTORY.WAREHOUSES.CONFIRM.HEADER'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.inventory.warehouses.remove.mutate({ id: warehouse.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('INVENTORY.WAREHOUSES.SUCCESS.DELETED_TITLE'),
            detail: this.translate.instant('INVENTORY.WAREHOUSES.SUCCESS.DELETED_MSG'),
          });
          this.baseTable?.reload();
        } catch (error) {
          console.error('Error deleting warehouse:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.WAREHOUSES.ERROR.DELETE_TITLE'),
            detail: this.translate.instant('INVENTORY.WAREHOUSES.ERROR.DELETE_MSG'),
          });
        }
      },
    });
  }
}

