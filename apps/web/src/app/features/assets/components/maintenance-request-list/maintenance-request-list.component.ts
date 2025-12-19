import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-maintenance-request-list',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './maintenance-request-list.component.html',
  styleUrls: ['./maintenance-request-list.component.scss']
})
export class MaintenanceRequestListComponent implements OnInit {
  requests: any[] = [];
  stats = {
    open: 0,
    urgent: 0,
    completedMonth: 0
  };

  constructor() {}

  ngOnInit(): void {
    // Mock data
    this.requests = [
      { id: 'REQ-101', title: 'Generator Overheating', asset: 'Gen-001', priority: 'High', status: 'Open', date: '2025-12-18' },
      { id: 'REQ-102', title: 'Solar Panel Cleaning', asset: 'Solar-S1', priority: 'Low', status: 'In Progress', date: '2025-12-17' },
      { id: 'REQ-103', title: 'Oil Leakage', asset: 'Trans-005', priority: 'Critical', status: 'Pending', date: '2025-12-19' },
    ];
    this.stats.open = 3;
    this.stats.urgent = 1;
    this.stats.completedMonth = 12;
  }
}
