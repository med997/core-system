import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TabViewModule } from 'primeng/tabview';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-customer-detail',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    TabViewModule,
    TableModule,
    ButtonModule,
    DialogModule,
    FormsModule,
  ],
  providers: [MessageService],
  templateUrl: './customer-detail.component.html',
  styleUrls: ['./customer-detail.component.scss']
})
export class CustomerDetailComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  customerId: string | null = null;
  customer: any = null;
  loading = false;
  activeTab = 0;

  invoices: any[] = [];
  payments: any[] = [];
  components: any[] = [];
  componentHistory: any[] = [];

  constructor() {
    this.customerId = this.route.snapshot.paramMap.get('id');
  }

  async ngOnInit() {
    if (this.customerId) {
      await this.loadCustomer();
    }
  }

  async loadCustomer() {
    try {
      this.loading = true;
      const result = await this.trpc.client.billing.customers.findOne.query({
        id: this.customerId!,
      });
      this.customer = result;
      
      // Load related data
      this.invoices = result.invoices || [];
      this.payments = result.payments || [];
      this.components = result.components || [];
      this.componentHistory = result.componentHistory || [];
    } catch (error) {
      console.error('Error loading customer:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('BILLING.CUSTOMERS.ERROR_LOADING'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async loadStatement() {
    if (!this.customerId) return;
    
    try {
      const result = await this.trpc.client.billing.customers.getStatement.query({
        customerId: this.customerId,
      });
      this.invoices = result.invoices || [];
      this.payments = result.payments || [];
    } catch (error) {
      console.error('Error loading statement:', error);
    }
  }

  getBalance(): number {
    if (!this.customer) return 0;
    // Calculate from invoices and payments
    const totalInvoices = this.invoices.reduce((sum, inv) => sum + Number(inv.totalAmount || 0), 0);
    const totalPaid = this.payments.reduce((sum, pay) => sum + Number(pay.amount || 0), 0);
    return totalInvoices - totalPaid;
  }

  onEdit() {
    this.router.navigate(['/billing/customers', this.customerId, 'edit']);
  }

  onCreateInvoice() {
    this.router.navigate(['/billing/invoices/new'], {
      queryParams: { customerId: this.customerId },
    });
  }

  onViewStatement() {
    this.router.navigate(['/billing/customers', this.customerId, 'statement']);
  }
}

