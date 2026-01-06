import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { FormsModule } from '@angular/forms';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

@Component({
  selector: 'app-spare-part-inventory',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    ConfirmDialogModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    FormsModule,
    ScreenInfoDialogComponent,
    BaseTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './spare-part-inventory.component.html',
  styleUrls: ['./spare-part-inventory.component.scss']
})
export class SparePartInventoryComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['assets-spare-part-inventory'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  translate = inject(TranslateService); // Make public for template access
  private cdr = inject(ChangeDetectorRef);

  parts: any[] = [];
  dialogVisible = false;
  currentPart: any = {};
  stats = {
    totalItems: 0,
    lowStock: 0,
    value: 0
  };

  tableConfig!: BaseTableConfig;

  // Helper method for Number conversion in template
  toNumber(value: any): number {
    return Number(value) || 0;
  }

  async ngOnInit() {
    this.initializeTableConfig();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-box',
        title: 'ASSETS.INVENTORY.TITLE',
        subtitle: 'ASSETS.INVENTORY.SUBTITLE',
        addButton: {
          label: 'ASSETS.INVENTORY.ADD_PART',
          handler: () => this.addPart(),
        },
        screenInfo: this.screenInfo,
      },
      hideHeader: true, // Header is rendered manually in template before KPI cards
      columns: [
        {
          field: 'partCode',
          header: 'ASSETS.INVENTORY.PART_CODE',
          type: 'custom',
          sortable: true,
          template: (row: any, field: string) => row.partCode || row.code || '-',
        },
        {
          field: 'name',
          header: 'BILLING.NAME',
          type: 'text',
          sortable: true,
        },
        {
          field: 'currentStock',
          header: 'ASSETS.INVENTORY.STOCK_LEVEL',
          type: 'custom',
          sortable: true,
          template: (row: any, field: string) => {
            const stock = Number(row.currentStock) || 0;
            const min = Number(row.minStock) || 0;
            const isLow = stock <= min;
            return `${stock}${isLow ? ' ⚠️' : ''}`;
          },
        },
        {
          field: 'unitCost',
          header: 'ASSETS.INVENTORY.UNIT_COST',
          type: 'number',
          sortable: true,
          format: (value: any) => {
            return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value) || 0);
          },
        },
      ],
      filters: [
        {
          field: 'isCritical',
          type: 'select',
          label: 'ASSETS.INVENTORY.CRITICAL',
          placeholder: 'COMMON.ALL',
          options: [
            { label: 'COMMON.YES', value: true },
            { label: 'COMMON.NO', value: false },
          ],
        },
      ],
      actions: [
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'COMMON.EDIT',
          handler: (row: any) => this.editPart(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'COMMON.DELETE',
          handler: (row: any) => this.deletePart(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {
            isCritical: params.isCritical !== undefined ? params.isCritical : undefined,
          };
          const result: any = await this.trpc.client.assets.spareParts.findAll.query(queryParams);
          // Update parts for stats calculations
          this.parts = Array.isArray(result) ? result : (result?.items || result || []);
          this.calculateStats();
          this.cdr.detectChanges(); // Trigger change detection for stats
          // API returns array directly
          return {
            items: this.parts,
            total: this.parts.length,
          };
        } catch (error) {
          console.error('Error loading spare parts:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('ASSETS.INVENTORY.FAILED_TO_LOAD'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'ASSETS.INVENTORY.NO_PARTS',
    };
    this.cdr.detectChanges();
  }

  calculateStats() {
    this.stats.totalItems = this.parts.reduce((sum, part) => sum + (Number(part.currentStock) || 0), 0);
    this.stats.lowStock = this.parts.filter(part => {
      const stock = Number(part.currentStock) || 0;
      const min = Number(part.minStock) || 0;
      return stock <= min;
    }).length;
    this.stats.value = this.parts.reduce((sum, part) => {
      return sum + ((Number(part.currentStock) || 0) * (Number(part.unitCost) || 0));
    }, 0);
  }

  addPart() {
    this.currentPart = {
      partCode: '',
      name: '',
      currentStock: 0,
      minStock: 0,
      maxStock: 0,
      unitCost: 0,
    };
    this.dialogVisible = true;
  }

  editPart(part: any) {
    this.currentPart = { 
      ...part,
      partCode: part.partCode || part.code, // Normalize field name
    };
    this.dialogVisible = true;
  }

  async savePart() {
    try {
      // Validate required fields
      if ((!this.currentPart.partCode && !this.currentPart.code) || !this.currentPart.name) {
        this.messageService.add({
          severity: 'warn',
          summary: this.translate.instant('COMMON.WARNING'),
          detail: this.translate.instant('ASSETS.INVENTORY.REQUIRED_FIELDS'),
        });
        return;
      }

      if (this.currentPart.id) {
        await this.trpc.client.assets.spareParts.update.mutate({
          id: this.currentPart.id,
          partCode: this.currentPart.partCode || this.currentPart.code,
          name: this.currentPart.name,
          description: this.currentPart.description,
          unit: this.currentPart.unit,
          minStock: this.currentPart.minStock ? Number(this.currentPart.minStock) : undefined,
          maxStock: this.currentPart.maxStock ? Number(this.currentPart.maxStock) : undefined,
          currentStock: this.currentPart.currentStock ? Number(this.currentPart.currentStock) : undefined,
          unitCost: this.currentPart.unitCost ? Number(this.currentPart.unitCost) : undefined,
          location: this.currentPart.location,
          isCritical: this.currentPart.isCritical || false,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('ASSETS.INVENTORY.PART_UPDATED'),
        });
      } else {
        await this.trpc.client.assets.spareParts.create.mutate({
          partCode: this.currentPart.partCode || this.currentPart.code,
          name: this.currentPart.name,
          description: this.currentPart.description,
          unit: this.currentPart.unit,
          minStock: this.currentPart.minStock ? Number(this.currentPart.minStock) : undefined,
          maxStock: this.currentPart.maxStock ? Number(this.currentPart.maxStock) : undefined,
          currentStock: this.currentPart.currentStock ? Number(this.currentPart.currentStock) : undefined,
          unitCost: this.currentPart.unitCost ? Number(this.currentPart.unitCost) : undefined,
          location: this.currentPart.location,
          isCritical: this.currentPart.isCritical || false,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('ASSETS.INVENTORY.PART_CREATED'),
        });
      }
      this.dialogVisible = false;
      this.baseTable?.reload();
    } catch (error: any) {
      console.error('Error saving spare part:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message || this.translate.instant('ASSETS.INVENTORY.FAILED_TO_SAVE'),
      });
    }
  }

  deletePart(part: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('ASSETS.INVENTORY.CONFIRM_DELETE', { name: part.name }),
      header: this.translate.instant('ASSETS.INVENTORY.CONFIRM_DELETE_HEADER'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.assets.spareParts.delete.mutate({ id: part.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('ASSETS.INVENTORY.PART_DELETED'),
          });
          this.baseTable?.reload();
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: error.message || this.translate.instant('ASSETS.INVENTORY.FAILED_TO_DELETE'),
          });
        }
      }
    });
  }
}
