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
import { InputNumberModule } from 'primeng/inputnumber';
import { CheckboxModule } from 'primeng/checkbox';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-inspection-form',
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
    InputNumberModule,
    CheckboxModule,
  ],
  providers: [MessageService],
  templateUrl: './inspection-form.component.html',
  styleUrls: ['./inspection-form.component.scss']
})
export class InspectionFormComponent implements OnInit {
  @Input() inspection: any = null;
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
  inspectors: any[] = [];
  checklists: any[] = [];
  inspectionTypes: any[] = [];

  async ngOnInit() {
    this.initOptions();
    this.form = this.fb.group({
      operationId: [this.inspection?.operationId || null, Validators.required],
      inspectionType: [this.inspection?.inspectionType || 'quality', Validators.required],
      inspectorId: [this.inspection?.inspectorId || null, Validators.required],
      inspectionDate: [this.inspection?.inspectionDate ? new Date(this.inspection.inspectionDate) : new Date(), Validators.required],
      checklistId: [this.inspection?.checklistId || null],
      items: this.fb.array([]),
      notes: [this.inspection?.notes || null],
    });

    if (this.inspection) {
      // Load existing items
      if (this.inspection.items) {
        this.inspection.items.forEach((item: any) => {
          this.addItem(item);
        });
      }
    } else {
      // Add one empty item
      this.addItem();
    }

    await this.loadOperations();
    await this.loadInspectors();
    await this.loadChecklists();
    this.cdr.detectChanges();
  }

  get itemsFormArray(): FormArray {
    return this.form.get('items') as FormArray;
  }

  addItem(item?: any) {
    const itemGroup = this.fb.group({
      itemName: [item?.itemName || null, Validators.required],
      checklistItemId: [item?.checklistItemId || null],
      isPassed: [item?.isPassed || false],
      score: [item?.score || null],
      notes: [item?.notes || null],
      photoUrl: [item?.photoUrl || null],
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

  async loadInspectors() {
    try {
      // Load users with inspector role or all users
      const result = await this.trpc.client.users.findAll.query();
      this.inspectors = result.map((user: any) => ({
        label: user.name || user.email,
        value: user.id,
      }));
    } catch (error) {
      console.error('Error loading inspectors:', error);
    }
  }

  async loadChecklists() {
    try {
      const result = await this.trpc.client.field.checklists.findAll.query({});
      this.checklists = result.map((checklist: any) => ({
        label: checklist.name,
        value: checklist.id,
      }));
    } catch (error) {
      console.error('Error loading checklists:', error);
    }
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.INSPECTIONS.ERROR'),
        detail: this.translate.instant('FIELD.INSPECTIONS.FORM.INVALID'),
      });
      return;
    }

    this.loading = true;
    try {
      const formValue = this.form.value;
      const items = this.itemsFormArray.value;

      if (this.inspection) {
        // Update existing inspection
        await this.trpc.client.field.inspections.update.mutate({
          id: this.inspection.id,
          inspectionType: formValue.inspectionType,
          inspectorId: formValue.inspectorId,
          inspectionDate: formValue.inspectionDate,
          notes: formValue.notes,
        });

        // Update items separately
        for (const item of items) {
          if (item.id) {
            await this.trpc.client.field.inspections.updateItem.mutate({
              id: item.id,
              isPassed: item.isPassed,
              score: item.score,
              notes: item.notes,
              photoUrl: item.photoUrl,
            });
          } else {
            await this.trpc.client.field.inspections.addItem.mutate({
              inspectionId: this.inspection.id,
              itemName: item.itemName,
              checklistItemId: item.checklistItemId,
              isPassed: item.isPassed,
              score: item.score,
              notes: item.notes,
              photoUrl: item.photoUrl,
            });
          }
        }
      } else {
        // Create new inspection
        await this.trpc.client.field.inspections.create.mutate({
          operationId: formValue.operationId,
          inspectionType: formValue.inspectionType,
          inspectorId: formValue.inspectorId,
          inspectionDate: formValue.inspectionDate,
          checklistId: formValue.checklistId,
          items: items,
          notes: formValue.notes,
        });
      }

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('FIELD.INSPECTIONS.SUCCESS'),
        detail: this.translate.instant(this.inspection ? 'FIELD.INSPECTIONS.UPDATED_SUCCESS' : 'FIELD.INSPECTIONS.CREATED_SUCCESS'),
      });

      this.saved.emit();
    } catch (error: any) {
      console.error('Error saving inspection:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.INSPECTIONS.ERROR'),
        detail: error.message || 'Unknown error',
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
    return this.inspection
      ? this.translate.instant('FIELD.INSPECTIONS.FORM.EDIT')
      : this.translate.instant('FIELD.INSPECTIONS.FORM.ADD_NEW');
  }

  initOptions() {
    this.inspectionTypes = [
      { label: this.translate.instant('FIELD.INSPECTIONS.TYPE.QUALITY'), value: 'quality' },
      { label: this.translate.instant('FIELD.INSPECTIONS.TYPE.SAFETY'), value: 'safety' },
      { label: this.translate.instant('FIELD.INSPECTIONS.TYPE.COMPLETION'), value: 'completion' },
    ];
  }
}

