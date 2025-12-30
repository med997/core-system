import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { Select } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { DatePickerModule } from 'primeng/datepicker';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-damaged-inventory',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    ConfirmDialogModule,
    InputTextModule,
    InputNumberModule,
    TextareaModule,
    Select,
    TagModule,
    DatePickerModule,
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
              <i class="pi pi-exclamation-triangle text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.DAMAGED_INVENTORY.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.DAMAGED_INVENTORY.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'INVENTORY.DAMAGED_INVENTORY.NEW_ITEM' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="items" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'INVENTORY.DAMAGED_INVENTORY.TABLE.SERIAL' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.DAMAGED_INVENTORY.TABLE.COMPONENT' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.DAMAGED_INVENTORY.TABLE.DAMAGE_DATE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.DAMAGED_INVENTORY.TABLE.STATUS' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'INVENTORY.DAMAGED_INVENTORY.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-item>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4 font-mono text-sm">{{ item.serialNumber || '-' }}</td>
              <td class="p-4">{{ item.componentType }}</td>
              <td class="p-4">{{ item.damageDate | date:'short' }}</td>
              <td class="p-4">
                <p-tag [value]="item.status" [severity]="getStatusSeverity(item.status)"></p-tag>
              </td>
              <td class="p-4 text-end">
                <button 
                  (click)="viewItem(item)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-eye"></i>
                </button>
                <button 
                  *ngIf="item.status === 'pending_inspection' || item.status === 'under_evaluation'" 
                  (click)="evaluateItem(item)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-cog"></i>
                </button>
                <button 
                  *ngIf="item.status === 'under_evaluation'" 
                  (click)="makeDecision(item)" 
                  class="p-2 text-surface-400 hover:text-success-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-check"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- Create/View Dialog -->
      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="(currentItem.id ? 'INVENTORY.DAMAGED_INVENTORY.EDIT_ITEM' : 'INVENTORY.DAMAGED_INVENTORY.NEW_ITEM') | translate"
        [modal]="true"
        [style]="{width: '600px'}">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.DAMAGED_INVENTORY.FORM.COMPONENT_TYPE' | translate }} *</label>
            <input type="text" pInputText [(ngModel)]="currentItem.componentType" class="w-full" />
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.DAMAGED_INVENTORY.FORM.SERIAL_NUMBER' | translate }}</label>
            <input type="text" pInputText [(ngModel)]="currentItem.serialNumber" class="w-full" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.DAMAGED_INVENTORY.FORM.BRAND' | translate }}</label>
              <input type="text" pInputText [(ngModel)]="currentItem.brand" class="w-full" />
            </div>
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.DAMAGED_INVENTORY.FORM.MODEL' | translate }}</label>
              <input type="text" pInputText [(ngModel)]="currentItem.model" class="w-full" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.DAMAGED_INVENTORY.FORM.DAMAGE_DESCRIPTION' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="currentItem.damageDescription" rows="3" class="w-full"></textarea>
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
            (onClick)="saveItem()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <!-- Evaluate Dialog -->
      <p-dialog 
        [(visible)]="evaluateDialogVisible" 
        [header]="'INVENTORY.DAMAGED_INVENTORY.EVALUATE' | translate"
        [modal]="true"
        [style]="{width: '500px'}">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.DAMAGED_INVENTORY.FORM.ESTIMATED_REPAIR_COST' | translate }}</label>
            <p-inputNumber [(ngModel)]="evaluationData.estimatedRepairCost" [showButtons]="true" class="w-full" [min]="0"></p-inputNumber>
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.DAMAGED_INVENTORY.FORM.ORIGINAL_VALUE' | translate }}</label>
            <p-inputNumber [(ngModel)]="evaluationData.originalValue" [showButtons]="true" class="w-full" [min]="0"></p-inputNumber>
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.DAMAGED_INVENTORY.FORM.SALVAGE_VALUE' | translate }}</label>
            <p-inputNumber [(ngModel)]="evaluationData.salvageValue" [showButtons]="true" class="w-full" [min]="0"></p-inputNumber>
          </div>
        </div>
        <ng-template pTemplate="footer">
          <p-button 
            [label]="'COMMON.CANCEL' | translate" 
            icon="pi pi-times" 
            (onClick)="evaluateDialogVisible = false" 
            [text]="true">
          </p-button>
          <p-button 
            [label]="'COMMON.SAVE' | translate" 
            icon="pi pi-check" 
            (onClick)="saveEvaluation()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <!-- Decision Dialog -->
      <p-dialog 
        [(visible)]="decisionDialogVisible" 
        [header]="'INVENTORY.DAMAGED_INVENTORY.MAKE_DECISION' | translate"
        [modal]="true"
        [style]="{width: '500px'}">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.DAMAGED_INVENTORY.FORM.DECISION' | translate }} *</label>
            <p-select 
              [options]="decisionOptions" 
              [(ngModel)]="decisionData.decision"
              [placeholder]="'INVENTORY.DAMAGED_INVENTORY.FORM.SELECT_DECISION' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.DAMAGED_INVENTORY.FORM.DECISION_NOTES' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="decisionData.decisionNotes" rows="3" class="w-full"></textarea>
          </div>
        </div>
        <ng-template pTemplate="footer">
          <p-button 
            [label]="'COMMON.CANCEL' | translate" 
            icon="pi pi-times" 
            (onClick)="decisionDialogVisible = false" 
            [text]="true">
          </p-button>
          <p-button 
            [label]="'COMMON.SAVE' | translate" 
            icon="pi pi-check" 
            (onClick)="saveDecision()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <p-confirmDialog [style]="{width: '450px'}"></p-confirmDialog>
      <p-toast></p-toast>
    </div>
  `
})
export class DamagedInventoryComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['inventory-damaged'];
  items: any[] = [];
  loading = false;
  dialogVisible = false;
  evaluateDialogVisible = false;
  decisionDialogVisible = false;
  currentItem: any = {};
  itemToEvaluate: any = null;
  itemToDecide: any = null;
  evaluationData: any = {};
  decisionData: any = {};
  decisionOptions = [
    { label: 'REPAIR', value: 'repair' },
    { label: 'DISPOSE', value: 'dispose' },
    { label: 'SELL_SCRAP', value: 'sell_scrap' },
  ];

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await this.loadItems();
  }

  async loadItems() {
    try {
      this.loading = true;
      const result = await this.trpc.client.inventory.damagedInventory.findAll.query({});
      this.items = result.items || [];
    } catch (error) {
      console.error('Error loading damaged inventory:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.DAMAGED_INVENTORY.ERROR.LOAD_TITLE'),
        detail: this.translate.instant('INVENTORY.DAMAGED_INVENTORY.ERROR.LOAD_MSG'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  openNew() {
    this.currentItem = {
      damageDate: new Date(),
    };
    this.dialogVisible = true;
  }

  async viewItem(item: any) {
    try {
      const result = await this.trpc.client.inventory.damagedInventory.findOne.query({ id: item.id });
      this.currentItem = result;
      this.dialogVisible = true;
    } catch (error) {
      console.error('Error loading item details:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.DAMAGED_INVENTORY.ERROR.LOAD_DETAILS_TITLE'),
        detail: this.translate.instant('INVENTORY.DAMAGED_INVENTORY.ERROR.LOAD_DETAILS_MSG'),
      });
    }
  }

  async saveItem() {
    try {
      if (this.currentItem.id) {
        // Update not implemented in router, skip for now
        this.messageService.add({
          severity: 'info',
          summary: this.translate.instant('INVENTORY.DAMAGED_INVENTORY.INFO.UPDATE_NOT_AVAILABLE'),
        });
      } else {
        await this.trpc.client.inventory.damagedInventory.create.mutate(this.currentItem);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('INVENTORY.DAMAGED_INVENTORY.SUCCESS.CREATED_TITLE'),
          detail: this.translate.instant('INVENTORY.DAMAGED_INVENTORY.SUCCESS.CREATED_MSG'),
        });
      }
      this.dialogVisible = false;
      await this.loadItems();
    } catch (error: any) {
      console.error('Error saving item:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.DAMAGED_INVENTORY.ERROR.SAVE_TITLE'),
        detail: error.message || this.translate.instant('INVENTORY.DAMAGED_INVENTORY.ERROR.SAVE_MSG'),
      });
    }
  }

  evaluateItem(item: any) {
    this.itemToEvaluate = item;
    this.evaluationData = {};
    this.evaluateDialogVisible = true;
  }

  async saveEvaluation() {
    try {
      await this.trpc.client.inventory.damagedInventory.evaluate.mutate({
        id: this.itemToEvaluate.id,
        ...this.evaluationData,
      });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('INVENTORY.DAMAGED_INVENTORY.SUCCESS.EVALUATED_TITLE'),
        detail: this.translate.instant('INVENTORY.DAMAGED_INVENTORY.SUCCESS.EVALUATED_MSG'),
      });
      this.evaluateDialogVisible = false;
      await this.loadItems();
    } catch (error: any) {
      console.error('Error evaluating item:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.DAMAGED_INVENTORY.ERROR.EVALUATE_TITLE'),
        detail: error.message || this.translate.instant('INVENTORY.DAMAGED_INVENTORY.ERROR.EVALUATE_MSG'),
      });
    }
  }

  makeDecision(item: any) {
    this.itemToDecide = item;
    this.decisionData = {};
    this.decisionDialogVisible = true;
  }

  async saveDecision() {
    try {
      await this.trpc.client.inventory.damagedInventory.makeDecision.mutate({
        id: this.itemToDecide.id,
        ...this.decisionData,
      });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('INVENTORY.DAMAGED_INVENTORY.SUCCESS.DECISION_MADE_TITLE'),
        detail: this.translate.instant('INVENTORY.DAMAGED_INVENTORY.SUCCESS.DECISION_MADE_MSG'),
      });
      this.decisionDialogVisible = false;
      await this.loadItems();
    } catch (error: any) {
      console.error('Error making decision:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.DAMAGED_INVENTORY.ERROR.DECISION_TITLE'),
        detail: error.message || this.translate.instant('INVENTORY.DAMAGED_INVENTORY.ERROR.DECISION_MSG'),
      });
    }
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    const statusMap: { [key: string]: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined } = {
      pending_inspection: 'warn',
      under_evaluation: 'info',
      approved_repair: 'success',
      approved_disposal: 'danger',
    };
    return statusMap[status] || 'secondary';
  }
}

