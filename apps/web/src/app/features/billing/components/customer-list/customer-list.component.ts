
import { Component } from '@angular/core';

@Component({
  selector: 'app-customer-list',
  standalone: false,
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.scss'],
})
export class CustomerListComponent {
  stats = {
    totalCustomers: 1250,
    activeCustomers: 1180,
    suspendedCustomers: 45,
    newThisMonth: 28,
    totalDue: 4500000 // YER
  };

  customers = [
    { number: 'CUS-001', name: 'Mohammed Ali', type: 'Residential', mobile: '777123456', status: 'Active', balance: 0 },
    { number: 'CUS-002', name: 'Al-Huda Supermarket', type: 'Commercial', mobile: '777654321', status: 'Active', balance: 15400 },
    { number: 'CUS-003', name: 'Factory A', type: 'Industrial', mobile: '777987654', status: 'Active', balance: 0 },
    { number: 'CUS-004', name: 'Ahmed Saleh', type: 'Residential', mobile: '777456789', status: 'Suspended', balance: 25000 },
    { number: 'CUS-005', name: 'Government Office', type: 'Government', mobile: '777112233', status: 'Active', balance: 0 },
  ];
}
