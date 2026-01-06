import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TeamFormComponent } from '../team-form/team-form.component';
import { TeamDetailComponent } from '../team-detail/team-detail.component';
import { BaseTableComponent } from '../../../../shared/components/base-table/base-table.component';
import { BaseTableConfig } from '../../../../shared/components/base-table/base-table.types';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-team-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    ConfirmDialogModule,
    TeamFormComponent,
    TeamDetailComponent,
    BaseTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './team-list.component.html',
  styleUrls: ['./team-list.component.scss'],
})
export class TeamListComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['field-teams'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  // Dialogs
  showAddDialog = false;
  showEditDialog = false;
  showDetailDialog = false;
  selectedTeam: any = null;

  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;
  tableConfig!: BaseTableConfig;

  async ngOnInit() {
    this.initTableConfig();
    this.cdr.detectChanges();
  }

  initTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-users',
        title: 'FIELD.TEAMS.TITLE',
        subtitle: 'FIELD.TEAMS.SUBTITLE',
        addButton: {
          label: 'FIELD.TEAMS.ADD_NEW',
          handler: () => this.onAdd(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        { field: 'code', header: 'FIELD.TEAMS.CODE', type: 'text', sortable: true },
        { field: 'name', header: 'FIELD.TEAMS.NAME', type: 'text', sortable: true },
        {
          field: 'specialization',
          header: 'FIELD.TEAMS.SPECIALIZATION',
          type: 'custom',
          sortable: false,
          template: ((translate: TranslateService) => (row: any) => {
            const notSpecified = translate.instant('COMMON.NOT_SPECIFIED');
            return row.specialization
              ? `<span class="text-surface-600">${row.specialization}</span>`
              : `<span class="text-surface-400">${notSpecified}</span>`;
          })(this.translate),
        },
        {
          field: 'teamLeader',
          header: 'FIELD.TEAMS.LEADER',
          type: 'custom',
          sortable: false,
          template: ((translate: TranslateService) => (row: any) => {
            const notAssigned = translate.instant('COMMON.NOT_ASSIGNED');
            return row.teamLeader
              ? `<span class="text-surface-700">${row.teamLeader.name}</span>`
              : `<span class="text-surface-400">${notAssigned}</span>`;
          })(this.translate),
        },
        {
          field: 'members',
          header: 'FIELD.TEAMS.MEMBERS_COUNT',
          type: 'custom',
          sortable: false,
          template: (row: any) => {
            return `<span class="font-semibold">${row.members?.length || 0}</span>`;
          },
        },
        {
          field: '_count',
          header: 'FIELD.TEAMS.OPERATIONS_COUNT',
          type: 'custom',
          sortable: false,
          template: (row: any) => {
            return `<span class="font-semibold">${row._count?.assignedOperations || 0}</span>`;
          },
        },
        {
          field: 'isActive',
          header: 'FIELD.TEAMS.STATUS',
          type: 'tag',
          sortable: true,
        },
      ],
      filters: [
        {
          field: 'searchTerm',
          type: 'text',
          label: 'COMMON.SEARCH',
          placeholder: 'FIELD.TEAMS.SEARCH_PLACEHOLDER',
          icon: 'pi pi-search',
        },
        {
          field: 'isActive',
          type: 'select',
          label: 'FIELD.TEAMS.STATUS',
          placeholder: 'FIELD.TEAMS.SELECT_STATUS',
          options: [
            { label: 'COMMON.ALL', value: null },
            { label: 'FIELD.TEAMS.ACTIVE', value: true },
            { label: 'FIELD.TEAMS.INACTIVE', value: false },
          ],
        },
      ],
      actions: [
        {
          type: 'view',
          icon: 'pi pi-eye',
          severity: 'info',
          tooltip: 'FIELD.TEAMS.VIEW_DETAILS',
          handler: (row: any) => this.onView(row),
        },
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'FIELD.TEAMS.EDIT',
          handler: (row: any) => this.onEdit(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'FIELD.TEAMS.DELETE',
          handler: (row: any) => this.onDelete(row),
        },
      ],
      apiQuery: async (params: any) => {
        // API returns array, so we need to adapt it
        const result = await this.trpc.client.field.teams.findAll.query({
          isActive: params.isActive !== null && params.isActive !== undefined ? params.isActive : undefined,
          searchTerm: params.searchTerm || undefined,
        });
        
        // Adapt array response to { items, total } format
        const items = Array.isArray(result) ? result : [];
        return {
          items,
          total: items.length,
        };
      },
      pagination: {
        rows: 10,
        rowsPerPageOptions: [10, 25, 50],
      },
      emptyMessage: 'FIELD.TEAMS.NO_DATA',
      globalFilterFields: ['name', 'code', 'description'],
    };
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
    this.confirmationService.confirm({
      message: this.translate.instant('FIELD.TEAMS.DELETE_CONFIRM', { name: team.name }),
      header: this.translate.instant('COMMON.CONFIRM'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.trpc.client.field.teams.delete.mutate({ id: team.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('FIELD.TEAMS.DELETE_SUCCESS'),
          });
          // Reload base table data
          if (this.baseTable) {
            this.baseTable.reload();
          }
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('FIELD.TEAMS.DELETE_ERROR'),
            detail: error.message,
          });
        }
      },
    });
  }

  onFormSaved() {
    this.showAddDialog = false;
    this.showEditDialog = false;
    // Reload base table data
    if (this.baseTable) {
      this.baseTable.reload();
    }
  }

  onFormCanceled() {
    this.showAddDialog = false;
    this.showEditDialog = false;
    this.selectedTeam = null;
  }
}
