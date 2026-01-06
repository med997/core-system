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
import { SelectModule } from 'primeng/select';
import { CheckboxModule } from 'primeng/checkbox';
import { TooltipModule } from 'primeng/tooltip';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ContextService } from '../../../../core/services/context.service';

@Component({
  selector: 'app-tariffs-management',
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
    SelectModule,
    CheckboxModule,
    TooltipModule,
    FormsModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService],
  templateUrl: './tariffs-management.component.html',
  styleUrls: ['./tariffs-management.component.scss']
})
export class TariffsManagementComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private contextService = inject(ContextService);

  screenInfo = SCREEN_INFO_DATA['billing-tariffs'] || { title: 'Tariffs Management', description: 'Manage electricity tariffs' };

  tariffs: any[] = [];
  loading = false;
  currentBusinessId: string | null = null;

  constructor() {
    this.contextService.context$.subscribe(context => {
      this.currentBusinessId = context.business?.id || null;
      this.loadTariffs();
    });
  }

  async ngOnInit() {
    this.currentBusinessId = this.contextService.getCurrentBusinessId();
    await this.loadTariffs();
  }

  async loadTariffs() {
    try {
      this.loading = true;
      const result = await this.trpc.client.billing.tariffs.findAll.query({});
      this.tariffs = result || [];
    } catch (error) {
      console.error('Error loading tariffs:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('BILLING.TARIFFS.ERROR_LOADING'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  tariffDialog = false;
  selectedTariff: any = null;
  tariffForm: any = {
    code: '',
    name: '',
    type: 'residential',
    rate: 0,
    isActive: true,
  };

  tariffTypeOptions = [
    { label: 'Residential', value: 'residential' },
    { label: 'Commercial', value: 'commercial' },
    { label: 'Industrial', value: 'industrial' },
    { label: 'Agricultural', value: 'agricultural' },
  ];

  onCreateTariff() {
    this.selectedTariff = null;
    this.tariffForm = {
      code: '',
      name: '',
      type: 'residential',
      rate: 0,
      isActive: true,
    };
    this.tariffDialog = true;
  }

  editTariff(tariff: any) {
    this.selectedTariff = tariff;
    this.tariffForm = {
      code: tariff.code,
      name: tariff.name,
      type: tariff.type,
      rate: Number(tariff.rate),
      isActive: tariff.isActive,
    };
    this.tariffDialog = true;
  }

  async saveTariff() {
    try {
      // Note: Tariff create/update API needs to be implemented in backend
      this.messageService.add({
        severity: 'info',
        summary: this.translate.instant('BILLING.INFO'),
        detail: 'Tariff create/update API needs to be implemented',
      });
      this.tariffDialog = false;
    } catch (error: any) {
      console.error('Error saving tariff:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message || this.translate.instant('BILLING.TARIFFS.ERROR_SAVING'),
      });
    }
  }

  onEditTariff(tariff: any) {
    // TODO: Navigate to edit tariff
    console.log('Edit tariff:', tariff);
  }

  onViewTariff(tariff: any) {
    // TODO: Navigate to view tariff
    console.log('View tariff:', tariff);
  }
}

