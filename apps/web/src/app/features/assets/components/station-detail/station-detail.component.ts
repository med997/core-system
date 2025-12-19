import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-station-detail',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './station-detail.component.html',
  styleUrls: ['./station-detail.component.scss']
})
export class StationDetailComponent implements OnInit {
  stationId: string | null = null;
  activeTab = 'overview';

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.stationId = this.route.snapshot.paramMap.get('id');
  }

  setTab(tab: string) {
    this.activeTab = tab;
  }
}
