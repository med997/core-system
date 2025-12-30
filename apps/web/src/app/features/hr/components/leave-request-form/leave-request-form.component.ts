import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-leave-request-form',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `<div>Leave Request Form Component</div>`
})
export class LeaveRequestFormComponent implements OnInit {
  ngOnInit() {}
}

