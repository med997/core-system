import { Component, OnInit, ChangeDetectorRef, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-work-orders-list',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    InputTextModule,
    InputNumberModule,
    DatePickerModule,
    Select,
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
        [header]="(currentOrder.id ? 'ASSETS.WORK_ORDERS.EDIT_ORDER' : 'ASSETS.WORK_ORDERS.NEW_WORK_ORDER') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '800px' }">
        <form (ngSubmit)="saveOrder()">
          <div class="space-y-6">
            <!-- Basic Information Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'ASSETS.WORK_ORDERS.BASIC_INFO' | translate }}
              </h3>
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'ASSETS.WORK_ORDERS.TITLE' | translate }}
                  </label>
                  <input 
                    type="text" 
                    pInputText 
                    [(ngModel)]="currentOrder.title" 
                    [name]="'title'"
                    class="w-full" 
                    [placeholder]="'ASSETS.WORK_ORDERS.TITLE_PLACEHOLDER' | translate"
                  />
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'ASSETS.WORK_ORDERS.ORDER_TYPE' | translate }}
                    </label>
                    <input 
                      type="text" 
                      pInputText 
                      [(ngModel)]="currentOrder.orderType" 
                      [name]="'orderType'"
                      class="w-full" 
                      [placeholder]="'ASSETS.WORK_ORDERS.ORDER_TYPE_PLACEHOLDER' | translate"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-surface-700 mb-2">
                      {{ 'ASSETS.WORK_ORDERS.STATUS' | translate }}
                    </label>
                    <p-select 
                      [options]="statusOptions" 
                      [(ngModel)]="currentOrder.status"
                      [name]="'status'"
                      optionLabel="label"
                      optionValue="value"
                      class="w-full"
                      [placeholder]="'ASSETS.WORK_ORDERS.SELECT_STATUS' | translate"
                    ></p-select>
                  </div>
                </div>
              </div>
            </div>

            <!-- Cost Information Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'ASSETS.WORK_ORDERS.COST_INFO' | translate }}
              </h3>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'ASSETS.WORK_ORDERS.ESTIMATED_COST' | translate }}
                  </label>
                  <p-inputNumber 
                    [(ngModel)]="currentOrder.estimatedCost" 
                    [name]="'estimatedCost'"
                    [showButtons]="true" 
                    [min]="0"
                    class="w-full"
                  ></p-inputNumber>
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'ASSETS.WORK_ORDERS.ACTUAL_COST' | translate }}
                  </label>
                  <p-inputNumber 
                    [(ngModel)]="currentOrder.actualCost" 
                    [name]="'actualCost'"
                    [showButtons]="true" 
                    [min]="0"
                    class="w-full"
                  ></p-inputNumber>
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
            (onClick)="saveOrder()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <p-toast></p-toast>
    </div>
  `
})
export class WorkOrdersListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['assets-work-orders'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  dialogVisible = false;
  currentOrder: any = {};

  statusOptions = [
    { label: 'Draft', value: 'draft' },
    { label: 'Approved', value: 'approved' },
    { label: 'Assigned', value: 'assigned' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Completed', value: 'completed' },
    { label: 'Closed', value: 'closed' },
  ];

  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    this.initializeTableConfig();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-list-check',
        title: 'ASSETS.WORK_ORDERS.TITLE',
        subtitle: 'ASSETS.WORK_ORDERS.SUBTITLE',
        addButton: {
          label: 'ASSETS.WORK_ORDERS.NEW_WORK_ORDER',
          handler: () => this.openNew(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'workOrderNumber',
          header: 'ASSETS.WORK_ORDERS.WORK_ORDER_NUMBER',
          type: 'custom',
          sortable: true,
          template: (row: any, field: string) => row.workOrderNumber || row.id,
        },
        {
          field: 'orderType',
          header: 'ASSETS.WORK_ORDERS.ORDER_TYPE',
          type: 'text',
          sortable: false,
        },
        {
          field: 'status',
          header: 'ASSETS.WORK_ORDERS.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              draft: 'secondary',
              approved: 'info',
              assigned: 'warn',
              in_progress: 'warn',
              completed: 'success',
              closed: 'secondary',
            };
            return map[value] || 'secondary';
          },
        },
        {
          field: 'scheduledStart',
          header: 'ASSETS.WORK_ORDERS.SCHEDULED_START',
          type: 'date',
          sortable: true,
        },
        {
          field: 'totalCost',
          header: 'ASSETS.WORK_ORDERS.TOTAL_COST',
          type: 'number',
          sortable: true,
        },
      ],
      filters: [
        {
          field: 'status',
          type: 'select',
          label: 'ASSETS.WORK_ORDERS.STATUS',
          placeholder: 'COMMON.ALL',
          options: this.statusOptions.map((o: any) => ({
            label: o.label,
            value: o.value,
          })),
        },
      ],
      actions: [
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'COMMON.EDIT',
          handler: (row: any) => this.editOrder(row),
        },
        {
          type: 'custom',
          icon: 'pi pi-check',
          severity: 'success',
          tooltip: 'ASSETS.WORK_ORDERS.COMPLETE',
          handler: (row: any) => this.completeOrder(row),
          visible: (row: any) => row.status !== 'completed',
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {
            status: params.status || undefined,
            page: params.page || 1,
            limit: params.limit || 20,
          };
          const result: any = await this.trpc.client.assets.workOrders.findAll.query(queryParams);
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
          console.error('Error loading work orders:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('ASSETS.WORK_ORDERS.FAILED_TO_LOAD'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'ASSETS.WORK_ORDERS.NO_ORDERS',
    };
    this.cdr.detectChanges();
  }

  openNew() {
    this.currentOrder = {};
    this.dialogVisible = true;
  }

  editOrder(order: any) {
    this.currentOrder = { ...order };
    this.dialogVisible = true;
  }

  async saveOrder() {
    try {
      if (this.currentOrder.id) {
        await this.trpc.client.assets.workOrders.update.mutate(this.currentOrder);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('ASSETS.WORK_ORDERS.ORDER_UPDATED'),
        });
      } else {
        await this.trpc.client.assets.workOrders.create.mutate(this.currentOrder);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('ASSETS.WORK_ORDERS.ORDER_CREATED'),
        });
      }
      this.dialogVisible = false;
      this.baseTable?.reload();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message || this.translate.instant('ASSETS.WORK_ORDERS.FAILED_TO_SAVE'),
      });
    }
  }

  async completeOrder(order: any) {
    try {
      await this.trpc.client.assets.workOrders.update.mutate({
        id: order.id,
        status: 'completed',
        actualEnd: new Date(),
      });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('ASSETS.WORK_ORDERS.ORDER_COMPLETED'),
        });
      this.baseTable?.reload();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message || this.translate.instant('ASSETS.WORK_ORDERS.FAILED_TO_COMPLETE'),
      });
    }
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    const severityMap: { [key: string]: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined } = {
      draft: 'secondary',
      approved: 'info',
      assigned: 'warn',
      in_progress: 'warn',
      completed: 'success',
      closed: 'success',
    };
    return severityMap[status] || 'secondary';
  }
}

