import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-department-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    ConfirmDialogModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    Select,
    FormsModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="department-list-container">
      <div class="header">
        <h2>{{ 'HR.DEPARTMENTS.TITLE' | translate }}</h2>
        <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
        <button pButton type="button" icon="pi pi-plus" [label]="'HR.DEPARTMENTS.ADD' | translate" (click)="onAdd()"></button>
      </div>

      <p-table [value]="departments" [loading]="loading" [paginator]="true" [rows]="10">
        <ng-template pTemplate="header">
          <tr>
            <th>{{ 'HR.DEPARTMENTS.CODE' | translate }}</th>
            <th>{{ 'HR.DEPARTMENTS.NAME' | translate }}</th>
            <th>{{ 'HR.DEPARTMENTS.PARENT' | translate }}</th>
            <th>{{ 'HR.DEPARTMENTS.MANAGER' | translate }}</th>
            <th>{{ 'COMMON.STATUS' | translate }}</th>
            <th>{{ 'COMMON.ACTIONS' | translate }}</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-dept>
          <tr>
            <td>{{ dept.code }}</td>
            <td>{{ dept.name }}</td>
            <td>{{ dept.parent?.name || '-' }}</td>
            <td>{{ dept.manager ? (dept.manager.firstName + ' ' + dept.manager.lastName) : '-' }}</td>
            <td>
              <span [class]="'status-badge status-' + (dept.isActive ? 'active' : 'inactive')">
                {{ (dept.isActive ? 'COMMON.ACTIVE' : 'COMMON.INACTIVE') | translate }}
              </span>
            </td>
            <td>
              <button pButton type="button" icon="pi pi-pencil" (click)="onEdit(dept)" class="p-button-text"></button>
              <button pButton type="button" icon="pi pi-trash" (click)="onDelete(dept)" class="p-button-text p-button-danger"></button>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr>
            <td [attr.colspan]="6" class="py-12 text-center text-slate-500">
              <div class="flex flex-col items-center">
                <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-300">
                  <i class="pi pi-building text-3xl"></i>
                </div>
                <p class="font-medium text-lg text-slate-600">{{ 'HR.DEPARTMENTS.NO_DATA' | translate }}</p>
                <p class="text-sm mt-1">{{ 'HR.DEPARTMENTS.NO_DATA_DESC' | translate }}</p>
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>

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
  screenInfo = SCREEN_INFO_DATA['hr-departments'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  departments: any[] = [];
  employees: any[] = [];
  loading = false;
  dialogVisible = false;
  currentDepartment: any = {};

  async ngOnInit() {
    await this.loadEmployees();
    await this.loadDepartments();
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

  async loadDepartments() {
    try {
      this.loading = true;
      const result = await this.trpc.client.hr.departments.findAll.query({});
      this.departments = result || [];
    } catch (error) {
      console.error('Error loading departments:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('HR.DEPARTMENTS.ERROR_LOADING'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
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
          await this.loadDepartments();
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
      await this.loadDepartments();
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('HR.DEPARTMENTS.SAVE_ERROR'),
      });
    }
  }
}

