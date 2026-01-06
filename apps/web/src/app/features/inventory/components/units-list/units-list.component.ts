import { Component, OnInit, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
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
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-units-list',
  standalone: true,
  imports: [
    CommonModule,
    DialogModule,
    ButtonModule,
    ToastModule,
    ConfirmDialogModule,
    InputTextModule,
    InputNumberModule,
    CheckboxModule,
    Select,
    TranslateModule,
    FormsModule,
    ScreenInfoDialogComponent,
    BaseTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="space-y-8 animate-fade-in">
      <app-base-table #baseTable [config]="tableConfig"></app-base-table>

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
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['inventory-units'];
  dialogVisible = false;
  viewDialogVisible = false;
  currentUnit: any = {};
  selectedUnit: any = null;
  baseUnits: any[] = [];
  baseUnitOptions: any[] = [];

  tableConfig!: BaseTableConfig;

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await this.loadBaseUnits();
    this.initializeTableConfig();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-ruler',
        title: 'INVENTORY.UNITS.TITLE',
        subtitle: 'INVENTORY.UNITS.SUBTITLE',
        addButton: {
          label: 'INVENTORY.UNITS.NEW_UNIT',
          handler: () => this.openNew(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'code',
          header: 'INVENTORY.UNITS.TABLE.CODE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'name',
          header: 'INVENTORY.UNITS.TABLE.NAME',
          type: 'text',
          sortable: true,
        },
        {
          field: 'baseUnit',
          header: 'INVENTORY.UNITS.TABLE.BASE_UNIT',
          type: 'custom',
          sortable: false,
          template: (row: any, field: string) => row.baseUnit?.name || '-',
        },
        {
          field: 'conversionFactor',
          header: 'INVENTORY.UNITS.TABLE.CONVERSION',
          type: 'number',
          sortable: true,
        },
      ],
      filters: [
        {
          field: 'search',
          type: 'text',
          label: 'INVENTORY.UNITS.SEARCH',
          placeholder: 'INVENTORY.UNITS.SEARCH_PLACEHOLDER',
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'COMMON.VIEW',
          handler: (row: any) => this.viewUnit(row),
        },
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'COMMON.EDIT',
          handler: (row: any) => this.editUnit(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'COMMON.DELETE',
          handler: (row: any) => this.deleteUnit(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {
            search: params.search || undefined,
            page: params.page || 1,
            limit: params.limit || 20,
          };
          const result = await this.trpc.client.inventory.units.findAll.query(queryParams);
          // API might return { units } or array
          if (Array.isArray(result)) {
            return {
              items: result || [],
              total: result?.length || 0,
            };
          }
          return {
            items: result?.units || result || [],
            total: result?.pagination?.total || result?.units?.length || 0,
          };
        } catch (error) {
          console.error('Error loading units:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.UNITS.ERROR.LOAD_TITLE'),
            detail: this.translate.instant('INVENTORY.UNITS.ERROR.LOAD_MSG'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'INVENTORY.UNITS.NO_DATA',
    };
    this.cdr.detectChanges();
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
      this.baseTable?.reload();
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
          this.baseTable?.reload();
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

