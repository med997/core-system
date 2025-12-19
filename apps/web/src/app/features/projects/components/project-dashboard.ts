import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-project-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './project-dashboard.html',
  styleUrl: './project-dashboard.css',
})
export class ProjectDashboard {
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

  get totalBudget(): number {
    return this.projects.reduce((sum, p) => sum + p.budget, 0);
  }

  get activeProjectsCount(): number {
    return this.projects.filter(p => p.status === 'In Progress').length;
  }
}
