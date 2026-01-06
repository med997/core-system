import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ButtonModule } from 'primeng/button';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-employee-detail',
  standalone: true,
  imports: [CommonModule, TranslateModule, ToastModule, ButtonModule],
  providers: [MessageService],
  template: `
    <div class="employee-detail-container">
      <div class="header">
        <button pButton type="button" icon="pi pi-arrow-left" [label]="'COMMON.BACK' | translate" (click)="router.navigate(['/hr/employees'])" class="p-button-text"></button>
        <h2>{{ 'HR.EMPLOYEES.DETAIL' | translate }}</h2>
      </div>

      <div *ngIf="loading" class="loading">Loading...</div>
      <div *ngIf="!loading && employee" class="employee-detail">
        <div class="section">
          <h3>{{ 'HR.EMPLOYEES.PERSONAL_INFO' | translate }}</h3>
          <div class="info-grid">
            <div class="info-item">
              <label>{{ 'HR.EMPLOYEES.EMPLOYEE_NUMBER' | translate }}</label>
              <span>{{ employee.employeeNumber }}</span>
            </div>
            <div class="info-item">
              <label>{{ 'HR.EMPLOYEES.NAME' | translate }}</label>
              <span>{{ getEmployeeFullName(employee) }}</span>
            </div>
            <div class="info-item">
              <label>{{ 'HR.EMPLOYEES.MOBILE' | translate }}</label>
              <span>{{ employee.mobile }}</span>
            </div>
            <div class="info-item">
              <label>{{ 'HR.EMPLOYEES.EMAIL' | translate }}</label>
              <span>{{ employee.email || '-' }}</span>
            </div>
          </div>
        </div>

        <div class="section" *ngIf="employee.employmentDetail">
          <h3>{{ 'HR.EMPLOYEES.EMPLOYMENT_INFO' | translate }}</h3>
          <div class="info-grid">
            <div class="info-item">
              <label>{{ 'HR.EMPLOYEES.DEPARTMENT' | translate }}</label>
              <span>{{ employee.employmentDetail.department?.name || '-' }}</span>
            </div>
            <div class="info-item">
              <label>{{ 'HR.EMPLOYEES.POSITION' | translate }}</label>
              <span>{{ employee.employmentDetail.position?.title || '-' }}</span>
            </div>
            <div class="info-item">
              <label>{{ 'HR.EMPLOYEES.HIRE_DATE' | translate }}</label>
              <span>{{ employee.employmentDetail.hireDate | date }}</span>
            </div>
            <div class="info-item">
              <label>{{ 'HR.EMPLOYEES.JOB_TITLE' | translate }}</label>
              <span>{{ employee.employmentDetail.jobTitle }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .employee-detail-container { padding: 20px; }
    .header { display: flex; align-items: center; gap: 10px; margin-bottom: 20px; }
    .employee-detail { display: flex; flex-direction: column; gap: 20px; }
    .section { background: white; padding: 20px; border-radius: 8px; }
    .info-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-top: 15px; }
    .info-item { display: flex; flex-direction: column; gap: 5px; }
    .info-item label { font-weight: 500; color: #666; }
    .loading { text-align: center; padding: 40px; }
  `]
})
export class EmployeeDetailComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);
  route = inject(ActivatedRoute);
  router = inject(Router);

  employee: any = null;
  loading = false;

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      await this.loadEmployee(id);
    }
  }

  async loadEmployee(id: string) {
    try {
      this.loading = true;
      const result = await this.trpc.client.hr.employees.findOne.query({ id });
      this.employee = result;
    } catch (error) {
      console.error('Error loading employee:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('HR.EMPLOYEES.ERROR_LOADING'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  getEmployeeFullName(employee: any): string {
    if (employee.fullNameAr) return employee.fullNameAr;
    if (employee.fullNameEn) return employee.fullNameEn;
    return `${employee.firstName} ${employee.middleName || ''} ${employee.lastName}`.trim();
  }
}

