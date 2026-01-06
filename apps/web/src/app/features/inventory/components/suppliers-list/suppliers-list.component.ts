import { Component, OnInit, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { RatingModule } from 'primeng/rating';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-suppliers-list',
  standalone: true,
  imports: [
    CommonModule,
    DialogModule,
    ButtonModule,
    RatingModule,
    ToastModule,
    ConfirmDialogModule,
    InputTextModule,
    TextareaModule,
    InputNumberModule,
    TranslateModule,
    FormsModule,
    ScreenInfoDialogComponent,
    BaseTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="space-y-8 animate-fade-in">
      <app-base-table #baseTable [config]="tableConfig"></app-base-table>

      <!-- Supplier Dialog -->
      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="(currentSupplier.id ? 'INVENTORY.SUPPLIERS.EDIT_SUPPLIER' : 'INVENTORY.SUPPLIERS.NEW_SUPPLIER') | translate"
        [modal]="true"
        [style]="{width: '600px'}">
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.SUPPLIERS.FORM.CODE' | translate }} *</label>
              <input type="text" pInputText [(ngModel)]="currentSupplier.code" class="w-full" />
            </div>
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.SUPPLIERS.FORM.NAME' | translate }} *</label>
              <input type="text" pInputText [(ngModel)]="currentSupplier.name" class="w-full" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.SUPPLIERS.FORM.PHONE' | translate }}</label>
              <input type="text" pInputText [(ngModel)]="currentSupplier.phone" class="w-full" />
            </div>
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.SUPPLIERS.FORM.MOBILE' | translate }}</label>
              <input type="text" pInputText [(ngModel)]="currentSupplier.mobile" class="w-full" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.SUPPLIERS.FORM.EMAIL' | translate }}</label>
            <input type="email" pInputText [(ngModel)]="currentSupplier.email" class="w-full" />
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.SUPPLIERS.FORM.ADDRESS' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="currentSupplier.address" rows="2" class="w-full"></textarea>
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
            (onClick)="saveSupplier()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <!-- View Supplier Dialog -->
      <p-dialog 
        [(visible)]="viewDialogVisible" 
        [header]="'INVENTORY.SUPPLIERS.VIEW_SUPPLIER' | translate"
        [modal]="true"
        [style]="{width: '800px'}">
        <div class="space-y-4" *ngIf="selectedSupplier">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.SUPPLIERS.TABLE.CODE' | translate }}</label>
              <p class="font-mono text-sm">{{ selectedSupplier.code }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.SUPPLIERS.TABLE.NAME' | translate }}</label>
              <p class="font-bold">{{ selectedSupplier.name }}</p>
            </div>
          </div>
          
          <div *ngIf="selectedSupplier.purchaseOrders && selectedSupplier.purchaseOrders.length > 0">
            <label class="text-sm font-medium text-surface-500 mb-2 block">{{ 'INVENTORY.SUPPLIERS.ORDERS' | translate }}</label>
            <div class="border rounded-lg overflow-hidden">
              <table class="w-full text-sm">
                <thead class="bg-surface-50">
                  <tr>
                    <th class="p-2 text-left">{{ 'INVENTORY.PURCHASE_ORDERS.TABLE.NUMBER' | translate }}</th>
                    <th class="p-2 text-left">{{ 'INVENTORY.PURCHASE_ORDERS.TABLE.DATE' | translate }}</th>
                    <th class="p-2 text-right">{{ 'INVENTORY.PURCHASE_ORDERS.TABLE.TOTAL' | translate }}</th>
                    <th class="p-2 text-left">{{ 'INVENTORY.PURCHASE_ORDERS.TABLE.STATUS' | translate }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let order of selectedSupplier.purchaseOrders" class="border-t">
                    <td class="p-2 font-mono text-xs">{{ order.orderNumber }}</td>
                    <td class="p-2">{{ order.orderDate | date:'short' }}</td>
                    <td class="p-2 text-right">{{ order.totalAmount | number:'1.2-2' }} YER</td>
                    <td class="p-2">{{ order.status }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </p-dialog>

      <p-confirmDialog [style]="{width: '450px'}"></p-confirmDialog>
      <p-toast></p-toast>
    </div>
  `
})
export class SuppliersListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['inventory-suppliers'];
  dialogVisible = false;
  viewDialogVisible = false;
  currentSupplier: any = {};
  selectedSupplier: any = null;

  tableConfig!: BaseTableConfig;

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    this.initializeTableConfig();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-users',
        title: 'INVENTORY.SUPPLIERS.TITLE',
        subtitle: 'INVENTORY.SUPPLIERS.SUBTITLE',
        addButton: {
          label: 'INVENTORY.SUPPLIERS.NEW_SUPPLIER',
          handler: () => this.openNew(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'code',
          header: 'INVENTORY.SUPPLIERS.TABLE.CODE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'name',
          header: 'INVENTORY.SUPPLIERS.TABLE.NAME',
          type: 'text',
          sortable: true,
        },
        {
          field: 'contact',
          header: 'INVENTORY.SUPPLIERS.TABLE.CONTACT',
          type: 'custom',
          sortable: false,
          template: (row: any, field: string) => row.phone || row.mobile || '-',
        },
        {
          field: 'rating',
          header: 'INVENTORY.SUPPLIERS.TABLE.RATING',
          type: 'number',
          sortable: true,
        },
        {
          field: 'status',
          header: 'INVENTORY.SUPPLIERS.TABLE.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              active: 'success',
              inactive: 'secondary',
            };
            return map[value] || 'secondary';
          },
        },
      ],
      filters: [
        {
          field: 'search',
          type: 'text',
          label: 'INVENTORY.SUPPLIERS.SEARCH',
          placeholder: 'INVENTORY.SUPPLIERS.SEARCH_PLACEHOLDER',
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'COMMON.VIEW',
          handler: (row: any) => this.viewSupplier(row),
        },
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'COMMON.EDIT',
          handler: (row: any) => this.editSupplier(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'COMMON.DELETE',
          handler: (row: any) => this.deleteSupplier(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {
            search: params.search || undefined,
            page: params.page || 1,
            limit: params.limit || 20,
          };
          const result = await this.trpc.client.inventory.suppliers.findAll.query(queryParams);
          // API might return { suppliers } or array
          if (Array.isArray(result)) {
            return {
              items: result || [],
              total: result?.length || 0,
            };
          }
          return {
            items: result?.suppliers || result || [],
            total: result?.pagination?.total || result?.suppliers?.length || 0,
          };
        } catch (error) {
          console.error('Error loading suppliers:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.SUPPLIERS.ERROR.LOAD_TITLE'),
            detail: this.translate.instant('INVENTORY.SUPPLIERS.ERROR.LOAD_MSG'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'INVENTORY.SUPPLIERS.NO_DATA',
    };
    this.cdr.detectChanges();
  }

  openNew() {
    this.currentSupplier = { status: 'active', currency: 'YER' };
    this.dialogVisible = true;
  }

  editSupplier(supplier: any) {
    this.currentSupplier = { ...supplier };
    this.dialogVisible = true;
  }

  async viewSupplier(supplier: any) {
    try {
      const result = await this.trpc.client.inventory.suppliers.findOne.query({ id: supplier.id });
      this.selectedSupplier = result;
      this.viewDialogVisible = true;
    } catch (error) {
      console.error('Error loading supplier details:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.SUPPLIERS.ERROR.LOAD_DETAILS_TITLE'),
        detail: this.translate.instant('INVENTORY.SUPPLIERS.ERROR.LOAD_DETAILS_MSG'),
      });
    }
  }

  async saveSupplier() {
    try {
      if (this.currentSupplier.id) {
        await this.trpc.client.inventory.suppliers.update.mutate({
          id: this.currentSupplier.id,
          data: this.currentSupplier,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('INVENTORY.SUPPLIERS.SUCCESS.UPDATED_TITLE'),
          detail: this.translate.instant('INVENTORY.SUPPLIERS.SUCCESS.UPDATED_MSG'),
        });
      } else {
        await this.trpc.client.inventory.suppliers.create.mutate(this.currentSupplier);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('INVENTORY.SUPPLIERS.SUCCESS.CREATED_TITLE'),
          detail: this.translate.instant('INVENTORY.SUPPLIERS.SUCCESS.CREATED_MSG'),
        });
      }
      this.dialogVisible = false;
      this.baseTable?.reload();
    } catch (error) {
      console.error('Error saving supplier:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.SUPPLIERS.ERROR.SAVE_TITLE'),
        detail: this.translate.instant('INVENTORY.SUPPLIERS.ERROR.SAVE_MSG'),
      });
    }
  }

  deleteSupplier(supplier: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('INVENTORY.SUPPLIERS.CONFIRM.MESSAGE', { name: supplier.name }),
      header: this.translate.instant('INVENTORY.SUPPLIERS.CONFIRM.HEADER'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.inventory.suppliers.remove.mutate({ id: supplier.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('INVENTORY.SUPPLIERS.SUCCESS.DELETED_TITLE'),
            detail: this.translate.instant('INVENTORY.SUPPLIERS.SUCCESS.DELETED_MSG'),
          });
          this.baseTable?.reload();
        } catch (error) {
          console.error('Error deleting supplier:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.SUPPLIERS.ERROR.DELETE_TITLE'),
            detail: this.translate.instant('INVENTORY.SUPPLIERS.ERROR.DELETE_MSG'),
          });
        }
      },
    });
  }
}

