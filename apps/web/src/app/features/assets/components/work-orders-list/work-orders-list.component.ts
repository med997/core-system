import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-work-orders-list',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    TagModule,
    InputTextModule,
    InputNumberModule,
    DatePickerModule,
    Select,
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
              <i class="pi pi-list-check text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'ASSETS.WORK_ORDERS.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'ASSETS.WORK_ORDERS.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'ASSETS.WORK_ORDERS.NEW_WORK_ORDER' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="workOrders" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'ASSETS.WORK_ORDERS.WORK_ORDER_NUMBER' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'ASSETS.WORK_ORDERS.ORDER_TYPE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'ASSETS.WORK_ORDERS.STATUS' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'ASSETS.WORK_ORDERS.SCHEDULED_START' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'ASSETS.WORK_ORDERS.TOTAL_COST' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'COMMON.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-order>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4 font-mono text-sm">{{ order.workOrderNumber || order.id }}</td>
              <td class="p-4">{{ order.orderType || '-' }}</td>
              <td class="p-4">
                <p-tag [value]="order.status" [severity]="getStatusSeverity(order.status)"></p-tag>
              </td>
              <td class="p-4">{{ order.scheduledStart | date:'short' }}</td>
              <td class="p-4">{{ order.totalCost | number:'1.2-2' }}</td>
              <td class="p-4 text-end">
                <button 
                  (click)="editOrder(order)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-pencil"></i>
                </button>
                <button 
                  (click)="completeOrder(order)" 
                  *ngIf="order.status !== 'completed'"
                  class="p-2 text-surface-400 hover:text-success-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-check"></i>
                </button>
              </td>
            </tr>
          </ng-template>

          <ng-template pTemplate="emptymessage">
            <tr>
              <td colspan="6" class="py-12 text-center text-surface-500">
                <div class="flex flex-col items-center">
                  <div class="w-16 h-16 bg-surface-100 rounded-full flex items-center justify-center mb-4 text-surface-300">
                    <i class="pi pi-inbox text-3xl"></i>
                  </div>
                  <p class="font-medium text-lg">{{ 'ASSETS.WORK_ORDERS.NO_ORDERS' | translate }}</p>
                </div>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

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
  screenInfo = SCREEN_INFO_DATA['assets-work-orders'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  workOrders: any[] = [];
  loading = false;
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

  async ngOnInit() {
    await this.loadWorkOrders();
  }

  async loadWorkOrders() {
    try {
      this.loading = true;
      const result = await this.trpc.client.assets.workOrders.findAll.query({});
      this.workOrders = result || [];
    } catch (error) {
      console.error('Error loading work orders:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('ASSETS.WORK_ORDERS.FAILED_TO_LOAD'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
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
      await this.loadWorkOrders();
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
      await this.loadWorkOrders();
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

