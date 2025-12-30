import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-payroll-form',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `<div>Payroll Form Component</div>`
})
export class PayrollFormComponent implements OnInit {
  ngOnInit() {}
}

