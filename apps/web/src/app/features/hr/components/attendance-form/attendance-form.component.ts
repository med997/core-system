import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-attendance-form',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `<div>Attendance Form Component</div>`
})
export class AttendanceFormComponent implements OnInit {
  ngOnInit() {}
}

