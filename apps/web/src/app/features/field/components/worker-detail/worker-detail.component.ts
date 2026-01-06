import { Component, OnInit, Input, Output, EventEmitter, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { TableModule } from 'primeng/table';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-worker-detail',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    DialogModule,
    ButtonModule,
    CardModule,
    TagModule,
    TableModule,
  ],
  templateUrl: './worker-detail.component.html',
  styleUrls: ['./worker-detail.component.scss']
})
export class WorkerDetailComponent implements OnInit {
  @Input() worker: any = null;
  @Input() visible = false;
  @Output() closed = new EventEmitter<void>();

  private trpc = inject(TrpcService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  workerDetails: any = null;
  loading = false;

  async ngOnInit() {
    if (this.worker?.id) {
      await this.loadWorkerDetails();
    }
  }

  async loadWorkerDetails() {
    this.loading = true;
    try {
      this.workerDetails = await this.trpc.client.field.workers.findOne.query({
        id: this.worker.id,
      });
    } catch (error: any) {
      console.error('Error loading worker details:', error);
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onClose() {
    this.closed.emit();
  }

  getStatusSeverity(status: boolean): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    return status ? 'success' : 'danger';
  }

  getAvailabilitySeverity(status: boolean): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    return status ? 'success' : 'warn';
  }

  get dialogHeader(): string {
    return this.translate.instant('FIELD.WORKERS.DETAILS');
  }
}

