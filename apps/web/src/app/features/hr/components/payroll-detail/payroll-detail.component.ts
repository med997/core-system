import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TableModule } from 'primeng/table';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-payroll-detail',
  standalone: true,
  imports: [CommonModule, TranslateModule, ToastModule, TableModule],
  providers: [MessageService],
  template: `
    <div class="payroll-detail-container">
      <div class="header">
        <h2>{{ 'HR.PAYROLL.DETAIL' | translate }} - {{ payroll?.payrollNumber }}</h2>
      </div>

      <div *ngIf="loading" class="loading">Loading...</div>
      <div *ngIf="!loading && payroll" class="payroll-detail">
        <div class="summary">
          <div class="summary-item">
            <label>{{ 'HR.PAYROLL.PERIOD' | translate }}</label>
            <span>{{ payroll.periodYear }}/{{ payroll.periodMonth }}</span>
          </div>
          <div class="summary-item">
            <label>{{ 'HR.PAYROLL.TOTAL_EMPLOYEES' | translate }}</label>
            <span>{{ payroll.totalEmployees }}</span>
          </div>
          <div class="summary-item">
            <label>{{ 'HR.PAYROLL.TOTAL_GROSS' | translate }}</label>
            <span>{{ payroll.totalGross | number:'1.2-2' }}</span>
          </div>
          <div class="summary-item">
            <label>{{ 'HR.PAYROLL.TOTAL_NET' | translate }}</label>
            <span>{{ payroll.totalNet | number:'1.2-2' }}</span>
          </div>
        </div>

        <p-table [value]="payroll.payrollDetails" [paginator]="true" [rows]="10">
          <ng-template pTemplate="header">
            <tr>
              <th>{{ 'HR.PAYROLL.EMPLOYEE' | translate }}</th>
              <th>{{ 'HR.PAYROLL.WORKING_DAYS' | translate }}</th>
              <th>{{ 'HR.PAYROLL.BASIC_SALARY' | translate }}</th>
              <th>{{ 'HR.PAYROLL.ALLOWANCES' | translate }}</th>
              <th>{{ 'HR.PAYROLL.DEDUCTIONS' | translate }}</th>
              <th>{{ 'HR.PAYROLL.NET_SALARY' | translate }}</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-detail>
            <tr>
              <td>{{ detail.employee ? (detail.employee.firstName + ' ' + detail.employee.lastName) : '-' }}</td>
              <td>{{ detail.workingDays }}</td>
              <td>{{ detail.basicSalary | number:'1.2-2' }}</td>
              <td>{{ (detail.housingAllowance + detail.transportAllowance + detail.foodAllowance) | number:'1.2-2' }}</td>
              <td>{{ detail.totalDeductions | number:'1.2-2' }}</td>
              <td>{{ detail.netSalary | number:'1.2-2' }}</td>
            </tr>
          </ng-template>
        </p-table>
      </div>
    </div>
  `,
  styles: [`
    .payroll-detail-container { padding: 20px; }
    .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 20px; }
    .summary-item { background: white; padding: 15px; border-radius: 8px; }
    .summary-item label { display: block; font-weight: 500; color: #666; margin-bottom: 5px; }
    .summary-item span { font-size: 18px; font-weight: bold; }
  `]
})
export class PayrollDetailComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);
  route = inject(ActivatedRoute);

  payroll: any = null;
  loading = false;

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      await this.loadPayroll(id);
    }
  }

  async loadPayroll(id: string) {
    try {
      this.loading = true;
      const result = await this.trpc.client.hr.payrollRuns.findOne.query({ id });
      this.payroll = result;
    } catch (error) {
      console.error('Error loading payroll:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('HR.PAYROLL.ERROR_LOADING'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }
}

