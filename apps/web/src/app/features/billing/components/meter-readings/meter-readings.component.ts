import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ContextService } from '../../../../core/services/context.service';

@Component({
  selector: 'app-meter-readings',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    DatePickerModule,
    SelectModule,
    TextareaModule,
    TooltipModule,
    ConfirmDialogModule,
    FormsModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './meter-readings.component.html',
  styleUrls: ['./meter-readings.component.scss']
})
export class MeterReadingsComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private confirmationService = inject(ConfirmationService);
  router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private contextService = inject(ContextService);

  screenInfo = SCREEN_INFO_DATA['billing-meter-readings'] || { title: 'Meter Readings', description: 'Manage meter readings' };

  readings: any[] = [];
  loading = false;
  currentBusinessId: string | null = null;
  currentBranchId: string | null = null;

  // Filters
  customerFilter: string | null = null;
  meterFilter: string | null = null;
  fromDate: Date | null = null;
  toDate: Date | null = null;

  constructor() {
    this.contextService.context$.subscribe(context => {
      this.currentBusinessId = context.business?.id || null;
      this.currentBranchId = context.branch?.id || null;
      this.loadReadings();
    });
  }

  async ngOnInit() {
    this.currentBusinessId = this.contextService.getCurrentBusinessId();
    this.currentBranchId = this.contextService.getCurrentBranchId();
    await Promise.all([
      this.loadReadings(),
      this.loadMeters(),
    ]);
  }

  async loadReadings() {
    try {
      this.loading = true;
      const queryParams: any = {
        branchId: this.currentBranchId || undefined,
        customerId: this.customerFilter || undefined,
        meterId: this.meterFilter || undefined,
        fromDate: this.fromDate || undefined,
        toDate: this.toDate || undefined,
        page: 1,
        limit: 100,
      };
      const result = await this.trpc.client.billing.meterReadings.findAll.query(queryParams);
      this.readings = result.items || [];
    } catch (error) {
      console.error('Error loading meter readings:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('BILLING.METER_READINGS.ERROR_LOADING'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  readingDialog = false;
  selectedReading: any = null;
  readingForm: any = {
    meterId: null,
    customerId: null,
    readingDate: new Date(),
    currentReading: 0,
    previousReading: null as number | null,
    readingMethod: null,
    notes: '',
  };

  meters: any[] = [];
  meterOptions: any[] = [];
  customers: any[] = [];
  customerOptions: any[] = [];

  readingMethodOptions = [
    { label: 'Manual', value: 'manual' },
    { label: 'Automatic', value: 'automatic' },
    { label: 'Estimated', value: 'estimated' },
  ];

  async loadMeters() {
    try {
      // TODO: Load from meters API when available
      // For now, get meters from customers
      const result = await this.trpc.client.billing.customers.findAll.query({
        page: 1,
        limit: 1000,
      });
      this.customers = result.items || [];
      this.customerOptions = this.customers.map(c => ({
        label: `${c.name} (${c.customerNumber})`,
        value: c.id,
      }));

      // Extract unique meters
      const meterMap = new Map();
      this.customers.forEach(c => {
        if (c.meter) {
          meterMap.set(c.meter.id, c.meter);
        }
      });
      this.meters = Array.from(meterMap.values());
      this.meterOptions = this.meters.map(m => ({
        label: `${m.serialNumber} - ${m.meterType}`,
        value: m.id,
      }));
    } catch (error) {
      console.error('Error loading meters:', error);
    }
  }

  onCreateReading() {
    this.selectedReading = null;
    this.readingForm = {
      meterId: null,
      customerId: null,
      readingDate: new Date(),
      currentReading: 0,
      previousReading: null,
      readingMethod: null,
      notes: '',
    };
    this.readingDialog = true;
  }

  async saveReading() {
    try {
      if (this.selectedReading) {
        // Update not implemented yet
        this.messageService.add({
          severity: 'info',
          summary: this.translate.instant('BILLING.INFO'),
          detail: 'Update reading functionality coming soon',
        });
      } else {
        await this.trpc.client.billing.meterReadings.create.mutate({
          meterId: this.readingForm.meterId,
          customerId: this.readingForm.customerId,
          readingDate: this.readingForm.readingDate,
          currentReading: this.readingForm.currentReading,
          previousReading: this.readingForm.previousReading,
          readingMethod: this.readingForm.readingMethod,
          notes: this.readingForm.notes,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('BILLING.METER_READINGS.CREATED'),
        });
        this.readingDialog = false;
        await this.loadReadings();
      }
    } catch (error: any) {
      console.error('Error saving reading:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message || this.translate.instant('BILLING.METER_READINGS.ERROR_SAVING'),
      });
    }
  }

  async approveReading(reading: any) {
    try {
      await this.trpc.client.billing.billingCycles.approveReading.mutate({ id: reading.id });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('BILLING.METER_READINGS.APPROVED'),
      });
      await this.loadReadings();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message || this.translate.instant('BILLING.METER_READINGS.ERROR_APPROVING'),
      });
    }
  }

  onViewReading(reading: any) {
    this.selectedReading = reading;
    this.readingForm = {
      meterId: reading.meterId,
      customerId: reading.customerId,
      readingDate: new Date(reading.readingDate),
      currentReading: Number(reading.currentReading),
      previousReading: reading.previousReading ? Number(reading.previousReading) : null,
      readingMethod: reading.readingMethod,
      notes: reading.notes || '',
    };
    this.readingDialog = true;
  }

  onCustomerChange() {
    // Auto-select meter when customer is selected
    if (this.readingForm.customerId) {
      const customer = this.customers.find(c => c.id === this.readingForm.customerId);
      if (customer?.meterId) {
        this.readingForm.meterId = customer.meterId;
      }
    }
  }
}

