import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-invoice-detail',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    ButtonModule,
    TableModule,
  ],
  providers: [MessageService],
  template: `
    <div class="p-6 bg-gray-50 min-h-screen">
      <div class="flex justify-between items-center mb-6">
        <div>
          <button
            class="text-gray-600 hover:text-gray-900 mb-2 flex items-center gap-2"
            (click)="router.navigate(['/billing/invoices'])">
            <i class="pi pi-arrow-left"></i>
            <span>{{ 'COMMON.BACK' | translate }}</span>
          </button>
          <h1 class="text-2xl font-bold text-gray-900">
            {{ 'BILLING.INVOICE_DETAIL' | translate }}
          </h1>
        </div>
      </div>
      <div class="bg-white p-6 rounded-lg shadow">
        <p>{{ 'BILLING.INVOICE_DETAIL_COMING_SOON' | translate }}</p>
      </div>
    </div>
  `,
})
export class InvoiceDetailComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private route = inject(ActivatedRoute);
  router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  invoiceId: string | null = null;

  async ngOnInit() {
    this.invoiceId = this.route.snapshot.paramMap.get('id');
    // TODO: Load invoice details
  }
}

