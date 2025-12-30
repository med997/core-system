import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { Select } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { ProgressBarModule } from 'primeng/progressbar';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-three-way-matching',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule,
    TranslateModule,
    FormsModule,
    Select,
    TextareaModule,
    ProgressBarModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="space-y-8 animate-fade-in">
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
              <i class="pi pi-check-circle text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.MATCHING.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.MATCHING.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'INVENTORY.MATCHING.NEW_MATCH' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="matches" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'INVENTORY.MATCHING.TABLE.PO' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.MATCHING.TABLE.GRN' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.MATCHING.TABLE.INVOICE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.MATCHING.TABLE.STATUS' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.MATCHING.TABLE.VARIANCE' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'INVENTORY.MATCHING.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-match>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4 font-mono text-sm">{{ match.purchaseOrder?.orderNumber || '-' }}</td>
              <td class="p-4 font-mono text-sm">{{ match.grn?.grnNumber || '-' }}</td>
              <td class="p-4 font-mono text-sm">{{ match.invoice?.invoiceNumber || '-' }}</td>
              <td class="p-4">
                <p-tag [value]="match.matchStatus" [severity]="getStatusSeverity(match.matchStatus)"></p-tag>
              </td>
              <td class="p-4">
                <span [class]="getVarianceClass(match.variancePercent)">
                  {{ match.variancePercent | number:'1.2-2' }}%
                </span>
              </td>
              <td class="p-4 text-end">
                <button 
                  (click)="viewMatch(match)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-eye"></i>
                </button>
                <button 
                  *ngIf="match.matchStatus === 'matched' || match.matchStatus === 'mismatch'" 
                  (click)="approveMatch(match)" 
                  class="p-2 text-surface-400 hover:text-success-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-check"></i>
                </button>
                <button 
                  *ngIf="match.matchStatus === 'matched' || match.matchStatus === 'mismatch'" 
                  (click)="rejectMatch(match)" 
                  class="p-2 text-surface-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-times"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- Perform Match Dialog -->
      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="'INVENTORY.MATCHING.NEW_MATCH' | translate"
        [modal]="true"
        [style]="{width: '600px'}">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.MATCHING.FORM.PO' | translate }} *</label>
            <p-select 
              [options]="purchaseOrderOptions" 
              [(ngModel)]="currentMatch.purchaseOrderId"
              [placeholder]="'INVENTORY.MATCHING.FORM.SELECT_PO' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.MATCHING.FORM.GRN' | translate }} *</label>
            <p-select 
              [options]="grnOptions" 
              [(ngModel)]="currentMatch.grnId"
              [placeholder]="'INVENTORY.MATCHING.FORM.SELECT_GRN' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.MATCHING.FORM.INVOICE' | translate }}</label>
            <p-select 
              [options]="invoiceOptions" 
              [(ngModel)]="currentMatch.supplierInvoiceId"
              [placeholder]="'INVENTORY.MATCHING.FORM.SELECT_INVOICE' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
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
            [label]="'INVENTORY.MATCHING.PERFORM_MATCH' | translate" 
            icon="pi pi-check" 
            (onClick)="performMatch()" 
            styleClass="p-button-primary"
            [loading]="performing">
          </p-button>
        </ng-template>
      </p-dialog>

      <!-- View Match Dialog -->
      <p-dialog 
        [(visible)]="viewDialogVisible" 
        [header]="'INVENTORY.MATCHING.VIEW_MATCH' | translate"
        [modal]="true"
        [style]="{width: '900px'}">
        <div class="space-y-4" *ngIf="selectedMatch">
          <div class="grid grid-cols-3 gap-4">
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.MATCHING.TABLE.PO' | translate }}</label>
              <p class="font-mono text-sm">{{ selectedMatch.purchaseOrder?.orderNumber || '-' }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.MATCHING.TABLE.GRN' | translate }}</label>
              <p class="font-mono text-sm">{{ selectedMatch.grn?.grnNumber || '-' }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.MATCHING.TABLE.INVOICE' | translate }}</label>
              <p class="font-mono text-sm">{{ selectedMatch.invoice?.invoiceNumber || '-' }}</p>
            </div>
          </div>
          
          <div class="grid grid-cols-3 gap-4">
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.MATCHING.STATUS' | translate }}</label>
              <p-tag [value]="selectedMatch.matchStatus" [severity]="getStatusSeverity(selectedMatch.matchStatus)"></p-tag>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.MATCHING.VARIANCE_PERCENT' | translate }}</label>
              <p [class]="getVarianceClass(selectedMatch.variancePercent)">
                {{ selectedMatch.variancePercent | number:'1.2-2' }}%
              </p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.MATCHING.TOTAL_VARIANCE' | translate }}</label>
              <p>{{ selectedMatch.totalVariance | number:'1.2-2' }} YER</p>
            </div>
          </div>

          <div *ngIf="selectedMatch.items && selectedMatch.items.length > 0">
            <label class="text-sm font-medium text-surface-500 mb-2 block">{{ 'INVENTORY.MATCHING.ITEMS' | translate }}</label>
            <div class="border rounded-lg overflow-hidden">
              <table class="w-full text-sm">
                <thead class="bg-surface-50">
                  <tr>
                    <th class="p-2 text-left">{{ 'INVENTORY.MATCHING.ITEM_NAME' | translate }}</th>
                    <th class="p-2 text-right">{{ 'INVENTORY.MATCHING.PO_QTY' | translate }}</th>
                    <th class="p-2 text-right">{{ 'INVENTORY.MATCHING.GRN_QTY' | translate }}</th>
                    <th class="p-2 text-right">{{ 'INVENTORY.MATCHING.INV_QTY' | translate }}</th>
                    <th class="p-2 text-right">{{ 'INVENTORY.MATCHING.VARIANCE' | translate }}</th>
                    <th class="p-2 text-center">{{ 'INVENTORY.MATCHING.STATUS' | translate }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let item of selectedMatch.items" class="border-t">
                    <td class="p-2">{{ item.item?.name || item.itemName || '-' }}</td>
                    <td class="p-2 text-right">{{ item.poQuantity || 0 }}</td>
                    <td class="p-2 text-right">{{ item.grnQuantity || 0 }}</td>
                    <td class="p-2 text-right">{{ item.invoiceQuantity || '-' }}</td>
                    <td class="p-2 text-right" [class]="getVarianceClass(item.quantityVariance)">
                      {{ item.quantityVariance || 0 }}
                    </td>
                    <td class="p-2 text-center">
                      <p-tag [value]="item.itemStatus" [severity]="getItemStatusSeverity(item.itemStatus)"></p-tag>
                    </td>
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
export class ThreeWayMatchingComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['inventory-three-way-matching'];
  matches: any[] = [];
  loading = false;
  dialogVisible = false;
  viewDialogVisible = false;
  currentMatch: any = {};
  selectedMatch: any = null;
  performing = false;
  
  purchaseOrders: any[] = [];
  grns: any[] = [];
  invoices: any[] = [];
  
  purchaseOrderOptions: any[] = [];
  grnOptions: any[] = [];
  invoiceOptions: any[] = [];

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await Promise.all([this.loadMatches(), this.loadOptions()]);
  }

  async loadMatches() {
    try {
      this.loading = true;
      const result = await this.trpc.client.inventory.matching.findAll.query({});
      this.matches = result.data || [];
    } catch (error) {
      console.error('Error loading matches:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('INVENTORY.MATCHING.ERROR_LOADING'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async loadOptions() {
    try {
      const [pos, grns, invoices] = await Promise.all([
        this.trpc.client.inventory.purchaseOrders.findAll.query({}),
        this.trpc.client.inventory.grn.findAll.query({}),
        this.trpc.client.inventory.purchaseInvoices.findAll.query({}),
      ]);

      this.purchaseOrderOptions = (pos.orders || []).map((po: any) => ({
        label: `${po.orderNumber} - ${po.supplier?.name || ''}`,
        value: po.id,
      }));

      this.grnOptions = (grns.grns || []).map((grn: any) => ({
        label: `${grn.grnNumber} - ${grn.purchaseOrder?.orderNumber || ''}`,
        value: grn.id,
      }));

      this.invoiceOptions = (invoices.invoices || []).map((inv: any) => ({
        label: `${inv.invoiceNumber} - ${inv.supplierId || ''}`,
        value: inv.id,
      }));
    } catch (error) {
      console.error('Error loading options:', error);
    }
  }

  openNew() {
    this.currentMatch = {};
    this.dialogVisible = true;
  }

  async performMatch() {
    if (!this.currentMatch.purchaseOrderId || !this.currentMatch.grnId) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('COMMON.WARNING'),
        detail: this.translate.instant('INVENTORY.MATCHING.REQUIRED_FIELDS'),
      });
      return;
    }

    try {
      this.performing = true;
      const result = await this.trpc.client.inventory.matching.perform.mutate({
        purchaseOrderId: this.currentMatch.purchaseOrderId,
        grnId: this.currentMatch.grnId,
        supplierInvoiceId: this.currentMatch.supplierInvoiceId,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('INVENTORY.MATCHING.MATCH_CREATED'),
      });

      this.dialogVisible = false;
      await this.loadMatches();
    } catch (error: any) {
      console.error('Error performing match:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message || this.translate.instant('INVENTORY.MATCHING.ERROR_PERFORMING'),
      });
    } finally {
      this.performing = false;
      this.cdr.detectChanges();
    }
  }

  async viewMatch(match: any) {
    try {
      const result = await this.trpc.client.inventory.matching.findOne.query({ id: match.id });
      this.selectedMatch = result;
      this.viewDialogVisible = true;
    } catch (error) {
      console.error('Error loading match:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('INVENTORY.MATCHING.ERROR_LOADING'),
      });
    }
  }

  async approveMatch(match: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('INVENTORY.MATCHING.CONFIRM_APPROVE'),
      header: this.translate.instant('COMMON.CONFIRM'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.inventory.matching.approve.mutate({
            id: match.id,
          });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('INVENTORY.MATCHING.APPROVED'),
          });
          await this.loadMatches();
        } catch (error) {
          console.error('Error approving match:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('INVENTORY.MATCHING.ERROR_APPROVING'),
          });
        }
      },
    });
  }

  async rejectMatch(match: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('INVENTORY.MATCHING.CONFIRM_REJECT'),
      header: this.translate.instant('COMMON.CONFIRM'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.inventory.matching.reject.mutate({
            id: match.id,
          });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('INVENTORY.MATCHING.REJECTED'),
          });
          await this.loadMatches();
        } catch (error) {
          console.error('Error rejecting match:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('INVENTORY.MATCHING.ERROR_REJECTING'),
          });
        }
      },
    });
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    const statusMap: { [key: string]: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined } = {
      pending: 'warn',
      matched: 'success',
      mismatch: 'danger',
      approved: 'success',
      rejected: 'danger',
    };
    return statusMap[status] || 'info';
  }

  getItemStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    const statusMap: { [key: string]: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined } = {
      pending: 'warn',
      matched: 'success',
      variance: 'danger',
    };
    return statusMap[status] || 'info';
  }

  getVarianceClass(variance: number): string {
    if (!variance) return '';
    const absVariance = Math.abs(variance);
    if (absVariance < 1) return 'text-success-600 font-semibold';
    if (absVariance < 5) return 'text-warning-600 font-semibold';
    return 'text-red-600 font-semibold';
  }
}

