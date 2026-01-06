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
import { InputNumberModule } from 'primeng/inputnumber';
import { CheckboxModule } from 'primeng/checkbox';
import { ToastModule } from 'primeng/toast';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-team-form',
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
    InputNumberModule,
    CheckboxModule,
    ToastModule,
  ],
  providers: [MessageService],
  templateUrl: './team-form.component.html',
  styleUrls: ['./team-form.component.scss']
})
export class TeamFormComponent implements OnInit {
  @Input() team: any = null;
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
  stations: any[] = [];
  branches: any[] = [];
  users: any[] = [];

  specializations: any[] = [];

  async ngOnInit() {
    this.initOptions();
    this.form = this.fb.group({
      name: [this.team?.name || '', Validators.required],
      code: [this.team?.code || '', Validators.required],
      stationId: [this.team?.stationId || null],
      branchId: [this.team?.branchId || null],
      teamLeaderId: [this.team?.teamLeaderId || null],
      specialization: [this.team?.specialization || null],
      maxCapacity: [this.team?.maxCapacity || null],
      description: [this.team?.description || ''],
      isActive: [this.team?.isActive ?? true],
    });

    await this.loadDropdowns();
    this.cdr.detectChanges();
  }

  async loadDropdowns() {
    try {
      // Load stations
      const stationsResult = await this.trpc.client.organizations.getStations.query();
      this.stations = stationsResult || [];
      
      // Load branches
      const branchesResult = await this.trpc.client.organization.getUserAllowedBranches.query();
      this.branches = branchesResult || [];
      
      // Load users (if needed - adjust based on your API)
      // const usersResult = await this.trpc.client.users.findAll.query({});
      // this.users = usersResult || [];
      
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading dropdowns:', error);
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('FIELD.TEAMS.LOAD_ERROR'),
        detail: this.translate.instant('FIELD.TEAMS.ERRORS.LOAD_DROPDOWNS'),
      });
    }
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('FIELD.TEAMS.ERRORS.VALIDATION'),
        detail: this.translate.instant('FIELD.TEAMS.ERRORS.FILL_REQUIRED'),
      });
      return;
    }

    this.loading = true;
    try {
      const formData = this.form.value;
      
      if (this.team) {
        await this.trpc.client.field.teams.update.mutate({
          id: this.team.id,
          ...formData,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('FIELD.TEAMS.UPDATE_SUCCESS'),
        });
      } else {
        await this.trpc.client.field.teams.create.mutate(formData);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('FIELD.TEAMS.SAVE_SUCCESS'),
        });
      }

      this.saved.emit();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.TEAMS.SAVE_ERROR'),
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
    return this.team
      ? this.translate.instant('FIELD.TEAMS.EDIT')
      : this.translate.instant('FIELD.TEAMS.ADD_NEW');
  }

  initOptions() {
    this.specializations = [
      { label: this.translate.instant('FIELD.TEAMS.SPECIALIZATIONS.INSTALLATION'), value: 'installation' },
      { label: this.translate.instant('FIELD.TEAMS.SPECIALIZATIONS.MAINTENANCE'), value: 'maintenance' },
      { label: this.translate.instant('FIELD.TEAMS.SPECIALIZATIONS.COLLECTION'), value: 'collection' },
      { label: this.translate.instant('FIELD.TEAMS.SPECIALIZATIONS.INSPECTION'), value: 'inspection' },
      { label: this.translate.instant('FIELD.TEAMS.SPECIALIZATIONS.METER_READING'), value: 'meter_reading' },
    ];
  }
}

