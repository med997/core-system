import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { FormsModule } from '@angular/forms';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-department-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ButtonModule,
    ToastModule,
    ConfirmDialogModule,
    DialogModule,
    InputTextModule,
    Select,
    FormsModule,
    BaseTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="department-list-container">
      <app-base-table #baseTable [config]="tableConfig"></app-base-table>

      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="(currentDepartment.id ? 'HR.DEPARTMENTS.EDIT' : 'HR.DEPARTMENTS.ADD') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '800px' }">
        <form (ngSubmit)="onSave()">
          <div class="space-y-6">
            <!-- Basic Information Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'HR.DEPARTMENTS.BASIC_INFO' | translate }}
              </h3>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.DEPARTMENTS.CODE' | translate }} *
                  </label>
                  <input 
                    type="text" 
                    pInputText 
                    [(ngModel)]="currentDepartment.code" 
                    [name]="'code'"
                    class="w-full" 
                    required
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.DEPARTMENTS.NAME' | translate }} *
                  </label>
                  <input 
                    type="text" 
                    pInputText 
                    [(ngModel)]="currentDepartment.name" 
                    [name]="'name'"
                    class="w-full" 
                    required
                  />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.DEPARTMENTS.PARENT' | translate }}
                  </label>
                  <p-select 
                    [options]="departments" 
                    optionLabel="name" 
                    optionValue="id" 
                    [(ngModel)]="currentDepartment.parentId"
                    [name]="'parentId'"
                    appendTo="body"
                    [showClear]="true"
                    class="w-full">
                  </p-select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.DEPARTMENTS.MANAGER' | translate }}
                  </label>
                  <p-select 
                    [options]="employees" 
                    optionLabel="firstName" 
                    optionValue="id" 
                    [(ngModel)]="currentDepartment.managerId"
                    [name]="'managerId'"
                    appendTo="body"
                    [showClear]="true"
                    class="w-full">
                    <ng-template let-employee pTemplate="item">
                      {{ employee.firstName }} {{ employee.lastName }}
                    </ng-template>
                    <ng-template let-employee pTemplate="selectedItem">
                      {{ employee.firstName }} {{ employee.lastName }}
                    </ng-template>
                  </p-select>
                </div>
              </div>
              <div class="mt-4">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'COMMON.STATUS' | translate }}
                </label>
                <p-select 
                  [options]="[
                    { label: 'COMMON.ACTIVE' | translate, value: true },
                    { label: 'COMMON.INACTIVE' | translate, value: false }
                  ]" 
                  optionLabel="label" 
                  optionValue="value"
                  [(ngModel)]="currentDepartment.isActive"
                  [name]="'isActive'"
                  appendTo="body"
                  class="w-full">
                </p-select>
              </div>
            </div>
          </div>
        </form>
        <ng-template pTemplate="footer">
          <p-button 
            [label]="'COMMON.CANCEL' | translate" 
            icon="pi pi-times" 
            (onClick)="dialogVisible = false" 
            [text]="true">
          </p-button>
          <p-button 
            [label]="'COMMON.SAVE' | translate" 
            icon="pi pi-check" 
            (onClick)="onSave()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <p-toast></p-toast>
      <p-confirmDialog></p-confirmDialog>
    </div>
  `,
  styles: [`
    .department-list-container { padding: 20px; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .form-content { display: flex; flex-direction: column; gap: 15px; }
    .form-row { display: flex; flex-direction: column; gap: 5px; }
    .status-badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
    .status-active { background-color: #4caf50; color: white; }
    .status-inactive { background-color: #ff9800; color: white; }
  `]
})
export class DepartmentListComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['hr-departments'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  departments: any[] = [];
  employees: any[] = [];
  dialogVisible = false;
  currentDepartment: any = {};

  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    await this.loadDepartments();
    await this.loadEmployees();
    this.initializeTableConfig();
  }

  async loadDepartments() {
    try {
      const result = await this.trpc.client.hr.departments.findAll.query({});
      this.departments = result || [];
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading departments:', error);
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
        icon: 'pi pi-building',
        title: 'HR.DEPARTMENTS.TITLE',
        subtitle: 'HR.DEPARTMENTS.SUBTITLE',
        addButton: {
          label: 'HR.DEPARTMENTS.ADD',
          handler: () => this.onAdd(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'code',
          header: 'HR.DEPARTMENTS.CODE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'name',
          header: 'HR.DEPARTMENTS.NAME',
          type: 'text',
          sortable: true,
        },
        {
          field: 'parent',
          header: 'HR.DEPARTMENTS.PARENT',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.parent?.name || '-',
        },
        {
          field: 'manager',
          header: 'HR.DEPARTMENTS.MANAGER',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.manager ? `${row.manager.firstName} ${row.manager.lastName}` : '-',
        },
        {
          field: 'isActive',
          header: 'COMMON.STATUS',
          type: 'boolean',
          sortable: true,
        },
      ],
      filters: [
        {
          field: 'isActive',
          type: 'select',
          label: 'COMMON.STATUS',
          placeholder: 'COMMON.STATUS',
          options: [
            { label: 'COMMON.ACTIVE', value: true },
            { label: 'COMMON.INACTIVE', value: false },
          ],
        },
      ],
      actions: [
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
          if (params.isActive !== undefined && params.isActive !== null) {
            queryParams.isActive = params.isActive;
          }
          const result = await this.trpc.client.hr.departments.findAll.query(queryParams);
          return {
            items: result || [],
            total: result?.length || 0,
          };
        } catch (error) {
          console.error('Error loading departments:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('HR.DEPARTMENTS.ERROR_LOADING'),
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 10,
        rowsPerPageOptions: [10, 25, 50, 100],
      },
      emptyMessage: 'HR.DEPARTMENTS.NO_DATA',
    };
    this.cdr.detectChanges();
  }

  onAdd() {
    this.currentDepartment = {};
    this.dialogVisible = true;
  }

  onEdit(dept: any) {
    this.currentDepartment = { ...dept };
    this.dialogVisible = true;
  }

  async onDelete(dept: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('HR.DEPARTMENTS.CONFIRM_DELETE', { name: dept.name }),
      header: this.translate.instant('COMMON.CONFIRM'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.hr.departments.delete.mutate({ id: dept.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('HR.DEPARTMENTS.DELETE_SUCCESS'),
          });
          this.baseTable?.reload();
        } catch (error) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('HR.DEPARTMENTS.DELETE_ERROR'),
          });
        }
      },
    });
  }

  async onSave() {
    try {
      if (this.currentDepartment.id) {
        await this.trpc.client.hr.departments.update.mutate(this.currentDepartment);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('HR.DEPARTMENTS.UPDATE_SUCCESS'),
        });
      } else {
        await this.trpc.client.hr.departments.create.mutate(this.currentDepartment);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('HR.DEPARTMENTS.CREATE_SUCCESS'),
        });
      }
      this.dialogVisible = false;
      this.baseTable?.reload();
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('HR.DEPARTMENTS.SAVE_ERROR'),
      });
    }
  }
}

