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
import { MaterialRequestFormComponent } from '../material-request-form/material-request-form.component';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-material-request-list',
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
    MaterialRequestFormComponent,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './material-request-list.component.html',
  styleUrls: ['./material-request-list.component.scss']
})
export class MaterialRequestListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['field-material-requests'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  requests: any[] = [];
  loading = false;
  formDialogVisible = false;
  currentRequest: any = null;
  selectedStatus: string | null = null;
  startDate: Date | null = null;
  endDate: Date | null = null;
  searchTerm = '';

  statuses: any[] = [];

  async ngOnInit() {
    this.initOptions();
    await this.loadRequests();
  }

  initOptions() {
    this.statuses = [
      { label: this.translate.instant('COMMON.ALL'), value: null },
      { label: this.translate.instant('FIELD.MATERIAL_REQUESTS.STATUS.PENDING'), value: 'pending' },
      { label: this.translate.instant('FIELD.MATERIAL_REQUESTS.STATUS.APPROVED'), value: 'approved' },
      { label: this.translate.instant('FIELD.MATERIAL_REQUESTS.STATUS.ISSUED'), value: 'issued' },
      { label: this.translate.instant('FIELD.MATERIAL_REQUESTS.STATUS.PARTIALLY_ISSUED'), value: 'partially_issued' },
      { label: this.translate.instant('FIELD.MATERIAL_REQUESTS.STATUS.COMPLETED'), value: 'completed' },
      { label: this.translate.instant('FIELD.MATERIAL_REQUESTS.STATUS.CANCELLED'), value: 'cancelled' },
    ];
  }

  async loadRequests() {
    this.loading = true;
    try {
      const result = await this.trpc.client.field.materialRequests.findAll.query({
        status: this.selectedStatus || undefined,
        startDate: this.startDate || undefined,
        endDate: this.endDate || undefined,
        searchTerm: this.searchTerm || undefined,
      });
      this.requests = result || [];
      this.cdr.detectChanges();
    } catch (error: any) {
      console.error('Error loading material requests:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.MATERIAL_REQUESTS.ERRORS.LOAD_FAILED'),
        detail: error.message || 'Unknown error',
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onFilterChange() {
    this.loadRequests();
  }

  onSearch() {
    this.loadRequests();
  }

  openNew() {
    this.currentRequest = null;
    this.formDialogVisible = true;
  }

  viewRequest(request: any) {
    this.router.navigate(['/field/material-requests', request.id]);
  }

  async approveRequest(request: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('FIELD.MATERIAL_REQUESTS.CONFIRM_APPROVE', { number: request.requestNumber }),
      header: this.translate.instant('COMMON.CONFIRM'),
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-success',
      accept: async () => {
        try {
          await this.trpc.client.field.materialRequests.approve.mutate({ id: request.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('FIELD.MATERIAL_REQUESTS.APPROVE_SUCCESS'),
          });
          await this.loadRequests();
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('FIELD.MATERIAL_REQUESTS.ERRORS.APPROVE_FAILED'),
            detail: error.message || 'Unknown error',
          });
        }
      },
    });
  }

  async deleteRequest(request: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('FIELD.MATERIAL_REQUESTS.CONFIRM_DELETE', { number: request.requestNumber }),
      header: this.translate.instant('COMMON.CONFIRM'),
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-danger',
      accept: async () => {
        try {
          await this.trpc.client.field.materialRequests.delete.mutate({ id: request.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('FIELD.MATERIAL_REQUESTS.DELETE_SUCCESS'),
          });
          await this.loadRequests();
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('FIELD.MATERIAL_REQUESTS.ERRORS.DELETE_FAILED'),
            detail: error.message || 'Unknown error',
          });
        }
      },
    });
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    const severityMap: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
      pending: 'warn',
      approved: 'info',
      issued: 'success',
      partially_issued: 'warn',
      completed: 'success',
      cancelled: 'danger',
    };
    return severityMap[status] || null;
  }

  onFormSaved() {
    this.formDialogVisible = false;
    this.loadRequests();
  }

  onFormCancelled() {
    this.formDialogVisible = false;
  }
}

