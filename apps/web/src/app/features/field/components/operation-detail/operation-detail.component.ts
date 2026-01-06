import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { CardModule } from 'primeng/card';
import { TabsModule } from 'primeng/tabs';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-operation-detail',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    CardModule,
    TabsModule,
    ButtonModule,
    TagModule,
    ToastModule,
  ],
  providers: [MessageService],
  templateUrl: './operation-detail.component.html',
  styleUrls: ['./operation-detail.component.scss']
})
export class OperationDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  operation: any = null;
  loading = false;

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      await this.loadOperation(id);
    }
  }

  async loadOperation(id: string) {
    this.loading = true;
    try {
      this.operation = await this.trpc.client.field.operations.findOne.query({ id });
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.OPERATIONS.ERRORS.LOAD_FAILED'),
        detail: error.message || this.translate.instant('FIELD.OPERATIONS.ERRORS.UNKNOWN_ERROR'),
      });
      this.router.navigate(['/field/operations']);
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    const severityMap: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
      draft: 'secondary',
      scheduled: 'info',
      assigned: 'warn',
      in_progress: 'info',
      waiting_customer_cable: 'warn',
      on_hold: 'warn',
      completed: 'success',
      cancelled: 'danger',
      rejected: 'danger',
    };
    return severityMap[status] || null;
  }

  getPrioritySeverity(priority: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    const severityMap: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
      low: 'info',
      medium: 'warn',
      high: 'warn',
      urgent: 'danger',
    };
    return severityMap[priority] || null;
  }

  onBack() {
    this.router.navigate(['/field/operations']);
  }
}

