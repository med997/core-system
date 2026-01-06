import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `<div>Employee Form Component</div>`
})
export class EmployeeFormComponent implements OnInit {
  ngOnInit() {}
}

