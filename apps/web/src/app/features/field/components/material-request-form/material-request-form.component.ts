import { Component, OnInit, Input, Output, EventEmitter, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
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
  selector: 'app-material-request-form',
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
  templateUrl: './material-request-form.component.html',
  styleUrls: ['./material-request-form.component.scss']
})
export class MaterialRequestFormComponent implements OnInit {
  @Input() request: any = null;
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
  operations: any[] = [];
  items: any[] = [];
  units: any[] = [];

  async ngOnInit() {
    this.form = this.fb.group({
      operationId: [this.request?.operationId || null],
      requestDate: [this.request?.requestDate ? new Date(this.request.requestDate) : new Date(), Validators.required],
      items: this.fb.array([]),
      notes: [this.request?.notes || null],
    });

    if (this.request) {
      // Load existing items
      if (this.request.items) {
        this.request.items.forEach((item: any) => {
          this.addItem(item);
        });
      }
    } else {
      // Add one empty item
      this.addItem();
    }

    await this.loadOperations();
    await this.loadItems();
    await this.loadUnits();
    this.cdr.detectChanges();
  }

  get itemsFormArray(): FormArray {
    return this.form.get('items') as FormArray;
  }

  addItem(item?: any) {
    const itemGroup = this.fb.group({
      itemId: [item?.itemId || null, Validators.required],
      requestedQuantity: [item?.requestedQuantity || null, [Validators.required, Validators.min(0.01)]],
      unitId: [item?.unitId || null],
      notes: [item?.notes || null],
    });
    this.itemsFormArray.push(itemGroup);
  }

  removeItem(index: number) {
    this.itemsFormArray.removeAt(index);
  }

  async loadOperations() {
    try {
      const result = await this.trpc.client.field.operations.findAll.query({});
      this.operations = result.map((op: any) => ({
        label: `${op.operationNumber} - ${op.title}`,
        value: op.id,
      }));
    } catch (error) {
      console.error('Error loading operations:', error);
    }
  }

  async loadItems() {
    try {
      const result = await this.trpc.client.inventory.items.findAll.query({ page: 1, limit: 1000 });
      this.items = (result.items || []).map((item: any) => ({
        label: `${item.code} - ${item.name}`,
        value: item.id,
      }));
    } catch (error) {
      console.error('Error loading items:', error);
    }
  }

  async loadUnits() {
    try {
      const result = await this.trpc.client.inventory.units.findAll.query({ page: 1, limit: 1000 });
      this.units = (result.units || []).map((unit: any) => ({
        label: unit.name || unit.nameEn || unit.code,
        value: unit.id,
      }));
    } catch (error) {
      console.error('Error loading units:', error);
      this.units = [];
    }
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.MATERIAL_REQUESTS.ERRORS.VALIDATION'),
        detail: this.translate.instant('FIELD.MATERIAL_REQUESTS.ERRORS.FILL_REQUIRED'),
      });
      return;
    }

    this.loading = true;
    try {
      const formValue = this.form.value;
      const input = {
        operationId: formValue.operationId || null,
        requestDate: formValue.requestDate,
        items: formValue.items,
        notes: formValue.notes || null,
      };

      if (this.request) {
        await this.trpc.client.field.materialRequests.update.mutate({
          id: this.request.id,
          ...input,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('FIELD.MATERIAL_REQUESTS.UPDATE_SUCCESS'),
        });
      } else {
        await this.trpc.client.field.materialRequests.create.mutate(input);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('FIELD.MATERIAL_REQUESTS.CREATE_SUCCESS'),
        });
      }

      this.saved.emit();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.MATERIAL_REQUESTS.ERRORS.' + (this.request ? 'UPDATE_FAILED' : 'CREATE_FAILED')),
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
    return this.request?.id
      ? this.translate.instant('FIELD.MATERIAL_REQUESTS.EDIT')
      : this.translate.instant('FIELD.MATERIAL_REQUESTS.ADD_NEW');
  }
}

