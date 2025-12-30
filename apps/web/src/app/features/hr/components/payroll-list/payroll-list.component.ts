import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-payroll-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    FormsModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="payroll-list-container">
      <div class="header">
        <h2>{{ 'HR.PAYROLL.TITLE' | translate }}</h2>
        <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
        <button pButton type="button" icon="pi pi-plus" [label]="'HR.PAYROLL.ADD' | translate" (click)="onAdd()"></button>
      </div>

      <div class="filters">
        <input type="number" pInputText [placeholder]="'HR.PAYROLL.YEAR' | translate" [(ngModel)]="filterYear" (ngModelChange)="loadPayrolls()">
        <input type="number" pInputText [placeholder]="'HR.PAYROLL.MONTH' | translate" [(ngModel)]="filterMonth" (ngModelChange)="loadPayrolls()">
      </div>

      <p-table [value]="payrolls" [loading]="loading" [paginator]="true" [rows]="10">
        <ng-template pTemplate="header">
          <tr>
            <th>{{ 'HR.PAYROLL.PAYROLL_NUMBER' | translate }}</th>
            <th>{{ 'HR.PAYROLL.PERIOD' | translate }}</th>
            <th>{{ 'HR.PAYROLL.TOTAL_EMPLOYEES' | translate }}</th>
            <th>{{ 'HR.PAYROLL.TOTAL_GROSS' | translate }}</th>
            <th>{{ 'HR.PAYROLL.TOTAL_NET' | translate }}</th>
            <th>{{ 'HR.PAYROLL.STATUS' | translate }}</th>
            <th>{{ 'COMMON.ACTIONS' | translate }}</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-payroll>
          <tr>
            <td>{{ payroll.payrollNumber }}</td>
            <td>{{ payroll.periodYear }}/{{ payroll.periodMonth }}</td>
            <td>{{ payroll.totalEmployees }}</td>
            <td>{{ payroll.totalGross | number:'1.2-2' }}</td>
            <td>{{ payroll.totalNet | number:'1.2-2' }}</td>
            <td>
              <span [class]="'status-badge status-' + payroll.status">
                {{ 'HR.PAYROLL.STATUS_' + payroll.status.toUpperCase() | translate }}
              </span>
            </td>
            <td>
              <button pButton type="button" icon="pi pi-eye" (click)="onView(payroll)" class="p-button-text"></button>
              <button pButton *ngIf="payroll.status === 'draft'" type="button" icon="pi pi-calculator" [label]="'HR.PAYROLL.CALCULATE' | translate" (click)="onCalculate(payroll)" class="p-button-sm"></button>
              <button pButton *ngIf="payroll.status === 'calculated'" type="button" icon="pi pi-check" [label]="'HR.PAYROLL.APPROVE' | translate" (click)="onApprove(payroll)" class="p-button-sm"></button>
              <button pButton *ngIf="payroll.status === 'approved'" type="button" icon="pi pi-money-bill" [label]="'HR.PAYROLL.PAY' | translate" (click)="onPay(payroll)" class="p-button-sm"></button>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr>
            <td [attr.colspan]="7" class="py-12 text-center text-slate-500">
              <div class="flex flex-col items-center">
                <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-300">
                  <i class="pi pi-money-bill text-3xl"></i>
                </div>
                <p class="font-medium text-lg text-slate-600">{{ 'HR.PAYROLL.NO_DATA' | translate }}</p>
                <p class="text-sm mt-1">{{ 'HR.PAYROLL.NO_DATA_DESC' | translate }}</p>
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>

      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="'HR.PAYROLL.ADD' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '800px' }">
        <form (ngSubmit)="onSave()">
          <div class="space-y-6">
            <!-- Period Information Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'HR.PAYROLL.PERIOD_INFO' | translate }}
              </h3>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.PAYROLL.YEAR' | translate }} *
                  </label>
                  <input 
                    type="number" 
                    pInputText 
                    [(ngModel)]="currentPayroll.periodYear" 
                    [name]="'periodYear'"
                    class="w-full" 
                    required
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.PAYROLL.MONTH' | translate }} *
                  </label>
                  <input 
                    type="number" 
                    pInputText 
                    [(ngModel)]="currentPayroll.periodMonth" 
                    [name]="'periodMonth'"
                    class="w-full" 
                    required 
                    min="1" 
                    max="12"
                  />
                </div>
              </div>
            </div>

            <!-- Date Range Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'HR.PAYROLL.DATE_RANGE' | translate }}
              </h3>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.PAYROLL.START_DATE' | translate }} *
                  </label>
                  <input 
                    type="date" 
                    pInputText 
                    [(ngModel)]="currentPayroll.startDate" 
                    [name]="'startDate'"
                    class="w-full" 
                    required
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.PAYROLL.END_DATE' | translate }} *
                  </label>
                  <input 
                    type="date" 
                    pInputText 
                    [(ngModel)]="currentPayroll.endDate" 
                    [name]="'endDate'"
                    class="w-full" 
                    required
                  />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.PAYROLL.PAYMENT_DATE' | translate }}
                  </label>
                  <input 
                    type="date" 
                    pInputText 
                    [(ngModel)]="currentPayroll.paymentDate" 
                    [name]="'paymentDate'"
                    class="w-full"
                  />
                </div>
              </div>
            </div>

            <!-- Notes Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'HR.PAYROLL.ADDITIONAL_INFO' | translate }}
              </h3>
              <div>
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'HR.PAYROLL.NOTES' | translate }}
                </label>
                <textarea 
                  pInputText 
                  [(ngModel)]="currentPayroll.notes" 
                  [name]="'notes'"
                  class="w-full" 
                  rows="4"
                  [placeholder]="'HR.PAYROLL.NOTES_PLACEHOLDER' | translate">
                </textarea>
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
    </div>
  `,
  styles: [`
    .payroll-list-container { padding: 20px; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .filters { display: flex; gap: 10px; margin-bottom: 20px; }
    .form-content { display: flex; flex-direction: column; gap: 15px; }
    .form-row { display: flex; flex-direction: column; gap: 5px; }
    .status-badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
    .status-draft { background-color: #9e9e9e; color: white; }
    .status-calculated { background-color: #2196f3; color: white; }
    .status-approved { background-color: #4caf50; color: white; }
    .status-paid { background-color: #8bc34a; color: white; }
  `]
})
export class PayrollListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['hr-payroll'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  payrolls: any[] = [];
  loading = false;
  dialogVisible = false;
  currentPayroll: any = {};
  filterYear: number | null = new Date().getFullYear();
  filterMonth: number | null = new Date().getMonth() + 1;

  async ngOnInit() {
    await this.loadPayrolls();
  }

  async loadPayrolls() {
    try {
      this.loading = true;
      const queryParams: any = {};
      if (this.filterYear) queryParams.periodYear = this.filterYear;
      if (this.filterMonth) queryParams.periodMonth = this.filterMonth;
      const result = await this.trpc.client.hr.payrollRuns.findAll.query(queryParams);
      this.payrolls = result || [];
    } catch (error) {
      console.error('Error loading payrolls:', error);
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

  onAdd() {
    this.currentPayroll = {
      periodYear: new Date().getFullYear(),
      periodMonth: new Date().getMonth() + 1,
      paymentDate: null,
      notes: null,
    };
    this.dialogVisible = true;
  }

  onView(payroll: any) {
    this.router.navigate(['/hr/payroll', payroll.id]);
  }

  async onCalculate(payroll: any) {
    try {
      await this.trpc.client.hr.payrollRuns.calculate.mutate({
        id: payroll.id,
        calculatedBy: 'current-user-id', // TODO: Get from auth service
      });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('HR.PAYROLL.CALCULATE_SUCCESS'),
      });
      await this.loadPayrolls();
      this.cdr.detectChanges();
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('HR.PAYROLL.CALCULATE_ERROR'),
      });
    }
  }

  async onApprove(payroll: any) {
    try {
      await this.trpc.client.hr.payrollRuns.approve.mutate({
        id: payroll.id,
        approvedBy: 'current-user-id', // TODO: Get from auth service
      });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('HR.PAYROLL.APPROVE_SUCCESS'),
      });
      await this.loadPayrolls();
      this.cdr.detectChanges();
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('HR.PAYROLL.APPROVE_ERROR'),
      });
    }
  }

  async onPay(payroll: any) {
    try {
      await this.trpc.client.hr.payrollRuns.pay.mutate({ id: payroll.id });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('HR.PAYROLL.PAY_SUCCESS'),
      });
      await this.loadPayrolls();
      this.cdr.detectChanges();
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('HR.PAYROLL.PAY_ERROR'),
      });
    }
  }

  async onSave() {
    try {
      // Prepare data - convert date strings to Date objects
      const dataToSave: any = { ...this.currentPayroll };
      
      // Convert date strings to Date objects
      if (dataToSave.startDate) {
        const date = new Date(dataToSave.startDate);
        dataToSave.startDate = !isNaN(date.getTime()) ? date : null;
      }
      if (dataToSave.endDate) {
        const date = new Date(dataToSave.endDate);
        dataToSave.endDate = !isNaN(date.getTime()) ? date : null;
      }
      if (dataToSave.paymentDate) {
        const date = new Date(dataToSave.paymentDate);
        dataToSave.paymentDate = !isNaN(date.getTime()) ? date : null;
      } else {
        dataToSave.paymentDate = null;
      }
      
      // Convert empty strings to null for optional fields
      if (dataToSave.notes === '' || dataToSave.notes === undefined) {
        dataToSave.notes = null;
      }
      
      await this.trpc.client.hr.payrollRuns.create.mutate(dataToSave);
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('HR.PAYROLL.CREATE_SUCCESS'),
      });
      this.dialogVisible = false;
      await this.loadPayrolls();
      this.cdr.detectChanges();
    } catch (error: any) {
      console.error('Error saving payroll:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error?.message || this.translate.instant('HR.PAYROLL.SAVE_ERROR'),
      });
    }
  }
}

