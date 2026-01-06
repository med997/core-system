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
import { DatePickerModule } from 'primeng/datepicker';
import { ToastModule } from 'primeng/toast';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-operation-form',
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
    DatePickerModule,
    ToastModule,
  ],
  providers: [MessageService],
  templateUrl: './operation-form.component.html',
  styleUrls: ['./operation-form.component.scss']
})
export class OperationFormComponent implements OnInit {
  @Input() operation: any = null;
  @Output() saved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  form!: FormGroup;
  loading = false;
  visible = true;

  operationTypes: any[] = [];
  priorities: any[] = [];
  statuses: any[] = [];

  ngOnInit() {
    this.initOptions();
    this.form = this.fb.group({
      operationType: [this.operation?.operationType || 'installation', Validators.required],
      status: [this.operation?.status || 'draft', Validators.required],
      priority: [this.operation?.priority || 'medium', Validators.required],
      title: [this.operation?.title || '', Validators.required],
      description: [this.operation?.description || ''],
      referenceType: [this.operation?.referenceType || ''],
      referenceId: [this.operation?.referenceId || ''],
      locationLat: [this.operation?.locationLat || null],
      locationLng: [this.operation?.locationLng || null],
      address: [this.operation?.address || ''],
      scheduledDate: [this.operation?.scheduledDate ? new Date(this.operation.scheduledDate) : null],
      scheduledTime: [this.operation?.scheduledTime || ''],
      estimatedDuration: [this.operation?.estimatedDuration || null],
      notes: [this.operation?.notes || ''],
    });
    this.cdr.detectChanges();
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('FIELD.OPERATIONS.ERRORS.VALIDATION'),
        detail: this.translate.instant('FIELD.OPERATIONS.ERRORS.FILL_REQUIRED'),
      });
      return;
    }

    this.loading = true;
    try {
      const formValue = this.form.value;
      if (this.operation?.id) {
        await this.trpc.client.field.operations.update.mutate({
          id: this.operation.id,
          ...formValue,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('FIELD.OPERATIONS.SUCCESS'),
          detail: this.translate.instant('FIELD.OPERATIONS.UPDATE_SUCCESS'),
        });
      } else {
        await this.trpc.client.field.operations.create.mutate(formValue);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('FIELD.OPERATIONS.SUCCESS'),
          detail: this.translate.instant('FIELD.OPERATIONS.CREATE_SUCCESS'),
        });
      }
      this.saved.emit();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.OPERATIONS.ERRORS.SAVE_FAILED'),
        detail: error.message || this.translate.instant('FIELD.OPERATIONS.ERRORS.UNKNOWN_ERROR'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onCancel() {
    this.cancelled.emit();
  }

  get dialogHeader(): string {
    return this.operation?.id
      ? this.translate.instant('FIELD.OPERATIONS.EDIT')
      : this.translate.instant('FIELD.OPERATIONS.ADD_NEW');
  }

  initOptions() {
    this.operationTypes = [
      { label: this.translate.instant('FIELD.OPERATIONS.TYPES.INSTALLATION'), value: 'installation' },
      { label: this.translate.instant('FIELD.OPERATIONS.TYPES.MAINTENANCE'), value: 'maintenance' },
      { label: this.translate.instant('FIELD.OPERATIONS.TYPES.INSPECTION'), value: 'inspection' },
      { label: this.translate.instant('FIELD.OPERATIONS.TYPES.DISCONNECTION'), value: 'disconnection' },
      { label: this.translate.instant('FIELD.OPERATIONS.TYPES.RECONNECTION'), value: 'reconnection' },
      { label: this.translate.instant('FIELD.OPERATIONS.TYPES.METER_READING'), value: 'meter_reading' },
      { label: this.translate.instant('FIELD.OPERATIONS.TYPES.COLLECTION'), value: 'collection' },
    ];

    this.priorities = [
      { label: this.translate.instant('FIELD.OPERATIONS.PRIORITY.LOW'), value: 'low' },
      { label: this.translate.instant('FIELD.OPERATIONS.PRIORITY.MEDIUM'), value: 'medium' },
      { label: this.translate.instant('FIELD.OPERATIONS.PRIORITY.HIGH'), value: 'high' },
      { label: this.translate.instant('FIELD.OPERATIONS.PRIORITY.URGENT'), value: 'urgent' },
    ];

    this.statuses = [
      { label: this.translate.instant('FIELD.OPERATIONS.STATUS.DRAFT'), value: 'draft' },
      { label: this.translate.instant('FIELD.OPERATIONS.STATUS.SCHEDULED'), value: 'scheduled' },
      { label: this.translate.instant('FIELD.OPERATIONS.STATUS.ASSIGNED'), value: 'assigned' },
    ];
  }
}

