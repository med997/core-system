import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { ProgressBarModule } from 'primeng/progressbar';
import { FileUploadModule } from 'primeng/fileupload';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { OrganizationService } from '../../../../core/organization/organization.service';

@Component({
  selector: 'app-data-migration-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    TableModule,
    TabsModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    DatePickerModule,
    SelectModule,
    ProgressBarModule,
    FileUploadModule,
    ToastModule,
    TranslateModule,
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">{{ 'DATA_MIGRATION.TITLE' | translate }}</h2>
        <p-button
          [label]="'DATA_MIGRATION.NEW_PROJECT' | translate"
          icon="pi pi-plus"
          (click)="openProjectDialog()"
        ></p-button>
      </div>

      <p-tabs value="0">
        <p-tablist>
          <p-tab value="0">{{ 'DATA_MIGRATION.PROJECTS' | translate }}</p-tab>
          <p-tab value="1">{{ 'DATA_MIGRATION.IMPORT_JOBS' | translate }}</p-tab>
        </p-tablist>
        <p-tabpanels>
          <!-- Projects Tab -->
          <p-tabpanel value="0">
            <div class="mb-4">
              <p-select
                [options]="statusOptions"
                [(ngModel)]="selectedStatus"
                [placeholder]="'DATA_MIGRATION.FILTER_BY_STATUS' | translate"
                [showClear]="true"
                (selectionChange)="loadProjects()"
              ></p-select>
            </div>

            <p-table [value]="projects" styleClass="p-datatable-sm" [loading]="loading">
              <ng-template pTemplate="header">
                <tr>
                  <th style="width: 120px">{{ 'DATA_MIGRATION.CODE' | translate }}</th>
                  <th>{{ 'DATA_MIGRATION.NAME' | translate }}</th>
                  <th style="width: 120px">{{ 'DATA_MIGRATION.SOURCE' | translate }}</th>
                  <th style="width: 100px">{{ 'DATA_MIGRATION.STATUS' | translate }}</th>
                  <th class="text-right" style="width: 100px">{{ 'DATA_MIGRATION.PROGRESS' | translate }}</th>
                  <th style="width: 150px">{{ 'DATA_MIGRATION.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-project>
                <tr>
                  <td class="font-mono text-sm">{{ project.projectCode }}</td>
                  <td class="font-semibold">{{ project.projectName }}</td>
                  <td>{{ project.sourceSystem || '-' }}</td>
                  <td>
                    <span
                      [class]="
                        'px-2 py-1 rounded text-xs font-semibold ' +
                        (project.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : project.status === 'in_progress'
                          ? 'bg-blue-100 text-blue-800'
                          : project.status === 'failed'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-800')
                      "
                    >
                      {{ 'DATA_MIGRATION.STATUS.' + project.status.toUpperCase() | translate }}
                    </span>
                  </td>
                  <td>
                    <div *ngIf="project.totalRecords > 0" class="flex items-center gap-2">
                      <p-progressBar
                        [value]="(project.migratedRecords / project.totalRecords) * 100"
                        [showValue]="false"
                        styleClass="h-2"
                      ></p-progressBar>
                      <span class="text-xs font-mono">
                        {{ project.migratedRecords }}/{{ project.totalRecords }}
                      </span>
                    </div>
                    <span *ngIf="project.totalRecords === 0" class="text-xs text-gray-500">-</span>
                  </td>
                  <td>
                    <div class="flex gap-2">
                      <p-button
                        icon="pi pi-eye"
                        styleClass="p-button-text p-button-sm"
                        (click)="viewProject(project)"
                      ></p-button>
                      <p-button
                        icon="pi pi-pencil"
                        styleClass="p-button-text p-button-sm"
                        (click)="editProject(project)"
                      ></p-button>
                    </div>
                  </td>
                </tr>
              </ng-template>
            </p-table>
          </p-tabpanel>

          <!-- Import Jobs Tab -->
          <p-tabpanel value="1">
            <div class="mb-4 flex gap-2">
              <p-select
                [options]="projects"
                [(ngModel)]="selectedProject"
                [placeholder]="'DATA_MIGRATION.FILTER_BY_PROJECT' | translate"
                optionLabel="projectName"
                optionValue="id"
                [showClear]="true"
                (selectionChange)="loadImportJobs()"
              ></p-select>
              <p-select
                [options]="statusOptions"
                [(ngModel)]="selectedJobStatus"
                [placeholder]="'DATA_MIGRATION.FILTER_BY_STATUS' | translate"
                [showClear]="true"
                (selectionChange)="loadImportJobs()"
              ></p-select>
            </div>

            <p-table [value]="importJobs" styleClass="p-datatable-sm" [loading]="loadingJobs">
              <ng-template pTemplate="header">
                <tr>
                  <th>{{ 'DATA_MIGRATION.JOB_NAME' | translate }}</th>
                  <th style="width: 120px">{{ 'DATA_MIGRATION.TYPE' | translate }}</th>
                  <th style="width: 100px">{{ 'DATA_MIGRATION.STATUS' | translate }}</th>
                  <th class="text-right" style="width: 120px">{{ 'DATA_MIGRATION.PROGRESS' | translate }}</th>
                  <th style="width: 150px">{{ 'DATA_MIGRATION.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-job>
                <tr>
                  <td class="font-semibold">{{ job.jobName }}</td>
                  <td>
                    <span class="px-2 py-1 rounded text-xs font-semibold bg-purple-100 text-purple-800">
                      {{ 'DATA_MIGRATION.TYPE.' + job.jobType.toUpperCase() | translate }}
                    </span>
                  </td>
                  <td>
                    <span
                      [class]="
                        'px-2 py-1 rounded text-xs font-semibold ' +
                        (job.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : job.status === 'importing'
                          ? 'bg-blue-100 text-blue-800'
                          : job.status === 'failed'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-800')
                      "
                    >
                      {{ 'DATA_MIGRATION.STATUS.' + job.status.toUpperCase() | translate }}
                    </span>
                  </td>
                  <td>
                    <div *ngIf="job.totalRows > 0" class="flex items-center gap-2">
                      <p-progressBar
                        [value]="(job.processedRows / job.totalRows) * 100"
                        [showValue]="false"
                        styleClass="h-2"
                      ></p-progressBar>
                      <span class="text-xs font-mono">
                        {{ job.processedRows }}/{{ job.totalRows }}
                      </span>
                    </div>
                    <span *ngIf="job.totalRows === 0" class="text-xs text-gray-500">-</span>
                  </td>
                  <td>
                    <div class="flex gap-2">
                      <p-button
                        icon="pi pi-eye"
                        styleClass="p-button-text p-button-sm"
                        (click)="viewJob(job)"
                      ></p-button>
                    </div>
                  </td>
                </tr>
              </ng-template>
            </p-table>
          </p-tabpanel>
        </p-tabpanels>
      </p-tabs>

      <!-- Project Dialog -->
      <p-dialog
        [(visible)]="projectDialog"
        [header]="(selectedProject ? 'DATA_MIGRATION.EDIT_PROJECT' : 'DATA_MIGRATION.NEW_PROJECT') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '900px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'DATA_MIGRATION.CODE' | translate }} *</label>
              <input pInputText [(ngModel)]="projectForm.projectCode" class="w-full" [disabled]="!!selectedProject" required />
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'DATA_MIGRATION.NAME' | translate }} *</label>
              <input pInputText [(ngModel)]="projectForm.projectName" class="w-full" required />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'DATA_MIGRATION.SOURCE_SYSTEM' | translate }}</label>
              <input pInputText [(ngModel)]="projectForm.sourceSystem" class="w-full" />
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'DATA_MIGRATION.TARGET_MODULE' | translate }}</label>
              <input pInputText [(ngModel)]="projectForm.targetModule" class="w-full" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'DATA_MIGRATION.PLANNED_START' | translate }}</label>
              <p-datepicker [(ngModel)]="projectForm.plannedStartDate" [showIcon]="true" dateFormat="yy-mm-dd" class="w-full"></p-datepicker>
            </div>
            <div class="flex flex-col">
              <label class="mb-2 text-sm font-medium">{{ 'DATA_MIGRATION.PLANNED_END' | translate }}</label>
              <p-datepicker [(ngModel)]="projectForm.plannedEndDate" [showIcon]="true" dateFormat="yy-mm-dd" class="w-full"></p-datepicker>
            </div>
          </div>
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'DATA_MIGRATION.DESCRIPTION' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="projectForm.description" rows="3" class="w-full"></textarea>
          </div>
        </div>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="projectDialog = false"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'COMMON.SAVE' | translate"
            icon="pi pi-check"
            (click)="saveProject()"
            [loading]="saving"
            [disabled]="!projectForm.projectCode || !projectForm.projectName"
          ></p-button>
        </ng-template>
      </p-dialog>
    </div>
  `,
})
export class DataMigrationManagementComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);

  // Data
  projects: any[] = [];
  importJobs: any[] = [];
  selectedProject: string = '';
  selectedProjectData: any = null;

  // Filters
  selectedStatus: string = '';
  selectedJobStatus: string = '';

  // Loading states
  loading = false;
  loadingJobs = false;
  saving = false;

  // Dialogs
  projectDialog = false;

  // Options
  statusOptions = [
    { label: 'Planning', value: 'planning' },
    { label: 'Preparation', value: 'preparation' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Validation', value: 'validation' },
    { label: 'Completed', value: 'completed' },
    { label: 'Failed', value: 'failed' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  // Forms
  projectForm = {
    projectCode: '',
    projectName: '',
    description: '',
    sourceSystem: '',
    targetModule: '',
    plannedStartDate: null as Date | null,
    plannedEndDate: null as Date | null,
  };

  businessId: string | null = null;
  private orgService = inject(OrganizationService);

  async ngOnInit() {
    // Get business ID from organization service
    this.orgService.getMyBusiness().subscribe({
      next: (business) => {
        if (business?.id) {
          this.businessId = business.id;
          Promise.all([this.loadProjects(this.businessId!), this.loadImportJobs(this.businessId!)]);
        } else {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ERROR'),
            detail: this.translate.instant('ORGANIZATION.NO_BUSINESS'),
          });
        }
      },
      error: (error: any) => {
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('ERROR'),
          detail: error.message || 'Failed to load business',
        });
      },
    });
  }

  async loadProjects(businessId?: string) {
    if (!businessId && !this.businessId) return;
    const id = businessId || this.businessId!;
    this.loading = true;
    try {
      this.projects = await this.trpc.client.dataMigration.projectsFindAll.query({
        status: this.selectedStatus || undefined,
      });
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loading = false;
    }
  }

  async loadImportJobs(businessId?: string) {
    if (!businessId && !this.businessId) return;
    const id = businessId || this.businessId!;
    this.loadingJobs = true;
    try {
      this.importJobs = await this.trpc.client.dataMigration.importJobsFindAll.query({
        projectId: this.selectedProject || undefined,
        status: this.selectedJobStatus || undefined,
      });
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loadingJobs = false;
    }
  }

  openProjectDialog() {
    this.selectedProjectData = null;
    this.projectForm = {
      projectCode: '',
      projectName: '',
      description: '',
      sourceSystem: '',
      targetModule: '',
      plannedStartDate: null,
      plannedEndDate: null,
    };
    this.projectDialog = true;
  }

  editProject(project: any) {
    this.selectedProjectData = project;
    this.projectForm = {
      projectCode: project.projectCode,
      projectName: project.projectName,
      description: project.description || '',
      sourceSystem: project.sourceSystem || '',
      targetModule: project.targetModule || '',
      plannedStartDate: project.plannedStartDate ? new Date(project.plannedStartDate) : null,
      plannedEndDate: project.plannedEndDate ? new Date(project.plannedEndDate) : null,
    };
    this.projectDialog = true;
  }

  async saveProject() {
    if (!this.projectForm.projectCode || !this.projectForm.projectName) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('DATA_MIGRATION.REQUIRED_FIELDS'),
      });
      return;
    }

    if (!this.businessId) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('ORGANIZATION.NO_BUSINESS'),
      });
      return;
    }

    this.saving = true;
    try {
      if (this.selectedProjectData) {
        await this.trpc.client.dataMigration.projectsUpdate.mutate({
          id: this.selectedProjectData.id,
          ...this.projectForm,
          plannedStartDate: this.projectForm.plannedStartDate || undefined,
          plannedEndDate: this.projectForm.plannedEndDate || undefined,
        });
      } else {
        await this.trpc.client.dataMigration.projectsCreate.mutate({
          ...this.projectForm,
          plannedStartDate: this.projectForm.plannedStartDate || undefined,
          plannedEndDate: this.projectForm.plannedEndDate || undefined,
        });
      }

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant(
          this.selectedProjectData ? 'DATA_MIGRATION.PROJECT_UPDATED' : 'DATA_MIGRATION.PROJECT_CREATED'
        ),
      });

      this.projectDialog = false;
      if (this.businessId) {
        await this.loadProjects(this.businessId);
      }
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.saving = false;
    }
  }

  viewProject(project: any) {
    // TODO: Open detail dialog
    console.log('View project:', project);
  }

  viewJob(job: any) {
    // TODO: Open detail dialog with errors
    console.log('View job:', job);
  }
}

