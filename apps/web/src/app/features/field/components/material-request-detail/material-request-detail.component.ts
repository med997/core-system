import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TableModule } from 'primeng/table';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-material-request-detail',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    CardModule,
    ButtonModule,
    TagModule,
    TableModule,
  ],
  providers: [MessageService],
  templateUrl: './material-request-detail.component.html',
  styleUrls: ['./material-request-detail.component.scss']
})
export class MaterialRequestDetailComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  request: any = null;
  loading = false;

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      await this.loadRequest(id);
    }
  }

  async loadRequest(id: string) {
    this.loading = true;
    try {
      const result = await this.trpc.client.field.materialRequests.findOne.query({ id });
      this.request = result;
      this.cdr.detectChanges();
    } catch (error: any) {
      console.error('Error loading material request:', error);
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

  onBack() {
    this.router.navigate(['/field/material-requests']);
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
}

