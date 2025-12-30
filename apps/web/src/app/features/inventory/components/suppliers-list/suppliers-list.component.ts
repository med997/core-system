import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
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
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-suppliers-list',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    RatingModule,
    ToastModule,
    ConfirmDialogModule,
    InputTextModule,
    TextareaModule,
    InputNumberModule,
    TranslateModule,
    FormsModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="space-y-8 animate-fade-in">
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
              <i class="pi pi-users text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.SUPPLIERS.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.SUPPLIERS.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'INVENTORY.SUPPLIERS.NEW_SUPPLIER' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="suppliers" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'INVENTORY.SUPPLIERS.TABLE.CODE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.SUPPLIERS.TABLE.NAME' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.SUPPLIERS.TABLE.CONTACT' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.SUPPLIERS.TABLE.RATING' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.SUPPLIERS.TABLE.STATUS' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'INVENTORY.SUPPLIERS.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-supplier>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4 font-mono text-sm">{{ supplier.code }}</td>
              <td class="p-4 font-bold">{{ supplier.name }}</td>
              <td class="p-4 text-sm">{{ supplier.phone || supplier.mobile || '-' }}</td>
              <td class="p-4">
                <p-rating [(ngModel)]="supplier.rating" [readonly]="true" ></p-rating>
              </td>
              <td class="p-4">
                <span 
                  [class]="supplier.status === 'active' ? 'bg-success-50 text-success-700 border-success-200' : 'bg-surface-100 text-surface-600 border-surface-200'"
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border">
                  {{ supplier.status }}
                </span>
              </td>
              <td class="p-4 text-end">
                <button 
                  (click)="viewSupplier(supplier)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-eye"></i>
                </button>
                <button 
                  (click)="editSupplier(supplier)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-pencil"></i>
                </button>
                <button 
                  (click)="deleteSupplier(supplier)" 
                  class="p-2 text-surface-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-trash"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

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
  screenInfo = SCREEN_INFO_DATA['inventory-suppliers'];
  suppliers: any[] = [];
  loading = false;
  dialogVisible = false;
  viewDialogVisible = false;
  currentSupplier: any = {};
  selectedSupplier: any = null;

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await this.loadSuppliers();
  }

  async loadSuppliers() {
    try {
      this.loading = true;
      const result = await this.trpc.client.inventory.suppliers.findAll.query({});
      this.suppliers = result.suppliers || [];
    } catch (error) {
      console.error('Error loading suppliers:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.SUPPLIERS.ERROR.LOAD_TITLE'),
        detail: this.translate.instant('INVENTORY.SUPPLIERS.ERROR.LOAD_MSG'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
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
      await this.loadSuppliers();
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
          await this.loadSuppliers();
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

