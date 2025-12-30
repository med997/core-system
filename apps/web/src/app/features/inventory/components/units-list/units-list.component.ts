import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { CheckboxModule } from 'primeng/checkbox';
import { Select } from 'primeng/select';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-units-list',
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
    CheckboxModule,
    Select,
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
              <i class="pi pi-ruler text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.UNITS.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.UNITS.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'INVENTORY.UNITS.NEW_UNIT' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-table 
          [value]="units" 
          [tableStyle]="{ 'min-width': '50rem' }" 
          styleClass="p-datatable-sm"
          [loading]="loading">
          
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'INVENTORY.UNITS.TABLE.CODE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.UNITS.TABLE.NAME' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.UNITS.TABLE.BASE_UNIT' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'INVENTORY.UNITS.TABLE.CONVERSION' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'INVENTORY.UNITS.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-unit>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4 font-mono text-sm">{{ unit.code }}</td>
              <td class="p-4 font-bold">{{ unit.name }}</td>
              <td class="p-4">{{ unit.baseUnit?.name || '-' }}</td>
              <td class="p-4">{{ unit.conversionFactor || 1 }}</td>
              <td class="p-4 text-end">
                <button 
                  (click)="viewUnit(unit)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100">
                  <i class="pi pi-eye"></i>
                </button>
                <button 
                  (click)="editUnit(unit)" 
                  class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-pencil"></i>
                </button>
                <button 
                  (click)="deleteUnit(unit)" 
                  class="p-2 text-surface-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100 ms-2">
                  <i class="pi pi-trash"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- Unit Dialog -->
      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="(currentUnit.id ? 'INVENTORY.UNITS.EDIT_UNIT' : 'INVENTORY.UNITS.NEW_UNIT') | translate"
        [modal]="true"
        [style]="{width: '500px'}">
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.UNITS.FORM.CODE' | translate }} *</label>
              <input type="text" pInputText [(ngModel)]="currentUnit.code" class="w-full" />
            </div>
            <div>
              <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.UNITS.FORM.NAME' | translate }} *</label>
              <input type="text" pInputText [(ngModel)]="currentUnit.name" class="w-full" />
            </div>
          </div>
          <div>
            <p-checkbox 
              [(ngModel)]="currentUnit.isBase"
              [binary]="true">
              {{ 'INVENTORY.UNITS.FORM.IS_BASE' | translate }}
            </p-checkbox>
          </div>
          <div *ngIf="!currentUnit.isBase">
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.UNITS.FORM.BASE_UNIT' | translate }}</label>
            <p-select 
              [options]="baseUnitOptions" 
              [(ngModel)]="currentUnit.baseUnitId"
              [placeholder]="'INVENTORY.UNITS.FORM.SELECT_BASE_UNIT' | translate"
              class="w-full"
              optionLabel="label"
              optionValue="value">
            </p-select>
          </div>
          <div *ngIf="!currentUnit.isBase">
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.UNITS.FORM.CONVERSION_FACTOR' | translate }}</label>
            <p-inputNumber [(ngModel)]="currentUnit.conversionFactor" [showButtons]="true" class="w-full" [min]="0.01"></p-inputNumber>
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
            (onClick)="saveUnit()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <!-- View Unit Dialog -->
      <p-dialog 
        [(visible)]="viewDialogVisible" 
        [header]="'INVENTORY.UNITS.VIEW_UNIT' | translate"
        [modal]="true"
        [style]="{width: '600px'}">
        <div class="space-y-4" *ngIf="selectedUnit">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.UNITS.TABLE.CODE' | translate }}</label>
              <p class="font-mono text-sm">{{ selectedUnit.code }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.UNITS.TABLE.NAME' | translate }}</label>
              <p class="font-bold">{{ selectedUnit.name }}</p>
            </div>
          </div>
          <div *ngIf="selectedUnit.baseUnit">
            <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.UNITS.TABLE.BASE_UNIT' | translate }}</label>
            <p>{{ selectedUnit.baseUnit.name }}</p>
          </div>
          <div *ngIf="selectedUnit.conversionFactor">
            <label class="text-sm font-medium text-surface-500">{{ 'INVENTORY.UNITS.TABLE.CONVERSION' | translate }}</label>
            <p>{{ selectedUnit.conversionFactor }}</p>
          </div>
        </div>
      </p-dialog>

      <p-confirmDialog [style]="{width: '450px'}"></p-confirmDialog>
      <p-toast></p-toast>
    </div>
  `
})
export class UnitsListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['inventory-units'];
  units: any[] = [];
  loading = false;
  dialogVisible = false;
  viewDialogVisible = false;
  currentUnit: any = {};
  selectedUnit: any = null;
  baseUnits: any[] = [];
  baseUnitOptions: any[] = [];

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await Promise.all([this.loadUnits(), this.loadBaseUnits()]);
  }

  async loadUnits() {
    try {
      this.loading = true;
      const result = await this.trpc.client.inventory.units.findAll.query({});
      this.units = result.units || [];
    } catch (error) {
      console.error('Error loading units:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.UNITS.ERROR.LOAD_TITLE'),
        detail: this.translate.instant('INVENTORY.UNITS.ERROR.LOAD_MSG'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async loadBaseUnits() {
    try {
      const result = await this.trpc.client.inventory.units.findBaseUnits.query();
      this.baseUnits = result || [];
      this.baseUnitOptions = this.baseUnits.map(unit => ({
        label: unit.name,
        value: unit.id,
      }));
    } catch (error) {
      console.error('Error loading base units:', error);
    }
  }

  openNew() {
    this.currentUnit = { isBase: false, conversionFactor: 1 };
    this.dialogVisible = true;
  }

  editUnit(unit: any) {
    this.currentUnit = { ...unit };
    this.dialogVisible = true;
  }

  async viewUnit(unit: any) {
    try {
      const result = await this.trpc.client.inventory.units.findOne.query({ id: unit.id });
      this.selectedUnit = result;
      this.viewDialogVisible = true;
    } catch (error) {
      console.error('Error loading unit details:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.UNITS.ERROR.LOAD_DETAILS_TITLE'),
        detail: this.translate.instant('INVENTORY.UNITS.ERROR.LOAD_DETAILS_MSG'),
      });
    }
  }

  async saveUnit() {
    try {
      if (this.currentUnit.id) {
        await this.trpc.client.inventory.units.update.mutate({
          id: this.currentUnit.id,
          data: this.currentUnit,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('INVENTORY.UNITS.SUCCESS.UPDATED_TITLE'),
          detail: this.translate.instant('INVENTORY.UNITS.SUCCESS.UPDATED_MSG'),
        });
      } else {
        await this.trpc.client.inventory.units.create.mutate(this.currentUnit);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('INVENTORY.UNITS.SUCCESS.CREATED_TITLE'),
          detail: this.translate.instant('INVENTORY.UNITS.SUCCESS.CREATED_MSG'),
        });
      }
      this.dialogVisible = false;
      await this.loadUnits();
    } catch (error) {
      console.error('Error saving unit:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.UNITS.ERROR.SAVE_TITLE'),
        detail: this.translate.instant('INVENTORY.UNITS.ERROR.SAVE_MSG'),
      });
    }
  }

  deleteUnit(unit: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('INVENTORY.UNITS.CONFIRM.MESSAGE', { name: unit.name }),
      header: this.translate.instant('INVENTORY.UNITS.CONFIRM.HEADER'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.inventory.units.remove.mutate({ id: unit.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('INVENTORY.UNITS.SUCCESS.DELETED_TITLE'),
            detail: this.translate.instant('INVENTORY.UNITS.SUCCESS.DELETED_MSG'),
          });
          await this.loadUnits();
        } catch (error: any) {
          console.error('Error deleting unit:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.UNITS.ERROR.DELETE_TITLE'),
            detail: error.message || this.translate.instant('INVENTORY.UNITS.ERROR.DELETE_MSG'),
          });
        }
      },
    });
  }
}

