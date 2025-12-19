
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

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
  imports: [CommonModule],
  templateUrl: './wbs-editor.html',
  styleUrl: './wbs-editor.css',
})
export class WbsEditor {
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

  togglePlan(plan: WbsPlan) {
    plan.isExpanded = !plan.isExpanded;
  }
}
