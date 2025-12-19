import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-solar-station-list',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './solar-station-list.component.html',
  styleUrls: ['./solar-station-list.component.scss']
})
export class SolarStationListComponent implements OnInit {
  solarStations: any[] = [];
  stats = {
    totalCapacity: 0,
    dailyProduction: 0,
    co2Saved: 0
  };

  constructor() {}

  ngOnInit(): void {
    // Mock data based on roadmap
    this.solarStations = [
      { id: 'S1', name: 'Omar School Solar', capacity: 150, panels: 450, status: 'Active' },
      { id: 'S2', name: 'Osama School Solar', capacity: 200, panels: 600, status: 'Active' },
    ];
    this.stats.totalCapacity = 350; // kW
    this.stats.dailyProduction = 2.1; // MWh
    this.stats.co2Saved = 1.5; // Tons
  }
}
