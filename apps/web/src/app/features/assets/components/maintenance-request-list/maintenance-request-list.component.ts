import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { Select } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-maintenance-request-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    TableModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    TagModule,
    InputTextModule,
    TextareaModule,
    Select,
    FormsModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService],
  templateUrl: './maintenance-request-list.component.html',
  styleUrls: ['./maintenance-request-list.component.scss']
})
export class MaintenanceRequestListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['assets-maintenance-requests'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  requests: any[] = [];
  loading = false;
  dialogVisible = false;
  currentRequest: any = {};
  stats = {
    open: 0,
    urgent: 0,
    completedMonth: 0
  };

  priorityOptions = [
    { label: 'Low', value: 'low' },
    { label: 'Medium', value: 'medium' },
    { label: 'High', value: 'high' },
    { label: 'Critical', value: 'critical' },
  ];

  statusOptions = [
    { label: 'New', value: 'new' },
    { label: 'Assigned', value: 'assigned' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Pending Parts', value: 'pending_parts' },
    { label: 'Completed', value: 'completed' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  async ngOnInit() {
    await this.loadRequests();
    this.calculateStats();
  }

  async loadRequests() {
    try {
      this.loading = true;
      const result = await this.trpc.client.assets.maintenanceRequests.findAll.query({});
      this.requests = result || [];
      this.calculateStats();
    } catch (error) {
      console.error('Error loading maintenance requests:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: 'Failed to load maintenance requests',
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  calculateStats() {
    this.stats.open = this.requests.filter(r => ['new', 'assigned', 'in_progress'].includes(r.status)).length;
    this.stats.urgent = this.requests.filter(r => ['high', 'critical'].includes(r.priority)).length;
    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();
    this.stats.completedMonth = this.requests.filter(r => {
      if (r.actualCompletion) {
        const date = new Date(r.actualCompletion);
        return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
      }
      return false;
    }).length;
  }

  openNew() {
    this.currentRequest = {
      priority: 'medium',
      status: 'new',
      requestType: 'breakdown',
    };
    this.dialogVisible = true;
  }

  editRequest(request: any) {
    this.currentRequest = { ...request };
    this.dialogVisible = true;
  }

  async saveRequest() {
    try {
      if (this.currentRequest.id) {
        await this.trpc.client.assets.maintenanceRequests.update.mutate(this.currentRequest);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('SUCCESS'),
          detail: 'Maintenance request updated',
        });
      } else {
        await this.trpc.client.assets.maintenanceRequests.create.mutate(this.currentRequest);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('SUCCESS'),
          detail: 'Maintenance request created',
        });
      }
      this.dialogVisible = false;
      await this.loadRequests();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message || 'Failed to save maintenance request',
      });
    }
  }

  async deleteRequest(request: any) {
    if (confirm('Are you sure you want to delete this maintenance request?')) {
      try {
        await this.trpc.client.assets.maintenanceRequests.delete.mutate({ id: request.id });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('SUCCESS'),
          detail: 'Maintenance request deleted',
        });
        await this.loadRequests();
      } catch (error: any) {
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('ERROR'),
          detail: error.message || 'Failed to delete maintenance request',
        });
      }
    }
  }

  getPrioritySeverity(priority: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    const severityMap: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
      low: 'info',
      medium: 'warn',
      high: 'warn',
      critical: 'danger',
    };
    return severityMap[priority] || null;
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    const severityMap: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
      new: 'info',
      assigned: 'warn',
      in_progress: 'warn',
      pending_parts: 'warn',
      completed: 'success',
      cancelled: 'secondary',
    };
    return severityMap[status] || null;
  }
}
