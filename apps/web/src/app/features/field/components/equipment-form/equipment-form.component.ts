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
import { ToastModule } from 'primeng/toast';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-equipment-form',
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
    ToastModule,
  ],
  providers: [MessageService],
  templateUrl: './equipment-form.component.html',
  styleUrls: ['./equipment-form.component.scss']
})
export class EquipmentFormComponent implements OnInit {
  @Input() equipment: any = null;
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

  types: any[] = [];
  statuses: any[] = [];

  ngOnInit() {
    this.initOptions();
    this.form = this.fb.group({
      equipmentCode: [this.equipment?.equipmentCode || '', Validators.required],
      name: [this.equipment?.name || '', Validators.required],
      equipmentType: [this.equipment?.equipmentType || 'tool', Validators.required],
      brand: [this.equipment?.brand || null],
      model: [this.equipment?.model || null],
      serialNumber: [this.equipment?.serialNumber || null],
      status: [this.equipment?.status || 'available', Validators.required],
      description: [this.equipment?.description || null],
      notes: [this.equipment?.notes || null],
    });
    this.cdr.detectChanges();
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.EQUIPMENT.ERRORS.VALIDATION'),
        detail: this.translate.instant('FIELD.EQUIPMENT.ERRORS.FILL_REQUIRED'),
      });
      return;
    }

    this.loading = true;
    try {
      const formValue = this.form.value;
      const input = {
        equipmentCode: formValue.equipmentCode,
        name: formValue.name,
        equipmentType: formValue.equipmentType,
        brand: formValue.brand || null,
        model: formValue.model || null,
        serialNumber: formValue.serialNumber || null,
        status: formValue.status,
        description: formValue.description || null,
        notes: formValue.notes || null,
      };

      if (this.equipment) {
        await this.trpc.client.field.equipment.update.mutate({
          id: this.equipment.id,
          ...input,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('FIELD.EQUIPMENT.UPDATE_SUCCESS'),
        });
      } else {
        await this.trpc.client.field.equipment.create.mutate(input);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('FIELD.EQUIPMENT.CREATE_SUCCESS'),
        });
      }

      this.saved.emit();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.EQUIPMENT.ERRORS.' + (this.equipment ? 'UPDATE_FAILED' : 'CREATE_FAILED')),
        detail: error.message || 'Unknown error',
      });
    } finally {
      this.loading = false;
    }
  }

  onCancel() {
    this.cancelled.emit();
  }

  get dialogHeader(): string {
    return this.equipment?.id
      ? this.translate.instant('FIELD.EQUIPMENT.EDIT')
      : this.translate.instant('FIELD.EQUIPMENT.ADD_NEW');
  }

  initOptions() {
    this.types = [
      { label: this.translate.instant('FIELD.EQUIPMENT.TYPES.TOOL'), value: 'tool' },
      { label: this.translate.instant('FIELD.EQUIPMENT.TYPES.VEHICLE'), value: 'vehicle' },
      { label: this.translate.instant('FIELD.EQUIPMENT.TYPES.DEVICE'), value: 'device' },
      { label: this.translate.instant('FIELD.EQUIPMENT.TYPES.OTHER'), value: 'other' },
    ];

    this.statuses = [
      { label: this.translate.instant('FIELD.EQUIPMENT.STATUS.AVAILABLE'), value: 'available' },
      { label: this.translate.instant('FIELD.EQUIPMENT.STATUS.IN_USE'), value: 'in_use' },
      { label: this.translate.instant('FIELD.EQUIPMENT.STATUS.MAINTENANCE'), value: 'maintenance' },
      { label: this.translate.instant('FIELD.EQUIPMENT.STATUS.DAMAGED'), value: 'damaged' },
      { label: this.translate.instant('FIELD.EQUIPMENT.STATUS.RETIRED'), value: 'retired' },
    ];
  }
}

