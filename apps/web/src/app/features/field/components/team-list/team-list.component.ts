import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { DialogModule } from 'primeng/dialog';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateService } from '@ngx-translate/core';
import { TeamFormComponent } from '../team-form/team-form.component';
import { TeamDetailComponent } from '../team-detail/team-detail.component';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-team-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    Select,
    DialogModule,
    CardModule,
    TagModule,
    TooltipModule,
    ToastModule,
    TeamFormComponent,
    TeamDetailComponent,
    ScreenInfoDialogComponent,
  ],
  templateUrl: './team-list.component.html',
  styleUrls: ['./team-list.component.scss'],
})
export class TeamListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['field-teams'];
  teams: any[] = [];
  loading = false;
  searchTerm = '';
  isActiveFilter: boolean | null = null;

  // Dialogs
  showAddDialog = false;
  showEditDialog = false;
  showDetailDialog = false;
  selectedTeam: any = null;

  statusOptions: any[] = [];

  constructor(
    private trpc: TrpcService,
    private translate: TranslateService,
    private messageService: MessageService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    this.initOptions();
    await this.loadTeams();
  }

  initOptions() {
    this.statusOptions = [
      { label: this.translate.instant('COMMON.ALL'), value: null },
      { label: this.translate.instant('FIELD.TEAMS.ACTIVE'), value: true },
      { label: this.translate.instant('FIELD.TEAMS.INACTIVE'), value: false },
    ];
  }

  async loadTeams() {
    this.loading = true;
    try {
      const result = await this.trpc.client.field.teams.findAll.query({
        isActive: this.isActiveFilter !== null ? this.isActiveFilter : undefined,
        searchTerm: this.searchTerm || undefined,
      });
      this.teams = result;
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.TEAMS.LOAD_ERROR'),
        detail: error.message,
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onSearch() {
    this.loadTeams();
  }

  onFilterChange() {
    this.loadTeams();
  }

  onAdd() {
    this.selectedTeam = null;
    this.showAddDialog = true;
  }

  onEdit(team: any) {
    this.selectedTeam = team;
    this.showEditDialog = true;
  }

  onView(team: any) {
    this.selectedTeam = team;
    this.showDetailDialog = true;
  }

  async onDelete(team: any) {
    if (!confirm(this.translate.instant('FIELD.TEAMS.DELETE_CONFIRM', { name: team.name }))) {
      return;
    }

    try {
      await this.trpc.client.field.teams.delete.mutate({ id: team.id });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('FIELD.TEAMS.DELETE_SUCCESS'),
      });
      await this.loadTeams();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.TEAMS.DELETE_ERROR'),
        detail: error.message,
      });
    }
  }

  onFormSaved() {
    this.showAddDialog = false;
    this.showEditDialog = false;
    this.loadTeams();
  }

  onFormCanceled() {
    this.showAddDialog = false;
    this.showEditDialog = false;
    this.selectedTeam = null;
  }

  getStatusSeverity(status: boolean): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    return status ? 'success' : 'danger';
  }

  getStatusLabel(status: boolean): string {
    return status ? 'FIELD.TEAMS.ACTIVE' : 'FIELD.TEAMS.INACTIVE';
  }
}

