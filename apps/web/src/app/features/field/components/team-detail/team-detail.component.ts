import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { TableModule } from 'primeng/table';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-team-detail',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    DialogModule,
    ButtonModule,
    CardModule,
    TagModule,
    TableModule,
  ],
  templateUrl: './team-detail.component.html',
  styleUrls: ['./team-detail.component.scss']
})
export class TeamDetailComponent implements OnInit {
  @Input() team: any = null;
  @Input() visible = false;
  @Output() closed = new EventEmitter<void>();

  private translate = inject(TranslateService);

  teamDetails: any = null;
  loading = false;

  constructor(
    private trpc: TrpcService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    if (this.team?.id) {
      await this.loadTeamDetails();
    }
  }

  async loadTeamDetails() {
    this.loading = true;
    try {
      this.teamDetails = await this.trpc.client.field.teams.findOne.query({
        id: this.team.id,
      });
    } catch (error: any) {
      console.error('Error loading team details:', error);
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onClose() {
    this.closed.emit();
  }

  getStatusSeverity(status: boolean): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    return status ? 'success' : 'danger';
  }

  getStatusLabel(status: boolean): string {
    return status ? 'FIELD.TEAMS.ACTIVE' : 'FIELD.TEAMS.INACTIVE';
  }

  get dialogHeader(): string {
    return this.translate.instant('FIELD.TEAMS.DETAILS');
  }
}

