import { Component, OnInit, ChangeDetectorRef, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { CheckboxModule } from 'primeng/checkbox';
import { TagModule } from 'primeng/tag';
import { MenuModule } from 'primeng/menu';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ContextService } from '../../../../core/services/context.service';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DatePickerModule } from 'primeng/datepicker';
import { MultiSelectModule } from 'primeng/multiselect';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

interface Customer {
  id: string;
  customerNumber: string;
  name: string;
  nameEn?: string | null;
  customerType: string;
  idType?: string | null;
  idNumber?: string | null;
  mobile: string;
  email?: string | null;
  address?: string | null;
  city?: string | null;
  district?: string | null;
  status: string;
  creditLimit: number | any; // Can be Decimal from Prisma
  isSubsidized: boolean;
  branch?: { id: string; name: string } | null;
  meter?: { id: string; serialNumber: string } | null;
  tariff?: { id: string; name: string } | null;
  createdAt: Date;
  updatedAt: Date;
}

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    InputTextModule,
    InputNumberModule,
    SelectModule,
    TextareaModule,
    CheckboxModule,
    TagModule,
    MenuModule,
    TooltipModule,
    TranslateModule,
    ConfirmDialogModule,
    DatePickerModule,
    MultiSelectModule,
    BaseTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.scss']
})
export class CustomerListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);
  private contextService = inject(ContextService);
  private confirmationService = inject(ConfirmationService);
  router = inject(Router);

  // Data
  customers: Customer[] = [];
  tableConfig!: BaseTableConfig;

  // Filters
  globalFilter = '';
  filters: any = {
    status: null,
    customerType: null,
    branchId: null,
    search: '',
    dateFrom: null,
    dateTo: null,
  };

  // Dialogs
  createDialogVisible = false;
  editDialogVisible = false;
  viewDialogVisible = false;
  filterDialogVisible = false;
  selectedCustomer: Customer | null = null;

  // Stats
  stats = {
    totalCustomers: 0,
    activeCustomers: 0,
    suspendedCustomers: 0,
    newThisMonth: 0,
    totalDue: 0,
  };

  // Form data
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
  branchOptions: any[] = [];
  meterOptions: any[] = [];
  tariffOptions: any[] = [];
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

  statusOptions = [
    { label: 'All', value: null },
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
    { label: 'Suspended', value: 'suspended' },
  ];

  statusOptionsForForm = [
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
    { label: 'Suspended', value: 'suspended' },
  ];

  // Context menu
  actionMenuItems: any[] = [];

  // Screen Info
  screenInfo = SCREEN_INFO_DATA['billing-customers'];

  currentBusinessId: string | null = null;
  currentBranchId: string | null = null;

  constructor() {
    this.contextService.context$.subscribe(context => {
      this.currentBusinessId = context.business?.id || null;
      this.currentBranchId = context.branch?.id || null;
      this.baseTable?.reload();
    });
  }

  async ngOnInit() {
    this.currentBusinessId = this.contextService.getCurrentBusinessId();
    this.currentBranchId = this.contextService.getCurrentBranchId();
    await this.loadDropdowns();
    await this.loadStats();
    this.initializeTableConfig();
    this.setupActionMenu();
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-users',
        title: 'BILLING.CUSTOMERS.TITLE',
        subtitle: 'BILLING.CUSTOMERS.SUBTITLE',
        addButton: {
          label: 'BILLING.CUSTOMERS.NEW',
          handler: () => this.openNewCustomer(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'customerNumber',
          header: 'BILLING.CUSTOMERS.NUMBER',
          type: 'text',
          sortable: true,
        },
        {
          field: 'name',
          header: 'BILLING.CUSTOMERS.NAME',
          type: 'custom',
          sortable: true,
          template: (row: any, field: string) => {
            if (row.nameEn) {
              return `${row.name}<br><small class="text-surface-500">${row.nameEn}</small>`;
            }
            return row.name;
          },
        },
        {
          field: 'customerType',
          header: 'BILLING.CUSTOMERS.TYPE',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              residential: 'info',
              commercial: 'warn',
              industrial: 'success',
              government: 'secondary',
              agricultural: 'contrast',
            };
            return map[value] || 'secondary';
          },
        },
        {
          field: 'mobile',
          header: 'BILLING.CUSTOMERS.MOBILE',
          type: 'text',
          sortable: false,
        },
        {
          field: 'email',
          header: 'BILLING.CUSTOMERS.EMAIL',
          type: 'text',
          sortable: false,
        },
        {
          field: 'status',
          header: 'BILLING.CUSTOMERS.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              active: 'success',
              suspended: 'danger',
              inactive: 'secondary',
            };
            return map[value] || 'secondary';
          },
        },
        {
          field: 'balance',
          header: 'BILLING.CUSTOMERS.BALANCE',
          type: 'custom',
          sortable: false,
          template: (row: any, field: string) => {
            const balance = this.getCustomerBalance(row);
            const color = balance > 0 ? 'text-red-600' : balance < 0 ? 'text-green-600' : '';
            return `<span class="font-medium font-mono ${color}">${balance.toFixed(2)}</span>`;
          },
        },
      ],
      filters: [
        {
          field: 'status',
          type: 'select',
          label: 'BILLING.CUSTOMERS.FILTERS.STATUS',
          placeholder: 'BILLING.CUSTOMERS.FILTERS.ALL_STATUSES',
          options: this.statusOptions.filter((o: any) => o.value !== null).map((o: any) => ({
            label: o.label,
            value: o.value,
          })),
        },
        {
          field: 'customerType',
          type: 'select',
          label: 'BILLING.CUSTOMERS.FILTERS.TYPE',
          placeholder: 'BILLING.CUSTOMERS.FILTERS.ALL_TYPES',
          options: this.customerTypes.map((t: any) => ({
            label: t.label,
            value: t.value,
          })),
        },
        {
          field: 'branchId',
          type: 'select',
          label: 'BILLING.CUSTOMERS.FILTERS.BRANCH',
          placeholder: 'BILLING.CUSTOMERS.FILTERS.ALL_BRANCHES',
          options: this.branchOptions,
        },
        {
          field: 'search',
          type: 'text',
          label: 'BILLING.CUSTOMERS.SEARCH',
          placeholder: 'BILLING.CUSTOMERS.SEARCH_PLACEHOLDER',
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'COMMON.VIEW',
          handler: (row: any) => this.viewCustomer(row),
        },
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'COMMON.EDIT',
          handler: (row: any) => this.editCustomer(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {
            businessId: this.currentBusinessId || undefined,
            branchId: this.currentBranchId || undefined,
            status: params.status || undefined,
            customerType: params.customerType || undefined,
            search: params.search || undefined,
            fromDate: params.dateFrom || undefined,
            toDate: params.dateTo || undefined,
            page: params.page || 1,
            limit: params.limit || 20,
          };
          const result = await this.trpc.client.billing.customers.findAll.query(queryParams);
          return {
            items: (result.items || []).map((item: any) => ({
              ...item,
              creditLimit: Number(item.creditLimit || 0),
            })),
            total: result.total || 0,
          };
        } catch (error) {
          console.error('Error loading customers:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('BILLING.CUSTOMERS.ERROR_LOADING'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'BILLING.CUSTOMERS.NO_DATA',
    };
    this.cdr.detectChanges();
  }

  async loadStats() {
    try {
      const result = await this.trpc.client.billing.customers.findAll.query({
        businessId: this.currentBusinessId || undefined,
        branchId: this.currentBranchId || undefined,
        limit: 1,
      });
      this.stats.totalCustomers = result.total || 0;
      this.stats.activeCustomers = (result.items || []).filter((c: any) => c.status === 'active').length;
      this.stats.suspendedCustomers = (result.items || []).filter((c: any) => c.status === 'suspended').length;
    } catch (error) {
      console.error('Error loading stats:', error);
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
    } catch (error) {
      console.error('Error loading dropdowns:', error);
    }
  }

  setupActionMenu() {
    this.actionMenuItems = [
      {
        label: this.translate.instant('COMMON.VIEW'),
        icon: 'pi pi-eye',
        command: () => this.viewCustomer(this.selectedCustomer!),
      },
      {
        label: this.translate.instant('COMMON.EDIT'),
        icon: 'pi pi-pencil',
        command: () => this.editCustomer(this.selectedCustomer!),
      },
      {
        separator: true,
      },
      {
        label: this.translate.instant('BILLING.CUSTOMERS.VIEW_INVOICES'),
        icon: 'pi pi-file',
        command: () => this.viewInvoices(this.selectedCustomer!),
      },
      {
        label: this.translate.instant('BILLING.CUSTOMERS.VIEW_PAYMENTS'),
        icon: 'pi pi-money-bill',
        command: () => this.viewPayments(this.selectedCustomer!),
      },
      {
        label: this.translate.instant('BILLING.CUSTOMERS.VIEW_STATEMENT'),
        icon: 'pi pi-list',
        command: () => this.viewStatement(this.selectedCustomer!),
      },
      {
        separator: true,
      },
      {
        label: this.translate.instant('BILLING.CUSTOMERS.SUSPEND'),
        icon: 'pi pi-ban',
        command: () => this.suspendCustomer(this.selectedCustomer!),
        visible: this.selectedCustomer?.status === 'active',
      },
      {
        label: this.translate.instant('BILLING.CUSTOMERS.ACTIVATE'),
        icon: 'pi pi-check',
        command: () => this.activateCustomer(this.selectedCustomer!),
        visible: this.selectedCustomer?.status !== 'active',
      },
    ];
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
    if (!this.currentCustomer.name || !this.currentCustomer.mobile) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('COMMON.WARNING'),
        detail: this.translate.instant('BILLING.CUSTOMERS.NAME_MOBILE_REQUIRED'),
      });
      return;
    }

    this.saving = true;
    try {
      if (this.editDialogVisible && this.selectedCustomer) {
        await this.trpc.client.billing.customers.update.mutate({
          id: this.selectedCustomer.id,
          ...this.currentCustomer,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('BILLING.CUSTOMERS.UPDATED'),
        });
        this.editDialogVisible = false;
      } else {
        await this.trpc.client.billing.customers.create.mutate({
          ...this.currentCustomer,
          branchId: this.currentBranchId || null,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('BILLING.CUSTOMERS.CREATED'),
        });
        this.createDialogVisible = false;
      }
      this.baseTable?.reload();
      await this.loadStats();
      await this.loadStats();
    } catch (error: any) {
      console.error('Error saving customer:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message || this.translate.instant('BILLING.CUSTOMERS.ERROR_SAVING'),
      });
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }

  viewCustomer(customer: Customer) {
    this.selectedCustomer = customer;
    this.viewDialogVisible = true;
  }

  editCustomer(customer: Customer) {
    this.selectedCustomer = customer;
    this.currentCustomer = {
      name: customer.name,
      nameEn: customer.nameEn || '',
      customerType: customer.customerType,
      idType: customer.idType,
      idNumber: customer.idNumber || '',
      mobile: customer.mobile,
      email: customer.email || '',
      address: customer.address || '',
      city: customer.city || '',
      district: customer.district || '',
      meterId: customer.meter?.id || null,
      tariffId: customer.tariff?.id || null,
      status: customer.status,
      creditLimit: customer.creditLimit,
      isSubsidized: customer.isSubsidized,
      branchId: customer.branch?.id || null,
    };
    this.editDialogVisible = true;
  }

  viewInvoices(customer: Customer) {
    this.router.navigate(['/billing/customers', customer.id, 'invoices']);
  }

  viewPayments(customer: Customer) {
    this.router.navigate(['/billing/customers', customer.id, 'payments']);
  }

  viewStatement(customer: Customer) {
    this.router.navigate(['/billing/customers', customer.id, 'statement']);
  }

  suspendCustomer(customer: Customer) {
    this.confirmationService.confirm({
      message: this.translate.instant('BILLING.CUSTOMERS.CONFIRM_SUSPEND', { name: customer.name }),
      header: this.translate.instant('COMMON.CONFIRMATION'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.billing.customers.update.mutate({
            id: customer.id,
            status: 'suspended',
          });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('BILLING.CUSTOMERS.SUSPENDED'),
          });
          this.baseTable?.reload();
      await this.loadStats();
          await this.loadStats();
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: error.message || this.translate.instant('BILLING.CUSTOMERS.ERROR_SUSPENDING'),
          });
        }
      },
    });
  }

  activateCustomer(customer: Customer) {
    this.confirmationService.confirm({
      message: this.translate.instant('BILLING.CUSTOMERS.CONFIRM_ACTIVATE', { name: customer.name }),
      header: this.translate.instant('COMMON.CONFIRMATION'),
      icon: 'pi pi-check-circle',
      accept: async () => {
        try {
          await this.trpc.client.billing.customers.update.mutate({
            id: customer.id,
            status: 'active',
          });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('BILLING.CUSTOMERS.ACTIVATED'),
          });
          this.baseTable?.reload();
      await this.loadStats();
          await this.loadStats();
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: error.message || this.translate.instant('BILLING.CUSTOMERS.ERROR_ACTIVATING'),
          });
        }
      },
    });
  }

  onRowSelect(event: any) {
    this.selectedCustomer = event.data;
    this.setupActionMenu();
  }

  onRowUnselect() {
    this.selectedCustomer = null;
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      'active': 'bg-green-100 text-green-800',
      'inactive': 'bg-gray-100 text-gray-800',
      'suspended': 'bg-red-100 text-red-800',
    };
    return classes[status] || 'bg-gray-100 text-gray-800';
  }

  getCustomerTypeClass(type: string): string {
    const classes: Record<string, string> = {
      'residential': 'bg-blue-100 text-blue-800',
      'commercial': 'bg-purple-100 text-purple-800',
      'industrial': 'bg-orange-100 text-orange-800',
      'government': 'bg-gray-100 text-gray-800',
      'agricultural': 'bg-green-100 text-green-800',
    };
    return classes[type] || 'bg-gray-100 text-gray-800';
  }

  getCustomerBalance(customer: Customer): number {
    // TODO: Calculate from invoices and payments
    return 0;
  }

  clearFilters() {
    this.filters = {
      status: null,
      customerType: null,
      branchId: null,
      search: '',
      dateFrom: null,
      dateTo: null,
    };
    this.baseTable?.reload();
  }
}
