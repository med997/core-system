import { Component, OnInit, ChangeDetectorRef, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { Select } from 'primeng/select';
import { FileUploadModule } from 'primeng/fileupload';

@Component({
  selector: 'app-grn-quality-checks',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    TagModule,
    ToastModule,
    TranslateModule,
    FormsModule,
    InputTextModule,
    TextareaModule,
    Select,
    FileUploadModule,
  ],
  providers: [MessageService],
  template: `
    <div class="space-y-6" *ngIf="grnId">
      <div class="flex justify-between items-center">
        <h3 class="text-xl font-semibold">{{ 'INVENTORY.GRN_QUALITY_CHECKS.TITLE' | translate }}</h3>
        <p-button 
          [label]="'INVENTORY.GRN_QUALITY_CHECKS.ADD_CHECK' | translate" 
          icon="pi pi-plus" 
          (onClick)="openCheckDialog()" 
          styleClass="p-button-sm">
        </p-button>
      </div>

      <p-table [value]="qualityChecks" [loading]="loading">
        <ng-template pTemplate="header">
          <tr>
            <th>{{ 'INVENTORY.GRN_QUALITY_CHECKS.CHECK_TYPE' | translate }}</th>
            <th>{{ 'INVENTORY.GRN_QUALITY_CHECKS.ITEM' | translate }}</th>
            <th>{{ 'INVENTORY.GRN_QUALITY_CHECKS.RESULT' | translate }}</th>
            <th>{{ 'INVENTORY.GRN_QUALITY_CHECKS.CHECKED_BY' | translate }}</th>
            <th>{{ 'INVENTORY.GRN_QUALITY_CHECKS.DATE' | translate }}</th>
            <th class="text-end">{{ 'COMMON.ACTIONS' | translate }}</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-check>
          <tr>
            <td>{{ check.checkType }}</td>
            <td>{{ check.grnItem?.item?.name || '-' }}</td>
            <td>
              <p-tag [value]="check.result" [severity]="getResultSeverity(check.result)"></p-tag>
            </td>
            <td>{{ check.checkedBy || '-' }}</td>
            <td>{{ check.checkedAt | date:'short' }}</td>
            <td class="text-end">
              <button (click)="viewCheck(check)" class="p-2 text-primary-600 hover:text-primary-700">
                <i class="pi pi-eye"></i>
              </button>
            </td>
          </tr>
        </ng-template>
      </p-table>

      <!-- Quality Check Dialog -->
      <p-dialog [header]="'INVENTORY.GRN_QUALITY_CHECKS.ADD_CHECK' | translate" [modal]="true" [style]="{ width: '90vw', maxWidth: '700px', maxHeight: '90vh' }" [contentStyle]="{ overflow: 'auto' }">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium mb-2">{{ 'INVENTORY.GRN_QUALITY_CHECKS.GRN_ITEM' | translate }} *</label>
            <p-select 
              [options]="grnItemOptions" 
              [(ngModel)]="currentCheck.grnItemId"
              [placeholder]="'INVENTORY.GRN_QUALITY_CHECKS.SELECT_ITEM' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">{{ 'INVENTORY.GRN_QUALITY_CHECKS.CHECK_TYPE' | translate }} *</label>
            <p-select 
              [options]="checkTypeOptions" 
              [(ngModel)]="currentCheck.checkType"
              [placeholder]="'INVENTORY.GRN_QUALITY_CHECKS.SELECT_TYPE' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">{{ 'INVENTORY.GRN_QUALITY_CHECKS.DESCRIPTION' | translate }} *</label>
            <textarea pInputTextarea [(ngModel)]="currentCheck.checkDescription" rows="3" class="w-full"></textarea>
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">{{ 'INVENTORY.GRN_QUALITY_CHECKS.RESULT' | translate }} *</label>
            <p-select 
              [options]="resultOptions" 
              [(ngModel)]="currentCheck.result"
              [placeholder]="'INVENTORY.GRN_QUALITY_CHECKS.SELECT_RESULT' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">{{ 'INVENTORY.GRN_QUALITY_CHECKS.NOTES' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="currentCheck.notes" rows="2" class="w-full"></textarea>
          </div>
        </div>
        <ng-template pTemplate="footer">
          <p-button [label]="'COMMON.CANCEL' | translate" (onClick)="checkDialogVisible = false" [text]="true"></p-button>
          <p-button [label]="'COMMON.SAVE' | translate" (onClick)="saveCheck()" styleClass="p-button-primary"></p-button>
        </ng-template>
      </p-dialog>
    </div>
  `
})
export class GrnQualityChecksComponent implements OnInit {
  @Input() grnId!: string;
  
  qualityChecks: any[] = [];
  loading = false;
  checkDialogVisible = false;
  currentCheck: any = {};
  grnItems: any[] = [];
  grnItemOptions: any[] = [];
  
  checkTypeOptions = [
    { label: 'Visual', value: 'visual' },
    { label: 'Measurement', value: 'measurement' },
    { label: 'Functionality', value: 'functionality' },
    { label: 'Documentation', value: 'documentation' },
    { label: 'Packaging', value: 'packaging' },
  ];
  
  resultOptions = [
    { label: 'Pass', value: 'pass' },
    { label: 'Fail', value: 'fail' },
    { label: 'Conditional', value: 'conditional' },
  ];

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    if (this.grnId) {
      await Promise.all([this.loadQualityChecks(), this.loadGrnItems()]);
    }
  }

  async loadQualityChecks() {
    try {
      this.loading = true;
      this.qualityChecks = await this.trpc.client.inventory.grnQualityChecks.findAll.query({ grnId: this.grnId });
    } catch (error) {
      console.error('Error loading quality checks:', error);
    } finally {
      this.loading = false;
    }
  }

  async loadGrnItems() {
    try {
      const grn = await this.trpc.client.inventory.grn.findOne.query({ id: this.grnId });
      this.grnItems = grn.items || [];
      this.grnItemOptions = this.grnItems.map((item: any) => ({
        label: `${item.item?.name || '-'} (${item.acceptedQuantity || 0})`,
        value: item.id,
      }));
    } catch (error) {
      console.error('Error loading GRN items:', error);
    }
  }

  openCheckDialog() {
    this.currentCheck = { grnId: this.grnId };
    this.checkDialogVisible = true;
  }

  async saveCheck() {
    try {
      await this.trpc.client.inventory.grnQualityChecks.create.mutate({
        grnId: this.grnId,
        grnItemId: this.currentCheck.grnItemId,
        checkType: this.currentCheck.checkType,
        checkDescription: this.currentCheck.checkDescription,
        result: this.currentCheck.result,
        notes: this.currentCheck.notes,
      });
      this.checkDialogVisible = false;
      await this.loadQualityChecks();
    } catch (error) {
      console.error('Error saving quality check:', error);
    }
  }

  viewCheck(check: any) {
    // View check details
  }

  getResultSeverity(result: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    const map: { [key: string]: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined } = { 
      pass: 'success', 
      fail: 'danger', 
      conditional: 'warn' 
    };
    return map[result] || 'info';
  }
}

