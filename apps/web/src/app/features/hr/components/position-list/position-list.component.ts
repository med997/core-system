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
import { TextareaModule } from 'primeng/textarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-position-list',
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
    TextareaModule,
    InputNumberModule,
    Select,
    FormsModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="position-list-container">
      <div class="header">
        <h2>{{ 'HR.POSITIONS.TITLE' | translate }}</h2>
        <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
        <button pButton type="button" icon="pi pi-plus" [label]="'HR.POSITIONS.ADD' | translate" (click)="onAdd()"></button>
      </div>

      <p-table [value]="positions" [loading]="loading" [paginator]="true" [rows]="10">
        <ng-template pTemplate="header">
          <tr>
            <th>{{ 'HR.POSITIONS.CODE' | translate }}</th>
            <th>{{ 'HR.POSITIONS.TITLE' | translate }}</th>
            <th>{{ 'HR.POSITIONS.DEPARTMENT' | translate }}</th>
            <th>{{ 'HR.POSITIONS.LEVEL' | translate }}</th>
            <th>{{ 'COMMON.STATUS' | translate }}</th>
            <th>{{ 'COMMON.ACTIONS' | translate }}</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-position>
          <tr>
            <td>{{ position.code }}</td>
            <td>{{ position.title }}</td>
            <td>{{ position.department?.name || '-' }}</td>
            <td>{{ position.level || '-' }}</td>
            <td>
              <span [class]="'status-badge status-' + (position.isActive ? 'active' : 'inactive')">
                {{ (position.isActive ? 'COMMON.ACTIVE' : 'COMMON.INACTIVE') | translate }}
              </span>
            </td>
            <td>
              <button pButton type="button" icon="pi pi-pencil" (click)="onEdit(position)" class="p-button-text"></button>
              <button pButton type="button" icon="pi pi-trash" (click)="onDelete(position)" class="p-button-text p-button-danger"></button>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr>
            <td [attr.colspan]="6" class="py-12 text-center text-slate-500">
              <div class="flex flex-col items-center">
                <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-300">
                  <i class="pi pi-briefcase text-3xl"></i>
                </div>
                <p class="font-medium text-lg text-slate-600">{{ 'HR.POSITIONS.NO_DATA' | translate }}</p>
                <p class="text-sm mt-1">{{ 'HR.POSITIONS.NO_DATA_DESC' | translate }}</p>
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>

      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="(currentPosition.id ? 'HR.POSITIONS.EDIT' : 'HR.POSITIONS.ADD') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '800px' }">
        <form (ngSubmit)="onSave()">
          <div class="space-y-6">
            <!-- Basic Information Section -->
            <div>
              <h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">
                {{ 'HR.POSITIONS.BASIC_INFO' | translate }}
              </h3>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.POSITIONS.CODE' | translate }} *
                  </label>
                  <input 
                    type="text" 
                    pInputText 
                    [(ngModel)]="currentPosition.code" 
                    [name]="'code'"
                    class="w-full" 
                    required
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.POSITIONS.POSITION_TITLE' | translate }} *
                  </label>
                  <input 
                    type="text" 
                    pInputText 
                    [(ngModel)]="currentPosition.title" 
                    [name]="'title'"
                    class="w-full" 
                    required
                  />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.POSITIONS.DEPARTMENT' | translate }}
                  </label>
                  <p-select 
                    [options]="departments" 
                    optionLabel="name" 
                    optionValue="id" 
                    [(ngModel)]="currentPosition.departmentId"
                    [name]="'departmentId'"
                    appendTo="body"
                    [showClear]="true"
                    class="w-full">
                  </p-select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.POSITIONS.SALARY_GRADE' | translate }}
                  </label>
                  <p-select 
                    [options]="salaryGrades" 
                    optionLabel="name" 
                    optionValue="id" 
                    [(ngModel)]="currentPosition.gradeId"
                    [name]="'gradeId'"
                    appendTo="body"
                    [showClear]="true"
                    class="w-full">
                  </p-select>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.POSITIONS.LEVEL' | translate }}
                  </label>
                  <input 
                    type="number" 
                    pInputText 
                    [(ngModel)]="currentPosition.level" 
                    [name]="'level'"
                    class="w-full"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-700 mb-2">
                    {{ 'HR.POSITIONS.HEADCOUNT' | translate }}
                  </label>
                  <input 
                    type="number" 
                    pInputText 
                    [(ngModel)]="currentPosition.headcount" 
                    [name]="'headcount'"
                    class="w-full"
                    min="1"
                  />
                </div>
              </div>
              <div class="mt-4">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'HR.POSITIONS.DESCRIPTION' | translate }}
                </label>
                <textarea 
                  pInputText 
                  [(ngModel)]="currentPosition.description" 
                  [name]="'description'"
                  rows="3"
                  class="w-full">
                </textarea>
              </div>
              <div class="mt-4">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'HR.POSITIONS.RESPONSIBILITIES' | translate }}
                </label>
                <textarea 
                  pInputText 
                  [(ngModel)]="currentPosition.responsibilities" 
                  [name]="'responsibilities'"
                  rows="3"
                  class="w-full">
                </textarea>
              </div>
              <div class="mt-4">
                <label class="block text-sm font-medium text-surface-700 mb-2">
                  {{ 'HR.POSITIONS.REQUIREMENTS' | translate }}
                </label>
                <textarea 
                  pInputText 
                  [(ngModel)]="currentPosition.requirements" 
                  [name]="'requirements'"
                  rows="3"
                  class="w-full">
                </textarea>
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
                  [(ngModel)]="currentPosition.isActive"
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
    .position-list-container { padding: 20px; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .form-content { display: flex; flex-direction: column; gap: 15px; }
    .form-row { display: flex; flex-direction: column; gap: 5px; }
    .status-badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
    .status-active { background-color: #4caf50; color: white; }
    .status-inactive { background-color: #ff9800; color: white; }
  `]
})
export class PositionListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['hr-positions'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  positions: any[] = [];
  departments: any[] = [];
  salaryGrades: any[] = [];
  loading = false;
  dialogVisible = false;
  currentPosition: any = {};

  async ngOnInit() {
    await this.loadDepartments();
    await this.loadSalaryGrades();
    await this.loadPositions();
  }

  async loadSalaryGrades() {
    try {
      const result = await this.trpc.client.hr.salaryGrades.findAll.query({});
      this.salaryGrades = result || [];
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading salary grades:', error);
    }
  }

  async loadDepartments() {
    try {
      const result = await this.trpc.client.hr.departments.findAll.query({});
      this.departments = result || [];
    } catch (error) {
      console.error('Error loading departments:', error);
    }
  }

  async loadPositions() {
    try {
      this.loading = true;
      const result = await this.trpc.client.hr.positions.findAll.query({});
      this.positions = result || [];
    } catch (error) {
      console.error('Error loading positions:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('HR.POSITIONS.ERROR_LOADING'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onAdd() {
    this.currentPosition = {};
    this.dialogVisible = true;
  }

  onEdit(position: any) {
    this.currentPosition = { ...position };
    this.dialogVisible = true;
  }

  async onDelete(position: any) {
    this.confirmationService.confirm({
      message: this.translate.instant('HR.POSITIONS.CONFIRM_DELETE', { name: position.title }),
      header: this.translate.instant('COMMON.CONFIRM'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.hr.positions.delete.mutate({ id: position.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('COMMON.SUCCESS'),
            detail: this.translate.instant('HR.POSITIONS.DELETE_SUCCESS'),
          });
          await this.loadPositions();
        } catch (error) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('COMMON.ERROR'),
            detail: this.translate.instant('HR.POSITIONS.DELETE_ERROR'),
          });
        }
      },
    });
  }

  async onSave() {
    try {
      if (this.currentPosition.id) {
        await this.trpc.client.hr.positions.update.mutate(this.currentPosition);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('HR.POSITIONS.UPDATE_SUCCESS'),
        });
      } else {
        await this.trpc.client.hr.positions.create.mutate(this.currentPosition);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('HR.POSITIONS.CREATE_SUCCESS'),
        });
      }
      this.dialogVisible = false;
      await this.loadPositions();
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('HR.POSITIONS.SAVE_ERROR'),
      });
    }
  }
}

