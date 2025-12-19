
import { Component } from '@angular/core';

@Component({
  selector: 'app-subsidy-dashboard',
  standalone: false,
  templateUrl: './subsidy-dashboard.component.html',
  styleUrls: ['./subsidy-dashboard.component.scss'],
})
export class SubsidyDashboardComponent {
  stats = {
    beneficiaries: 2200,
    monthlyQuota: 176000, // 2200 * 80 avg
    consumedQuota: 145000,
    exceededUsers: 145,
    fundValue: 12500000 // YER
  };

  programs = [
    { name: 'HODEIDAH_A', description: 'Hodeidah Support Class A', limit: '82 kWh', users: 1500, status: 'Active' },
    { name: 'HODEIDAH_B', description: 'Hodeidah Support Class B', limit: '64 kWh', users: 700, status: 'Active' },
  ];
}
