import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';
import { DatePickerModule } from 'primeng/datepicker';
import { CardModule } from 'primeng/card';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { FormsModule } from '@angular/forms';
import { InspectionFormComponent } from '../inspection-form/inspection-form.component';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-inspection-list',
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
    Select,
    FormsModule,
    TooltipModule,
    TagModule,
    DatePickerModule,
    CardModule,
    InspectionFormComponent,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './inspection-list.component.html',
  styleUrls: ['./inspection-list.component.scss']
})
export class InspectionListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['field-inspections'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  inspections: any[] = [];
  loading = false;
  formDialogVisible = false;
  currentInspection: any = null;
  selectedStatus: string | null = null;
  selectedType: string | null = null;
  startDate: Date | null = null;
  endDate: Date | null = null;
  searchTerm = '';

  statuses: any[] = [];
  types: any[] = [];

  async ngOnInit() {
    this.initOptions();
    await this.loadInspections();
  }

  initOptions() {
    this.statuses = [
      { label: this.translate.instant('COMMON.ALL'), value: null },
      { label: this.translate.instant('FIELD.INSPECTIONS.STATUS.PENDING'), value: 'pending' },
      { label: this.translate.instant('FIELD.INSPECTIONS.STATUS.PASSED'), value: 'passed' },
      { label: this.translate.instant('FIELD.INSPECTIONS.STATUS.FAILED'), value: 'failed' },
      { label: this.translate.instant('FIELD.INSPECTIONS.STATUS.CONDITIONAL'), value: 'conditional' },
    ];

    this.types = [
      { label: this.translate.instant('COMMON.ALL'), value: null },
      { label: this.translate.instant('FIELD.INSPECTIONS.TYPE.QUALITY'), value: 'quality' },
      { label: this.translate.instant('FIELD.INSPECTIONS.TYPE.SAFETY'), value: 'safety' },
      { label: this.translate.instant('FIELD.INSPECTIONS.TYPE.COMPLETION'), value: 'completion' },
    ];
  }

  async loadInspections() {
    this.loading = true;
    try {
      const result = await this.trpc.client.field.inspections.findAll.query({
        status: this.selectedStatus || undefined,
        inspectionType: this.selectedType || undefined,
        searchTerm: this.searchTerm || undefined,
      });
      this.inspections = result || [];
      this.cdr.detectChanges();
    } catch (error: any) {
      console.error('Error loading inspections:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.INSPECTIONS.ERRORS.LOAD_FAILED'),
        detail: error.message || 'Unknown error',
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onFilterChange() {
    this.loadInspections();
  }

  onSearch() {
    this.loadInspections();
  }

  openNew() {
    this.currentInspection = null;
    this.formDialogVisible = true;
  }

  viewInspection(inspection: any) {
    this.router.navigate(['/field/inspections', inspection.id]);
  }

  async approveInspection(inspection: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('FIELD.INSPECTIONS.CONFIRM_APPROVE'),
      header: this.translate.instant('FIELD.INSPECTIONS.APPROVE'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.field.inspections.approve.mutate({
            id: inspection.id,
          });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('FIELD.INSPECTIONS.SUCCESS'),
            detail: this.translate.instant('FIELD.INSPECTIONS.APPROVED_SUCCESS'),
          });
          await this.loadInspections();
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('FIELD.INSPECTIONS.ERROR'),
            detail: error.message || 'Unknown error',
          });
        }
      },
    });
  }

  async rejectInspection(inspection: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('FIELD.INSPECTIONS.CONFIRM_REJECT'),
      header: this.translate.instant('FIELD.INSPECTIONS.REJECT'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.field.inspections.reject.mutate({
            id: inspection.id,
            notes: 'Rejected by inspector',
          });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('FIELD.INSPECTIONS.SUCCESS'),
            detail: this.translate.instant('FIELD.INSPECTIONS.REJECTED_SUCCESS'),
          });
          await this.loadInspections();
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('FIELD.INSPECTIONS.ERROR'),
            detail: error.message || 'Unknown error',
          });
        }
      },
    });
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    switch (status) {
      case 'passed':
        return 'success';
      case 'failed':
        return 'danger';
      case 'conditional':
        return 'warn';
      default:
        return 'info';
    }
  }

  onFormSaved() {
    this.formDialogVisible = false;
    this.loadInspections();
  }

  onFormCancelled() {
    this.formDialogVisible = false;
  }
}

