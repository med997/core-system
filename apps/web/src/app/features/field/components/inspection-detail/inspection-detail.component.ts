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
  selector: 'app-inspection-detail',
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
  templateUrl: './inspection-detail.component.html',
  styleUrls: ['./inspection-detail.component.scss']
})
export class InspectionDetailComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  inspection: any = null;
  loading = false;

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      await this.loadInspection(id);
    }
  }

  async loadInspection(id: string) {
    this.loading = true;
    try {
      const result = await this.trpc.client.field.inspections.findOne.query({ id });
      this.inspection = result;
      this.cdr.detectChanges();
    } catch (error: any) {
      console.error('Error loading inspection:', error);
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

  onBack() {
    this.router.navigate(['/field/inspections']);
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
}

