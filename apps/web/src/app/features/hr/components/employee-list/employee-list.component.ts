import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { DatePickerModule } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { FormsModule } from '@angular/forms';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ButtonModule,
    ToastModule,
    ConfirmDialogModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    DatePickerModule,
    Select,
    FormsModule,
    BaseTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './employee-list.component.html',
  styleUrls: ['./employee-list.component.scss']
})
export class EmployeeListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['hr-employees'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  departments: any[] = [];
  employees: any[] = [];
  positions: any[] = [];
  filteredPositions: any[] = [];
  branches: any[] = [];
  stations: any[] = [];
  dialogVisible = false;
  currentEmployee: any = {
    employmentDetail: {}
  };

  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    await this.loadBranches();
    await this.loadStations();
    await this.loadDepartments();
    await this.loadPositions();
    await this.loadEmployees();
    this.initializeTableConfig();
  }

  async loadBranches() {
    try {
      const result = await this.trpc.client.organization.getUserAllowedBranches.query();
      this.branches = result || [];
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading branches:', error);
    }
  }

  async loadStations() {
    try {
      const result = await this.trpc.client.organizations.getStations.query();
      this.stations = result || [];
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading stations:', error);
    }
  }

  async loadDepartments() {
    try {
      const result = await this.trpc.client.hr.departments.findAll.query({});
      this.departments = result || [];
      // Update filter options after departments are loaded
      if (this.tableConfig) {
        const departmentFilter = this.tableConfig.filters.find(f => f.field === 'departmentId');
        if (departmentFilter) {
          departmentFilter.options = this.departments.map((d: any) => ({
            label: d.name,
            value: d.id,
          }));
        }
      }
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading departments:', error);
    }
  }

  async loadPositions() {
    try {
      const result = await this.trpc.client.hr.positions.findAll.query({});
      this.positions = result || [];
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading positions:', error);
    }
  }

  async loadEmployees() {
    try {
      const result = await this.trpc.client.hr.employees.findAll.query({});
      this.employees = result || [];
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading employees:', error);
    }
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-users',
        title: 'HR.EMPLOYEES.TITLE',
        subtitle: 'HR.EMPLOYEES.SUBTITLE',
        addButton: {
          label: 'HR.EMPLOYEES.ADD',
          handler: () => this.onAdd(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'employeeNumber',
          header: 'HR.EMPLOYEES.EMPLOYEE_NUMBER',
          type: 'text',
          sortable: true,
        },
        {
          field: 'name',
          header: 'HR.EMPLOYEES.NAME',
          type: 'custom',
          sortable: false,
          template: (row: any) => this.getEmployeeFullName(row),
        },
        {
          field: 'department',
          header: 'HR.EMPLOYEES.DEPARTMENT',
          type: 'custom',
          sortable: false,
          template: (row: any) => this.getDepartmentName(row),
        },
        {
          field: 'position',
          header: 'HR.EMPLOYEES.POSITION',
          type: 'custom',
          sortable: false,
          template: (row: any) => this.getPositionName(row),
        },
        {
          field: 'status',
          header: 'HR.EMPLOYEES.STATUS',
          type: 'tag',
          sortable: true,
          tagSeverity: (value: any) => {
            const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
              active: 'success',
              inactive: 'warn',
              terminated: 'danger',
              suspended: 'secondary',
            };
            return map[value] || 'secondary';
          },
          tagValueKey: (value: any) => {
            const map: Record<string, string> = {
              active: 'HR.EMPLOYEES.STATUS_ACTIVE',
              inactive: 'HR.EMPLOYEES.STATUS_INACTIVE',
              terminated: 'HR.EMPLOYEES.STATUS_TERMINATED',
              suspended: 'HR.EMPLOYEES.STATUS_SUSPENDED',
            };
            return map[value] || value;
          },
        },
      ],
      filters: [
        {
          field: 'departmentId',
          type: 'select',
          label: 'HR.EMPLOYEES.FILTER_DEPARTMENT',
          placeholder: 'HR.EMPLOYEES.FILTER_DEPARTMENT',
          options: this.departments.map((d: any) => ({
            label: d.name,
            value: d.id,
          })),
        },
        {
          field: 'status',
          type: 'select',
          label: 'HR.EMPLOYEES.FILTER_STATUS',
          placeholder: 'HR.EMPLOYEES.FILTER_STATUS',
          options: [
            { label: 'HR.EMPLOYEES.STATUS_ACTIVE', value: 'active' },
            { label: 'HR.EMPLOYEES.STATUS_INACTIVE', value: 'inactive' },
            { label: 'HR.EMPLOYEES.STATUS_TERMINATED', value: 'terminated' },
            { label: 'HR.EMPLOYEES.STATUS_SUSPENDED', value: 'suspended' },
          ],
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'COMMON.VIEW',
          handler: (row: any) => this.onView(row),
        },
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'COMMON.EDIT',
          handler: (row: any) => this.onEdit(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'COMMON.DELETE',
          handler: (row: any) => this.onDelete(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const queryParams: any = {};
          if (params.departmentId) {
            queryParams.departmentId = params.departmentId;
          }
          if (params.status) {
            queryParams.status = params.status;
          }
          const result = await this.trpc.client.hr.employees.findAll.query(queryParams);
          // API returns array directly, wrap it in { items, total } format
          return {
            items: result || [],
            total: result?.length || 0,
          };
        } catch (error) {
          console.error('Error loading employees:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('HR.EMPLOYEES.ERROR_LOADING'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 10,
        rowsPerPageOptions: [10, 25, 50, 100],
      },
      emptyMessage: 'HR.EMPLOYEES.NO_DATA',
    };
    this.cdr.detectChanges();
  }

  onAdd() {
    this.currentEmployee = {
      status: 'active',
      employmentDetail: {
        employmentStatus: 'active',
        contractType: 'permanent'
      }
    };
    this.filteredPositions = this.positions;
    this.dialogVisible = true;
  }

  onEdit(employee: any) {
    // Deep copy and format dates for input fields
    this.currentEmployee = { 
      ...employee,
      employmentDetail: employee.employmentDetail ? { ...employee.employmentDetail } : {}
    };
    
    // Format date fields for HTML date inputs (YYYY-MM-DD)
    if (this.currentEmployee.idExpiryDate) {
      const date = new Date(this.currentEmployee.idExpiryDate);
      if (!isNaN(date.getTime())) {
        this.currentEmployee.idExpiryDate = date.toISOString().split('T')[0];
      } else {
        this.currentEmployee.idExpiryDate = null;
      }
    }
    if (this.currentEmployee.dateOfBirth) {
      const date = new Date(this.currentEmployee.dateOfBirth);
      if (!isNaN(date.getTime())) {
        this.currentEmployee.dateOfBirth = date.toISOString().split('T')[0];
      } else {
        this.currentEmployee.dateOfBirth = null;
      }
    }
    
    // Format employment detail dates
    if (this.currentEmployee.employmentDetail) {
      if (this.currentEmployee.employmentDetail.hireDate) {
        const date = new Date(this.currentEmployee.employmentDetail.hireDate);
        if (!isNaN(date.getTime())) {
          this.currentEmployee.employmentDetail.hireDate = date.toISOString().split('T')[0];
        }
      }
      if (this.currentEmployee.employmentDetail.contractStartDate) {
        const date = new Date(this.currentEmployee.employmentDetail.contractStartDate);
        if (!isNaN(date.getTime())) {
          this.currentEmployee.employmentDetail.contractStartDate = date.toISOString().split('T')[0];
        }
      }
      if (this.currentEmployee.employmentDetail.contractEndDate) {
        const date = new Date(this.currentEmployee.employmentDetail.contractEndDate);
        if (!isNaN(date.getTime())) {
          this.currentEmployee.employmentDetail.contractEndDate = date.toISOString().split('T')[0];
        }
      }
    }
    
    // Filter positions based on selected department
    this.onDepartmentChange();
    this.dialogVisible = true;
  }

  onDepartmentChange() {
    const departmentId = this.currentEmployee.employmentDetail?.departmentId;
    if (departmentId) {
      this.filteredPositions = this.positions.filter((p: any) => p.departmentId === departmentId);
    } else {
      this.filteredPositions = this.positions;
    }
    // Clear position if it doesn't belong to selected department
    if (this.currentEmployee.employmentDetail?.positionId) {
      const selectedPosition = this.filteredPositions.find((p: any) => p.id === this.currentEmployee.employmentDetail.positionId);
      if (!selectedPosition) {
        this.currentEmployee.employmentDetail.positionId = null;
        this.currentEmployee.employmentDetail.jobTitle = null;
      }
    }
  }

  onPositionChange() {
    // Auto-fill jobTitle from selected position
    const positionId = this.currentEmployee.employmentDetail?.positionId;
    if (positionId) {
      const selectedPosition = this.positions.find((p: any) => p.id === positionId);
      if (selectedPosition) {
        this.currentEmployee.employmentDetail.jobTitle = selectedPosition.title;
        // Also update departmentId if not set
        if (!this.currentEmployee.employmentDetail.departmentId && selectedPosition.departmentId) {
          this.currentEmployee.employmentDetail.departmentId = selectedPosition.departmentId;
          this.onDepartmentChange();
        }
      }
    } else {
      this.currentEmployee.employmentDetail.jobTitle = null;
    }
  }

  onView(employee: any) {
    this.router.navigate(['/hr/employees', employee.id]);
  }

  async onDelete(employee: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('HR.EMPLOYEES.CONFIRM_DELETE', { name: employee.firstName + ' ' + employee.lastName }),
      header: this.translate.instant('COMMON.CONFIRM'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.hr.employees.delete.mutate({ id: employee.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('HR.EMPLOYEES.DELETE_SUCCESS'),
          });
          this.baseTable?.reload();
        } catch (error) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('HR.EMPLOYEES.DELETE_ERROR'),
          });
        }
      },
    });
  }

  async onSave() {
    try {
      // Prepare data - convert empty strings to null/undefined and format dates
      const dataToSave: any = { ...this.currentEmployee };
      
      // Prepare employmentDetail if it exists
      if (dataToSave.employmentDetail && Object.keys(dataToSave.employmentDetail).length > 0) {
        // Convert employment detail date strings to Date objects
        if (dataToSave.employmentDetail.hireDate) {
          const date = new Date(dataToSave.employmentDetail.hireDate);
          dataToSave.employmentDetail.hireDate = !isNaN(date.getTime()) ? date : null;
        }
        if (dataToSave.employmentDetail.contractStartDate) {
          const date = new Date(dataToSave.employmentDetail.contractStartDate);
          dataToSave.employmentDetail.contractStartDate = !isNaN(date.getTime()) ? date : null;
        } else {
          dataToSave.employmentDetail.contractStartDate = null;
        }
        if (dataToSave.employmentDetail.contractEndDate) {
          const date = new Date(dataToSave.employmentDetail.contractEndDate);
          dataToSave.employmentDetail.contractEndDate = !isNaN(date.getTime()) ? date : null;
        } else {
          dataToSave.employmentDetail.contractEndDate = null;
        }
        
        // Convert empty strings to null for optional fields
        const optionalFields = ['probationEndDate', 'contractType', 'jobTitleAr', 'departmentId', 'positionId', 'managerId', 'workLocation', 'stationId', 'workSchedule', 'workingHoursPerWeek', 'terminationDate', 'terminationReason'];
        for (const field of optionalFields) {
          if (dataToSave.employmentDetail[field] === '' || dataToSave.employmentDetail[field] === undefined) {
            dataToSave.employmentDetail[field] = null;
          }
        }
        
        // Ensure required fields
        if (!dataToSave.employmentDetail.hireDate || !dataToSave.employmentDetail.positionId) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('HR.EMPLOYEES.EMPLOYMENT_DETAILS_REQUIRED'),
          });
          return;
        }
        
        // Auto-fill jobTitle from selected position
        if (dataToSave.employmentDetail.positionId) {
          const selectedPosition = this.positions.find((p: any) => p.id === dataToSave.employmentDetail.positionId);
          if (selectedPosition) {
            dataToSave.employmentDetail.jobTitle = selectedPosition.title;
          }
        }
      } else {
        // Remove employmentDetail if it's null or empty - schema expects object or undefined
        delete dataToSave.employmentDetail;
      }
      
      // Convert empty strings to null for optional fields
      const optionalStringFields = [
        'middleName', 'fullNameAr', 'fullNameEn', 'idNumber', 'nationality',
        'placeOfBirth', 'phone', 'email', 'personalEmail', 'address', 'city',
        'district', 'emergencyContactName', 'emergencyContactPhone',
        'emergencyContactRelation', 'photoPath', 'branchId', 'stationId', 'userId'
      ];
      
      for (const field of optionalStringFields) {
        if (dataToSave[field] === '' || dataToSave[field] === undefined) {
          dataToSave[field] = null;
        }
      }
      
      // Convert date strings to Date objects or null
      if (dataToSave.idExpiryDate) {
        const date = new Date(dataToSave.idExpiryDate);
        dataToSave.idExpiryDate = !isNaN(date.getTime()) ? date : null;
      } else {
        dataToSave.idExpiryDate = null;
      }
      
      if (dataToSave.dateOfBirth) {
        const date = new Date(dataToSave.dateOfBirth);
        dataToSave.dateOfBirth = !isNaN(date.getTime()) ? date : null;
      } else {
        dataToSave.dateOfBirth = null;
      }
      
      // Convert enum fields - empty strings to null
      if (dataToSave.idType === '') dataToSave.idType = null;
      if (dataToSave.gender === '') dataToSave.gender = null;
      if (dataToSave.maritalStatus === '') dataToSave.maritalStatus = null;
      
      if (this.currentEmployee.id) {
        await this.trpc.client.hr.employees.update.mutate(dataToSave);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('HR.EMPLOYEES.UPDATE_SUCCESS'),
        });
      } else {
        await this.trpc.client.hr.employees.create.mutate(dataToSave);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('HR.EMPLOYEES.CREATE_SUCCESS'),
        });
      }
      this.dialogVisible = false;
      this.baseTable?.reload();
    } catch (error: any) {
      console.error('Error saving employee:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error?.message || this.translate.instant('HR.EMPLOYEES.SAVE_ERROR'),
      });
    }
  }

  getEmployeeFullName(employee: any): string {
    if (employee.fullNameAr) return employee.fullNameAr;
    if (employee.fullNameEn) return employee.fullNameEn;
    return `${employee.firstName} ${employee.middleName || ''} ${employee.lastName}`.trim();
  }

  getDepartmentName(employee: any): string {
    return employee.employmentDetail?.department?.name || '-';
  }

  getPositionName(employee: any): string {
    return employee.employmentDetail?.position?.title || '-';
  }
}

