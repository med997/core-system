import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { DialogModule } from 'primeng/dialog';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { WorkerFormComponent } from '../worker-form/worker-form.component';
import { WorkerDetailComponent } from '../worker-detail/worker-detail.component';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-worker-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    Select,
    DialogModule,
    CardModule,
    TagModule,
    TooltipModule,
    ToastModule,
    ConfirmDialogModule,
    WorkerFormComponent,
    WorkerDetailComponent,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './worker-list.component.html',
  styleUrls: ['./worker-list.component.scss'],
})
export class WorkerListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['field-workers'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  workers: any[] = [];
  loading = false;
  searchTerm = '';
  isActiveFilter: boolean | null = null;
  isAvailableFilter: boolean | null = null;

  // Dialogs
  showAddDialog = false;
  showEditDialog = false;
  showDetailDialog = false;
  selectedWorker: any = null;

  statusOptions: any[] = [];
  availabilityOptions: any[] = [];

  async ngOnInit() {
    this.initOptions();
    await this.loadWorkers();
  }

  initOptions() {
    this.statusOptions = [
      { label: this.translate.instant('COMMON.ALL'), value: null },
      { label: this.translate.instant('FIELD.WORKERS.ACTIVE'), value: true },
      { label: this.translate.instant('FIELD.WORKERS.INACTIVE'), value: false },
    ];

    this.availabilityOptions = [
      { label: this.translate.instant('COMMON.ALL'), value: null },
      { label: this.translate.instant('FIELD.WORKERS.AVAILABLE'), value: true },
      { label: this.translate.instant('FIELD.WORKERS.NOT_AVAILABLE'), value: false },
    ];
  }

  async loadWorkers() {
    this.loading = true;
    try {
      const result = await this.trpc.client.field.workers.findAll.query({
        isActive: this.isActiveFilter !== null ? this.isActiveFilter : undefined,
        isAvailable: this.isAvailableFilter !== null ? this.isAvailableFilter : undefined,
        searchTerm: this.searchTerm || undefined,
      });
      console.log('Workers loaded:', result);
      this.workers = result || [];
      console.log('Workers array length:', this.workers.length);
    } catch (error: any) {
      console.error('Error loading workers:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.WORKERS.LOAD_ERROR'),
        detail: error.message,
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onSearch() {
    this.loadWorkers();
  }

  onFilterChange() {
    this.loadWorkers();
  }

  onAdd() {
    this.selectedWorker = null;
    this.showAddDialog = true;
  }

  onEdit(worker: any) {
    this.selectedWorker = worker;
    this.showEditDialog = true;
  }

  onView(worker: any) {
    this.selectedWorker = worker;
    this.showDetailDialog = true;
  }

  async onDelete(worker: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('FIELD.WORKERS.DELETE_CONFIRM', { name: worker.name }),
      header: this.translate.instant('COMMON.CONFIRM'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.field.workers.delete.mutate({ id: worker.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('FIELD.WORKERS.DELETE_SUCCESS'),
          });
          await this.loadWorkers();
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('FIELD.WORKERS.DELETE_ERROR'),
            detail: error.message,
          });
        }
      },
    });
  }

  onFormSaved() {
    this.showAddDialog = false;
    this.showEditDialog = false;
    this.loadWorkers();
  }

  onFormCanceled() {
    this.showAddDialog = false;
    this.showEditDialog = false;
    this.selectedWorker = null;
  }

  getStatusSeverity(status: boolean): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    return status ? 'success' : 'danger';
  }

  getAvailabilitySeverity(status: boolean): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    return status ? 'success' : 'warn';
  }
}

