import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { CheckboxModule } from 'primeng/checkbox';
import { MessageService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ContextService } from '../../../../core/services/context.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    InputTextModule,
    InputNumberModule,
    Select,
    TextareaModule,
    CheckboxModule,
    TranslateModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService],
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.scss']
})
export class CustomerListComponent implements OnInit {
  stats = {
    totalCustomers: 1250,
    activeCustomers: 1180,
    suspendedCustomers: 45,
    newThisMonth: 28,
    totalDue: 4500000 // YER
  };

  customers: any[] = [];
  loading = false;
  createDialogVisible = false;
  currentBusinessId: string | null = null;
  currentBranchId: string | null = null;
  private contextService = inject(ContextService);
  
  // Screen Info
  screenInfo = SCREEN_INFO_DATA['billing-customers'];

  // Create form data
  currentCustomer: any = {
    name: '',
    nameEn: '',
    customerType: 'residential',
    idType: null,
    idNumber: '',
    mobile: '',
    email: '',
    address: '',
    city: '',
    district: '',
    meterId: null,
    tariffId: null,
    status: 'active',
    creditLimit: 0,
    isSubsidized: false,
    subsidyProgramId: null,
    subsidyReferenceNumber: '',
    branchId: null,
  };
  saving = false;

  // Dropdown data
  branches: any[] = [];
  branchOptions: any[] = [];
  meters: any[] = [];
  meterOptions: any[] = [];
  tariffs: any[] = [];
  tariffOptions: any[] = [];
  subsidyPrograms: any[] = [];
  subsidyProgramOptions: any[] = [];

  customerTypes = [
    { label: 'Residential', value: 'residential' },
    { label: 'Commercial', value: 'commercial' },
    { label: 'Industrial', value: 'industrial' },
    { label: 'Government', value: 'government' },
    { label: 'Agricultural', value: 'agricultural' },
  ];

  idTypes = [
    { label: 'National ID', value: 'national_id' },
    { label: 'Passport', value: 'passport' },
    { label: 'Residence', value: 'residence' },
  ];

  statuses = [
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
    { label: 'Suspended', value: 'suspended' },
  ];

  constructor(
    private messageService: MessageService,
    private trpc: TrpcService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {
    // Subscribe to context changes
    this.contextService.context$.subscribe(context => {
      this.currentBusinessId = context.business?.id || null;
      this.currentBranchId = context.branch?.id || null;
      this.loadCustomers();
    });
  }

  async ngOnInit() {
    this.currentBusinessId = this.contextService.getCurrentBusinessId();
    this.currentBranchId = this.contextService.getCurrentBranchId();
    await Promise.all([
      this.loadCustomers(),
      this.loadDropdowns()
    ]);
  }

  async loadCustomers() {
    try {
      this.loading = true;
      const queryParams: any = {
        branchId: this.currentBranchId || undefined,
        page: 1,
        limit: 100,
      };
      const result = await this.trpc.client.billing.customers.findAll.query(queryParams);
      this.customers = result.items || [];
      this.stats.totalCustomers = result.total || 0;
      this.stats.activeCustomers = this.customers.filter(c => c.status === 'active').length;
      this.stats.suspendedCustomers = this.customers.filter(c => c.status === 'suspended').length;
    } catch (error) {
      console.error('Error loading customers:', error);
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

  async loadDropdowns() {
    try {
      // Load branches
      const branchesResult = await this.trpc.client.organization.getUserAllowedBranches.query();
      this.branchOptions = (branchesResult || []).map((b: any) => ({
        label: b.nameAr || b.nameEn || b.name,
        value: b.id,
      }));

      // Load tariffs
      const tariffsResult = await this.trpc.client.billing.tariffs.findAll.query({});
      this.tariffOptions = (tariffsResult || []).map((t: any) => ({
        label: t.name,
        value: t.id,
      }));

      // Load subsidy programs
      const programsResult = await this.trpc.client.billing.subsidies.programs.findAll.query({});
      this.subsidyProgramOptions = (programsResult || []).map((p: any) => ({
        label: p.name,
        value: p.id,
      }));

      // Meters would come from assets system
      this.meterOptions = [];

      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading dropdowns:', error);
    }
  }

  openNewCustomer() {
    this.currentCustomer = {
      name: '',
      nameEn: '',
      customerType: 'residential',
      idType: null,
      idNumber: '',
      mobile: '',
      email: '',
      address: '',
      city: '',
      district: '',
      meterId: null,
      tariffId: null,
      status: 'active',
      creditLimit: 0,
      isSubsidized: false,
      subsidyProgramId: null,
      subsidyReferenceNumber: '',
      branchId: this.currentBranchId || null,
    };
    this.createDialogVisible = true;
  }

  async saveCustomer() {
    // Validation
    if (!this.currentCustomer.name || !this.currentCustomer.mobile) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('BILLING.WARNING.VALIDATION'),
        detail: this.translate.instant('BILLING.WARNING.NAME_MOBILE_REQUIRED'),
      });
      return;
    }

    this.saving = true;
    try {
      // Generate customer number if not provided
      if (!this.currentCustomer.customerNumber) {
        const year = new Date().getFullYear();
        const count = this.customers.length;
        this.currentCustomer.customerNumber = `CUS-${year}-${String(count + 1).padStart(6, '0')}`;
      }

      await this.trpc.client.billing.customers.create.mutate({
        ...this.currentCustomer,
        branchId: this.currentBranchId || null,
      });
      
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('BILLING.SUCCESS.CREATE_TITLE'),
        detail: this.translate.instant('BILLING.CUSTOMERS.CREATE_SUCCESS'),
      });
      
      this.createDialogVisible = false;
      await this.loadCustomers();
    } catch (error: any) {
      console.error('Error creating customer:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('BILLING.ERROR.CREATE_TITLE'),
        detail: error.message || this.translate.instant('BILLING.ERROR.CREATE_MSG'),
      });
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }

  openFilter() {
    // TODO: Implement filter dialog
    this.messageService.add({ severity: 'info', summary: 'Filter', detail: 'Filter options will open here' });
    console.log('Opening filter dialog...');
  }

  openCustomerActions(customer: any) {
    // TODO: Implement customer actions menu (edit, suspend, view history, etc.)
    this.messageService.add({ severity: 'info', summary: 'Customer Actions', detail: `Actions menu for ${customer.name} will open here` });
    console.log('Opening actions for customer:', customer);
  }

  getCustomerBalance(customer: any): number {
    // Calculate balance from invoices and payments
    // This is a simplified version - would need to fetch actual balance
    return 0;
  }
}
