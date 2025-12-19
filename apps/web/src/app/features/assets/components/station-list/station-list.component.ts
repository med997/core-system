import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-station-list',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './station-list.component.html',
  styleUrls: ['./station-list.component.scss']
})
export class StationListComponent implements OnInit {
  stations: any[] = [];
  stats = {
    total: 0,
    totalCapacity: 0,
    active: 0
  };

  constructor() {}

  ngOnInit(): void {
    // Mock data for Phase 2 UI demo
    this.stations = [
      { id: '1', name: 'Main Power Station', type: 'Generation', location: 'Industrial Zone', status: 'Active' },
      { id: '2', name: 'North Substation', type: 'Distribution', location: 'North District', status: 'Active' },
      { id: '3', name: 'Solar Field A', type: 'Solar', location: 'Desert Road', status: 'Maintenance' },
    ];
    this.calculateStats();
  }

  calculateStats() {
    this.stats.total = this.stations.length;
    this.stats.active = this.stations.filter(s => s.status === 'Active').length;
    this.stats.totalCapacity = 1500; // Mock BMW
  }
}
