import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ScreenInfoDialogComponent } from '../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../shared/data/screen-info.data';

@Component({
  selector: 'app-project-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, ToastModule, ScreenInfoDialogComponent],
  providers: [MessageService],
  templateUrl: './project-dashboard.html',
  styleUrl: './project-dashboard.css',
})
export class ProjectDashboard {
  screenInfo = SCREEN_INFO_DATA['projects-dashboard'];
  projects = [
    {
      id: '1',
      name: 'Solar Plant Expansion - Phase 1',
      type: 'Solar Infrastructure',
      status: 'In Progress',
      budget: 1500000,
      spent: 450000,
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-08-30'),
      progress: 35,
      manager: 'Ahmed Al-Sayed'
    },
    {
      id: '2',
      name: 'Main Grid Upgrade',
      type: 'Maintenance',
      status: 'Pending',
      budget: 500000,
      spent: 0,
      startDate: new Date('2024-06-01'),
      endDate: new Date('2024-09-01'),
      progress: 0,
      manager: 'Sarah Johnson'
    },
    {
      id: '3',
      name: 'Station B Battery Installation',
      type: 'Upgrade',
      status: 'Completed',
      budget: 750000,
      spent: 720000,
      startDate: new Date('2023-11-01'),
      endDate: new Date('2024-02-28'),
      progress: 100,
      manager: 'Mohammed Ali'
    }
  ];

  constructor(private router: Router, private messageService: MessageService) {}

  get totalBudget(): number {
    return this.projects.reduce((sum, p) => sum + p.budget, 0);
  }

  get activeProjectsCount(): number {
    return this.projects.filter(p => p.status === 'In Progress').length;
  }

  openNewProject() {
    // TODO: Implement project creation dialog or navigate to project form
    this.messageService.add({ severity: 'info', summary: 'New Project', detail: 'Project creation form will open here' });
    console.log('Opening new project form...');
  }

  openProjectSettings(project: any) {
    // TODO: Implement project settings dialog
    this.messageService.add({ severity: 'info', summary: 'Project Settings', detail: `Settings for ${project.name} will open here` });
    console.log('Opening settings for project:', project);
  }
}
