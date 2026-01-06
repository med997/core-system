import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { TooltipModule } from 'primeng/tooltip';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ContextService } from '../../../../core/services/context.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-billing-cycles',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    ToastModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    DatePickerModule,
    SelectModule,
    ConfirmDialogModule,
    TooltipModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './billing-cycles.component.html',
  styleUrls: ['./billing-cycles.component.scss']
})
export class BillingCyclesComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private confirmationService = inject(ConfirmationService);
  router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private contextService = inject(ContextService);

  screenInfo = SCREEN_INFO_DATA['billing-cycles'] || { title: 'Billing Cycles', description: 'Manage billing cycles' };

  cycles: any[] = [];
  loading = false;
  cycleDialog = false;
  selectedCycle: any = null;

  cycleForm: any = {
    cycleCode: '',
    cycleName: '',
    startDate: new Date(),
    endDate: new Date(),
    readingStartDate: null as Date | null,
    readingEndDate: null as Date | null,
    billingDate: null as Date | null,
    dueDate: null as Date | null,
  };

  statusOptions = [
    { label: 'Reading', value: 'reading' },
    { label: 'Billing', value: 'billing' },
    { label: 'Closed', value: 'closed' },
  ];

  async ngOnInit() {
    await this.loadCycles();
  }

  async loadCycles() {
    try {
      this.loading = true;
      const result = await this.trpc.client.billing.billingCycles.findAll.query({});
      this.cycles = result || [];
    } catch (error) {
      console.error('Error loading billing cycles:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('BILLING.BILLING_CYCLES.ERROR_LOADING'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  openNewCycle() {
    this.selectedCycle = null;
    this.cycleForm = {
      cycleCode: '',
      cycleName: '',
      startDate: new Date(),
      endDate: new Date(),
      readingStartDate: null,
      readingEndDate: null,
      billingDate: null,
      dueDate: null,
    };
    this.cycleDialog = true;
  }

  editCycle(cycle: any) {
    this.selectedCycle = cycle;
    this.cycleForm = {
      cycleCode: cycle.cycleCode,
      cycleName: cycle.cycleName || '',
      startDate: new Date(cycle.startDate),
      endDate: new Date(cycle.endDate),
      readingStartDate: cycle.readingStartDate ? new Date(cycle.readingStartDate) : null,
      readingEndDate: cycle.readingEndDate ? new Date(cycle.readingEndDate) : null,
      billingDate: cycle.billingDate ? new Date(cycle.billingDate) : null,
      dueDate: cycle.dueDate ? new Date(cycle.dueDate) : null,
    };
    this.cycleDialog = true;
  }

  async saveCycle() {
    try {
      if (this.selectedCycle) {
        await this.trpc.client.billing.billingCycles.update.mutate({
          id: this.selectedCycle.id,
          ...this.cycleForm,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('BILLING.BILLING_CYCLES.UPDATED'),
        });
      } else {
        await this.trpc.client.billing.billingCycles.create.mutate(this.cycleForm);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('BILLING.BILLING_CYCLES.CREATED'),
        });
      }
      this.cycleDialog = false;
      await this.loadCycles();
    } catch (error: any) {
      console.error('Error saving cycle:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message || this.translate.instant('BILLING.BILLING_CYCLES.ERROR_SAVING'),
      });
    }
  }

  async moveToBilling(cycle: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('BILLING.BILLING_CYCLES.CONFIRM_MOVE_TO_BILLING'),
      header: this.translate.instant('COMMON.CONFIRMATION'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.billing.billingCycles.moveToBilling.mutate({ id: cycle.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('BILLING.BILLING_CYCLES.MOVED_TO_BILLING'),
          });
          await this.loadCycles();
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: error.message || this.translate.instant('BILLING.BILLING_CYCLES.ERROR_MOVING'),
          });
        }
      },
    });
  }

  async closeCycle(cycle: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('BILLING.BILLING_CYCLES.CONFIRM_CLOSE'),
      header: this.translate.instant('COMMON.CONFIRMATION'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.billing.billingCycles.close.mutate({ id: cycle.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('BILLING.BILLING_CYCLES.CLOSED'),
          });
          await this.loadCycles();
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: error.message || this.translate.instant('BILLING.BILLING_CYCLES.ERROR_CLOSING'),
          });
        }
      },
    });
  }

  async generatePreInvoices(cycle: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('BILLING.BILLING_CYCLES.CONFIRM_GENERATE_PREINVOICES'),
      header: this.translate.instant('COMMON.CONFIRMATION'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          const result = await this.trpc.client.billing.billingCycles.generatePreInvoices.mutate({
            cycleId: cycle.id,
          });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('BILLING.BILLING_CYCLES.PREINVOICES_GENERATED', { count: result.generated }),
          });
          await this.loadCycles();
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: error.message || this.translate.instant('BILLING.BILLING_CYCLES.ERROR_GENERATING'),
          });
        }
      },
    });
  }

  async generateInvoices(cycle: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('BILLING.BILLING_CYCLES.CONFIRM_GENERATE_INVOICES'),
      header: this.translate.instant('COMMON.CONFIRMATION'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          const result = await this.trpc.client.billing.billingCycles.generateInvoices.mutate({
            cycleId: cycle.id,
          });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('BILLING.BILLING_CYCLES.INVOICES_GENERATED', { count: result.generated }),
          });
          await this.loadCycles();
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: error.message || this.translate.instant('BILLING.BILLING_CYCLES.ERROR_GENERATING'),
          });
        }
      },
    });
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      reading: 'bg-blue-100 text-blue-800',
      billing: 'bg-yellow-100 text-yellow-800',
      closed: 'bg-green-100 text-green-800',
    };
    return classes[status] || 'bg-gray-100 text-gray-800';
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      reading: 'BILLING.BILLING_CYCLES.STATUS.READING',
      billing: 'BILLING.BILLING_CYCLES.STATUS.BILLING',
      closed: 'BILLING.BILLING_CYCLES.STATUS.CLOSED',
    };
    return labels[status] || status;
  }

  getInvoiceCount(cycle: any): number {
    return cycle.invoices?.length || 0;
  }

  getInvoiceTotal(cycle: any): number {
    if (!cycle.invoices) return 0;
    return cycle.invoices.reduce((sum: number, inv: any) => sum + Number(inv.totalAmount || 0), 0);
  }
}

