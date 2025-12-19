
import { Component } from '@angular/core';

@Component({
  selector: 'app-invoices',
  standalone: false,
  templateUrl: './invoices.component.html',
  styleUrls: ['./invoices.component.css'],
})
export class InvoicesComponent {
  invoices = [
    { number: 'INV-2023-001', customer: 'Mohammed Ali', date: '2023-11-01', amount: 15000, status: 'Paid' },
    { number: 'INV-2023-002', customer: 'Supermall', date: '2023-11-05', amount: 450000, status: 'Unpaid' },
    { number: 'INV-2023-003', customer: 'Factory A', date: '2023-11-10', amount: 120000, status: 'Overdue' },
  ];
}
