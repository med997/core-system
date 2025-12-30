import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { FormsModule } from '@angular/forms';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-spare-part-inventory',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    ConfirmDialogModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    FormsModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './spare-part-inventory.component.html',
  styleUrls: ['./spare-part-inventory.component.scss']
})
export class SparePartInventoryComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['assets-spare-part-inventory'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  parts: any[] = [];
  loading = false;
  dialogVisible = false;
  currentPart: any = {};
  stats = {
    totalItems: 0,
    lowStock: 0,
    value: 0
  };

  // Helper method for Number conversion in template
  toNumber(value: any): number {
    return Number(value) || 0;
  }

  async ngOnInit() {
    await this.loadParts();
  }

  async loadParts() {
    try {
      this.loading = true;
      const result = await this.trpc.client.assets.spareParts.findAll.query({});
      this.parts = result || [];
      this.calculateStats();
    } catch (error: any) {
      console.error('Error loading spare parts:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('ASSETS.INVENTORY.FAILED_TO_LOAD'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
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
      currentStock: 0,
      minStock: 0,
      maxStock: 0,
      unitCost: 0,
    };
    this.dialogVisible = true;
  }

  editPart(part: any) {
    this.currentPart = { ...part };
    this.dialogVisible = true;
  }

  async savePart() {
    try {
      // Validate required fields
      if (!this.currentPart.partCode || !this.currentPart.name) {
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
          partCode: this.currentPart.partCode,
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
          partCode: this.currentPart.partCode,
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
      await this.loadParts();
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
          await this.loadParts();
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
