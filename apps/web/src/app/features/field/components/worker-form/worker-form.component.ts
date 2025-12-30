import { Component, OnInit, Input, Output, EventEmitter, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { Select } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { CheckboxModule } from 'primeng/checkbox';
import { ToastModule } from 'primeng/toast';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-worker-form',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ReactiveFormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    TextareaModule,
    Select,
    MultiSelectModule,
    CheckboxModule,
    ToastModule,
  ],
  providers: [MessageService],
  templateUrl: './worker-form.component.html',
  styleUrls: ['./worker-form.component.scss']
})
export class WorkerFormComponent implements OnInit {
  @Input() worker: any = null;
  @Input() visible = false;
  @Output() saved = new EventEmitter<void>();
  @Output() canceled = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  form!: FormGroup;
  loading = false;
  branches: any[] = [];
  users: any[] = [];
  employees: any[] = [];

  specializations: any[] = [];
  skills: any[] = [];

  async ngOnInit() {
    this.initOptions();
    const initialSpecializations = this.worker && Array.isArray(this.worker.specializations) ? this.worker.specializations : [];
    const initialSkills = this.worker && Array.isArray(this.worker.skills) ? this.worker.skills : [];

    this.form = this.fb.group({
      workerCode: [this.worker?.workerCode || '', Validators.required],
      name: [this.worker?.name || '', Validators.required],
      branchId: [this.worker?.branchId || null],
      userId: [this.worker?.userId || null],
      employeeId: [this.worker?.employeeId || null],
      phone: [this.worker?.phone || ''],
      email: [this.worker?.email || ''],
      specializations: [initialSpecializations],
      skills: [initialSkills],
      isActive: [this.worker?.isActive ?? true],
      isAvailable: [this.worker?.isAvailable ?? true],
    });

    await this.loadDropdowns();
    this.cdr.detectChanges();
  }

  async loadDropdowns() {
    try {
      // Load branches
      const branchesResult = await this.trpc.client.organization.getUserAllowedBranches.query();
      this.branches = branchesResult || [];
      
      // Load users (if needed - adjust based on your API)
      // const usersResult = await this.trpc.client.users.findAll.query({});
      // this.users = usersResult || [];
      
      // Load employees
      const employeesResult = await this.trpc.client.hr.employees.findAll.query({});
      this.employees = employeesResult || [];
      
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading dropdowns:', error);
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('FIELD.WORKERS.LOAD_ERROR'),
        detail: this.translate.instant('FIELD.WORKERS.ERRORS.LOAD_DROPDOWNS'),
      });
    }
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('FIELD.WORKERS.ERRORS.VALIDATION'),
        detail: this.translate.instant('FIELD.WORKERS.ERRORS.FILL_REQUIRED'),
      });
      return;
    }

    this.loading = true;
    try {
      const formData = {
        ...this.form.value,
        specializations: (this.form.value.specializations && this.form.value.specializations.length > 0) ? this.form.value.specializations : null,
        skills: (this.form.value.skills && this.form.value.skills.length > 0) ? this.form.value.skills : null,
      };
      
      if (this.worker) {
        await this.trpc.client.field.workers.update.mutate({
          id: this.worker.id,
          ...formData,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('FIELD.WORKERS.SAVE_SUCCESS'),
        });
      } else {
        await this.trpc.client.field.workers.create.mutate(formData);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('FIELD.WORKERS.SAVE_SUCCESS'),
        });
      }

      this.saved.emit();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.WORKERS.SAVE_ERROR'),
        detail: error.message,
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onCancel() {
    this.canceled.emit();
  }

  get dialogHeader(): string {
    return this.worker
      ? this.translate.instant('FIELD.WORKERS.EDIT')
      : this.translate.instant('FIELD.WORKERS.ADD_NEW');
  }

  initOptions() {
    this.specializations = [
      { label: this.translate.instant('FIELD.WORKERS.SPECIALIZATIONS.INSTALLATION'), value: 'installation' },
      { label: this.translate.instant('FIELD.WORKERS.SPECIALIZATIONS.MAINTENANCE'), value: 'maintenance' },
      { label: this.translate.instant('FIELD.WORKERS.SPECIALIZATIONS.COLLECTION'), value: 'collection' },
      { label: this.translate.instant('FIELD.WORKERS.SPECIALIZATIONS.INSPECTION'), value: 'inspection' },
      { label: this.translate.instant('FIELD.WORKERS.SPECIALIZATIONS.METER_READING'), value: 'meter_reading' },
    ];

    this.skills = [
      { label: this.translate.instant('FIELD.WORKERS.SKILLS.ELECTRICAL'), value: 'electrical' },
      { label: this.translate.instant('FIELD.WORKERS.SKILLS.PLUMBING'), value: 'plumbing' },
      { label: this.translate.instant('FIELD.WORKERS.SKILLS.CUSTOMER_SERVICE'), value: 'customer_service' },
      { label: this.translate.instant('FIELD.WORKERS.SKILLS.SAFETY'), value: 'safety' },
      { label: this.translate.instant('FIELD.WORKERS.SKILLS.QUALITY_CONTROL'), value: 'quality_control' },
    ];
  }
}

