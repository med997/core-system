
import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ScreenInfoDialogComponent } from '../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../shared/data/screen-info.data';

interface WbsTask {
  id: string;
  name: string;
  duration: number;
  startDate: Date;
  endDate: Date;
  status: 'Pending' | 'In Progress' | 'Completed';
  assignedTo?: string;
}

interface WbsPlan {
  id: string;
  name: string;
  budget: number;
  tasks: WbsTask[];
  isExpanded?: boolean;
}

@Component({
  selector: 'app-wbs-editor',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    InputNumberModule,
    DatePickerModule,
    Select,
    ToastModule,
    TranslateModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService],
  templateUrl: './wbs-editor.html',
  styleUrl: './wbs-editor.css',
})
export class WbsEditor {
  createPlanDialogVisible = false;
  createTaskDialogVisible = false;
  selectedPlan: WbsPlan | null = null;
  saving = false;

  // Create Plan form
  currentPlan: any = {
    name: '',
    budget: 0,
  };

  // Create Task form
  currentTask: any = {
    name: '',
    duration: 1,
    startDate: new Date(),
    endDate: new Date(),
    status: 'Pending',
    assignedTo: '',
  };

  statuses = [
    { label: 'Pending', value: 'Pending' },
    { label: 'In Progress', value: 'In Progress' },
    { label: 'Completed', value: 'Completed' },
  ];
  
  // Screen Info
  screenInfo = SCREEN_INFO_DATA['projects-wbs'];

  plans: WbsPlan[] = [
    {
      id: 'p1',
      name: 'Phase 1: Mobilization & Site Prep',
      budget: 150000,
      isExpanded: true,
      tasks: [
        {
          id: 't1',
          name: 'Site Survey & Geotech Analysis',
          duration: 14,
          startDate: new Date('2024-01-15'),
          endDate: new Date('2024-01-29'),
          status: 'Completed',
          assignedTo: 'GeoTech Corp'
        },
        {
          id: 't2',
          name: 'Fencing & Security Setup',
          duration: 7,
          startDate: new Date('2024-01-30'),
          endDate: new Date('2024-02-06'),
          status: 'Completed',
          assignedTo: 'Internal Ops'
        }
      ]
    },
    {
      id: 'p2',
      name: 'Phase 2: Infrastructure Construction',
      budget: 850000,
      isExpanded: true,
      tasks: [
        {
          id: 't3',
          name: 'Civil Works & Foundation',
          duration: 45,
          startDate: new Date('2024-02-07'),
          endDate: new Date('2024-03-24'),
          status: 'In Progress',
          assignedTo: 'BuildCo Ltd'
        },
        {
          id: 't4',
          name: 'Mounting Structure Installation',
          duration: 30,
          startDate: new Date('2024-03-25'),
          endDate: new Date('2024-04-24'),
          status: 'Pending',
          assignedTo: 'SolarTech'
        }
      ]
    }
  ];

  constructor(
    private messageService: MessageService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  togglePlan(plan: WbsPlan) {
    plan.isExpanded = !plan.isExpanded;
  }

  openNewPlan() {
    this.currentPlan = {
      name: '',
      budget: 0,
    };
    this.createPlanDialogVisible = true;
  }

  async savePlan() {
    if (!this.currentPlan.name) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('PROJECTS.WBS.WARNING.VALIDATION'),
        detail: this.translate.instant('PROJECTS.WBS.WARNING.NAME_REQUIRED'),
      });
      return;
    }

    this.saving = true;
    try {
      const newPlan: WbsPlan = {
        id: `p${Date.now()}`,
        name: this.currentPlan.name,
        budget: this.currentPlan.budget || 0,
        tasks: [],
        isExpanded: true,
      };
      this.plans.push(newPlan);
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('PROJECTS.WBS.SUCCESS.PLAN_CREATED_TITLE'),
        detail: this.translate.instant('PROJECTS.WBS.SUCCESS.PLAN_CREATED_MSG'),
      });
      this.createPlanDialogVisible = false;
      this.cdr.detectChanges();
    } catch (error: any) {
      console.error('Error creating plan:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('PROJECTS.WBS.ERROR.CREATE_PLAN_TITLE'),
        detail: error.message || this.translate.instant('PROJECTS.WBS.ERROR.CREATE_PLAN_MSG'),
      });
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }

  addTask(plan: WbsPlan) {
    this.selectedPlan = plan;
    this.currentTask = {
      name: '',
      duration: 1,
      startDate: new Date(),
      endDate: new Date(),
      status: 'Pending',
      assignedTo: '',
    };
    this.createTaskDialogVisible = true;
  }

  onTaskStartDateChange() {
    if (this.currentTask.startDate && this.currentTask.duration) {
      const endDate = new Date(this.currentTask.startDate);
      endDate.setDate(endDate.getDate() + this.currentTask.duration);
      this.currentTask.endDate = endDate;
    }
  }

  onTaskDurationChange() {
    if (this.currentTask.startDate && this.currentTask.duration) {
      const endDate = new Date(this.currentTask.startDate);
      endDate.setDate(endDate.getDate() + this.currentTask.duration);
      this.currentTask.endDate = endDate;
    }
  }

  async saveTask() {
    if (!this.currentTask.name || !this.selectedPlan) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('PROJECTS.WBS.WARNING.VALIDATION'),
        detail: this.translate.instant('PROJECTS.WBS.WARNING.TASK_NAME_REQUIRED'),
      });
      return;
    }

    this.saving = true;
    try {
      const newTask: WbsTask = {
        id: `t${Date.now()}`,
        name: this.currentTask.name,
        duration: this.currentTask.duration || 1,
        startDate: this.currentTask.startDate || new Date(),
        endDate: this.currentTask.endDate || new Date(),
        status: this.currentTask.status || 'Pending',
        assignedTo: this.currentTask.assignedTo || undefined,
      };
      this.selectedPlan.tasks.push(newTask);
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('PROJECTS.WBS.SUCCESS.TASK_CREATED_TITLE'),
        detail: this.translate.instant('PROJECTS.WBS.SUCCESS.TASK_CREATED_MSG'),
      });
      this.createTaskDialogVisible = false;
      this.selectedPlan = null;
      this.cdr.detectChanges();
    } catch (error: any) {
      console.error('Error creating task:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('PROJECTS.WBS.ERROR.CREATE_TASK_TITLE'),
        detail: error.message || this.translate.instant('PROJECTS.WBS.ERROR.CREATE_TASK_MSG'),
      });
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }
}
