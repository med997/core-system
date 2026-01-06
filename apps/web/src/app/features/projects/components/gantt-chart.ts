import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScreenInfoDialogComponent } from '../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../shared/data/screen-info.data';

interface Task {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  percentComplete: number;
}

@Component({
  selector: 'app-gantt-chart',
  standalone: true,
  imports: [CommonModule, ScreenInfoDialogComponent],
  templateUrl: './gantt-chart.html',
  styleUrl: './gantt-chart.css',
})
export class GanttChart {
  screenInfo = SCREEN_INFO_DATA['projects-gantt'];
  currentDate = new Date('2024-02-01');
  
  tasks: Task[] = [
    {
      id: '1',
      name: 'Site Survey',
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-01-29'),
      percentComplete: 100
    },
    {
      id: '2',
      name: 'Fencing',
      startDate: new Date('2024-01-30'),
      endDate: new Date('2024-02-06'),
      percentComplete: 100
    },
    {
      id: '3',
      name: 'Civil Works',
      startDate: new Date('2024-02-07'),
      endDate: new Date('2024-03-24'),
      percentComplete: 45
    },
    {
      id: '4',
      name: 'Mounting Installation',
      startDate: new Date('2024-03-25'),
      endDate: new Date('2024-04-24'),
      percentComplete: 0
    }
  ];

  viewStart = new Date('2024-01-01');
  viewEnd = new Date('2024-05-31');

  get totalDays(): number {
    return (this.viewEnd.getTime() - this.viewStart.getTime()) / (1000 * 3600 * 24);
  }

  getTaskLeft(task: Task): number {
    const startDiff = task.startDate.getTime() - this.viewStart.getTime();
    return (startDiff / (1000 * 3600 * 24)) / this.totalDays * 100;
  }

  getTaskWidth(task: Task): number {
    const duration = (task.endDate.getTime() - task.startDate.getTime()) / (1000 * 3600 * 24);
    return (duration / this.totalDays) * 100;
  }
}
