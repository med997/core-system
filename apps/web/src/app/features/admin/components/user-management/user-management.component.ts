import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { KpiCardComponent } from '../../../../shared/ui/kpi-card/kpi-card.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { from } from 'rxjs';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, DialogModule, FormsModule, InputTextModule, CheckboxModule, ToastModule, KpiCardComponent, TranslateModule, ScreenInfoDialogComponent],
  template: `
    <div class="space-y-8 animate-fade-in">
      <!-- Mini-Dashboard / KPI Widgets -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <app-kpi-card 
          [title]="'ADMIN.USERS.KPI.TOTAL' | translate" 
          [value]="users?.length || 0" 
          icon="pi pi-users" 
          [trend]="12" 
          [description]="'ADMIN.USERS.KPI.TOTAL_DESC' | translate"
          [isLoading]="loading"
        ></app-kpi-card>
        
        <app-kpi-card 
          [title]="'ADMIN.USERS.KPI.ACTIVE' | translate" 
          value="24" 
          icon="pi pi-check-circle" 
          [trend]="5" 
          [description]="'ADMIN.USERS.KPI.ACTIVE_DESC' | translate"
        ></app-kpi-card>
        
        <app-kpi-card 
          [title]="'ADMIN.USERS.KPI.NEW' | translate" 
          value="8" 
          icon="pi pi-user-plus" 
          [trend]="-2" 
          [description]="'ADMIN.USERS.KPI.NEW_DESC' | translate"
        ></app-kpi-card>
        
        <app-kpi-card 
          [title]="'ADMIN.USERS.KPI.PENDING' | translate" 
          value="3" 
          icon="pi pi-clock" 
          [trend]="0" 
          [description]="'ADMIN.USERS.KPI.PENDING_DESC' | translate"
        ></app-kpi-card>
      </div>

      <!-- Main Content / Data Grid -->
      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <div class="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <div>
            <div class="flex items-center gap-2 mb-1">
                <i class="pi pi-users text-2xl text-primary-500"></i>
                <h2 class="text-xl font-bold text-surface-900 tracking-tight">{{ 'ADMIN.USERS.TITLE' | translate }}</h2>
            </div>
            <p class="text-sm text-surface-500 ms-9">{{ 'ADMIN.USERS.SUBTITLE' | translate }}</p>
          </div>
          <p-button [label]="'ADMIN.USERS.ADD_USER' | translate" icon="pi pi-plus" styleClass="p-button-primary" (onClick)="openNew()"></p-button>
        </div>

        <p-table [value]="users || []" [tableStyle]="{ 'min-width': '50rem' }" styleClass="p-datatable-sm" [loading]="loading">
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'ADMIN.USERS.TABLE.USER' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'ADMIN.USERS.TABLE.ROLE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'ADMIN.USERS.TABLE.ORG' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'ADMIN.USERS.TABLE.BRANCHES' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'ADMIN.USERS.TABLE.STATUS' | translate }}</th>
              <th class="p-4 font-semibold text-end">{{ 'ADMIN.USERS.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-user>
            <tr class="hover:bg-surface-50/50 transition-colors border-b border-surface-100 last:border-0 group">
              <td class="p-4">
                 <div class="flex items-center gap-3">
                     <div class="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-400 to-primary-600 text-white flex items-center justify-center text-xs font-bold shadow-md shadow-primary-500/20">
                         {{ user.username.charAt(0).toUpperCase() }}
                     </div>
                     <div>
                         <div class="font-medium text-surface-900">{{ user.username }}</div>
                         <div class="text-xs text-surface-500">{{ user.email }}</div>
                     </div>
                 </div>
              </td>
              <td class="p-4 text-sm text-surface-600">
                  <span class="px-2 py-1 rounded bg-surface-100 text-surface-600 border border-surface-200 font-medium text-xs">
                    {{ user.role?.name || 'N/A' }}
                  </span>
              </td>
              <td class="p-4 text-sm text-surface-600">{{ user.organization?.name || user.business?.name || 'N/A' }}</td>
              <td class="p-4">
                <div class="flex flex-wrap gap-1">
                  <span *ngFor="let scope of getUserBranches(user)" 
                        class="px-2 py-0.5 rounded text-xs font-medium bg-primary-50 text-primary-700 border border-primary-100">
                    {{ scope.branchName }}
                  </span>
                  <span *ngIf="getUserBranches(user).length === 0" class="text-xs text-surface-400 italic">
                    {{ 'ADMIN.USERS.TABLE.NO_BRANCHES' | translate }}
                  </span>
                </div>
              </td>
              <td class="p-4">
                <span [class]="'px-2 py-0.5 rounded-full text-xs font-semibold ' + (user.isActive ? 'bg-success/10 text-success' : 'bg-surface-200 text-surface-500')">
                  {{ user.isActive ? ('ADMIN.USERS.STATUS.ACTIVE' | translate) : ('ADMIN.USERS.STATUS.INACTIVE' | translate) }}
                </span>
              </td>
              <td class="p-4 text-end">
                <button class="p-2 text-surface-400 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100" (click)="editUser(user)">
                    <i class="pi pi-pencil"></i>
                </button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <p-dialog [header]="'ADMIN.USERS.DIALOG.TITLE' | translate" [modal]="true" [(visible)]="userDialog" [style]="{ width: '90vw', maxWidth: '700px', maxHeight: '90vh' }" [contentStyle]="{ overflow: 'auto' }" styleClass="p-fluid glass-card">
        <ng-template pTemplate="content">
            <div class="field mb-4">
                <label for="username" class="block text-sm font-medium text-surface-700 mb-1">{{ 'ADMIN.USERS.DIALOG.USERNAME' | translate }}</label>
                <input type="text" pInputText id="username" [(ngModel)]="user.username" required autofocus class="w-full bg-surface-50 border-surface-300 focus:border-primary-500 focus:ring-primary-200 rounded-lg" />
            </div>
            <div class="field mb-4">
                <label for="email" class="block text-sm font-medium text-surface-700 mb-1">{{ 'ADMIN.USERS.DIALOG.EMAIL' | translate }}</label>
                <input type="email" pInputText id="email" [(ngModel)]="user.email" required class="w-full bg-surface-50 border-surface-300 focus:border-primary-500 focus:ring-primary-200 rounded-lg" />
            </div>
             <div class="field mb-4">
                <label for="role" class="block text-sm font-medium text-surface-700 mb-1">{{ 'ADMIN.USERS.DIALOG.ROLE' | translate }}</label>
                <select id="role" [(ngModel)]="user.roleId" class="w-full border-surface-300 bg-surface-50 rounded-lg p-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none">
                    <option *ngFor="let role of roles" [value]="role.id">{{ role.name }}</option>
                </select>
            </div>
            <div class="field mb-4">
                <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'ADMIN.USERS.DIALOG.BRANCHES' | translate }}</label>
                <div class="space-y-2 max-h-48 overflow-y-auto border border-surface-200 rounded-lg p-3 bg-surface-50">
                    <div *ngFor="let branch of availableBranches" class="flex items-center gap-2">
                        <input type="checkbox" 
                               [id]="'branch-' + branch.id"
                               [checked]="isBranchSelected(branch.id)"
                               (change)="toggleBranch(branch.id)"
                               class="rounded border-surface-300 text-primary-600 focus:ring-primary-500">
                        <label [for]="'branch-' + branch.id" class="text-sm text-surface-700 cursor-pointer">
                            {{ branch.nameAr }} ({{ branch.code }})
                        </label>
                    </div>
                    <div *ngIf="availableBranches.length === 0" class="text-sm text-surface-500 italic">
                        {{ 'ADMIN.USERS.DIALOG.NO_BRANCHES' | translate }}
                    </div>
                </div>
            </div>
        </ng-template>

        <ng-template pTemplate="footer">
            <div class="flex justify-end gap-2">
                 <p-button [label]="'ADMIN.USERS.DIALOG.CANCEL' | translate" icon="pi pi-times" [text]="true" (onClick)="hideDialog()" styleClass="p-button-secondary text-surface-500 hover:text-surface-800"></p-button>
                 <p-button [label]="'ADMIN.USERS.DIALOG.SAVE' | translate" icon="pi pi-check" (onClick)="saveUser()" styleClass="p-button-primary bg-primary-600 hover:bg-primary-700 border-none"></p-button>
            </div>
        </ng-template>
      </p-dialog>
    </div>
    <p-toast></p-toast>
  `,
  providers: [MessageService]
})
export class UserManagementComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['admin-users'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  users: any[] | null = null;
  roles: any[] = [];
  availableBranches: any[] = [];
  selectedBranchIds: string[] = [];
  loading = false;
  userDialog: boolean = false;
  user: any = {};
  submitted: boolean = false;

  ngOnInit() {
      this.loadUsers();
      this.loadRoles();
      this.loadBranches();
  }

  async loadBranches() {
      try {
          this.availableBranches = await this.trpc.client.organization.getUserAllowedBranches.query();
      } catch (error) {
          console.error('Error loading branches:', error);
          this.availableBranches = [];
      }
  }

  loadUsers() {
      this.loading = true;
      from(this.trpc.client.users.findAll.query()).subscribe({
          next: (data) => {
              // Transform the data to match the expected format
              this.users = data.map((user: any) => ({
                  ...user,
                  role: user.userRoles?.[0]?.role || null,
                  organization: user.business || null,
                  userScopes: user.userScopes || []
              }));
              this.loading = false;
              this.cdr.detectChanges();
          },
          error: (err) => {
              console.error('Error loading users:', err);
              this.loading = false;
              this.messageService.add({
                  severity: 'error',
                  summary: this.translate.instant('ADMIN.USERS.MESSAGES.ERROR'),
                  detail: 'Failed to load users'
              });
              this.cdr.detectChanges();
          }
      });
  }

  loadRoles() {
      from(this.trpc.client.roles.findAll.query()).subscribe({
          next: (data) => {
              this.roles = data;
          },
          error: (err) => {
              console.error('Error loading roles:', err);
          }
      });
  }

  openNew() {
      this.user = {};
      this.selectedBranchIds = [];
      this.submitted = false;
      this.userDialog = true;
  }

  editUser(user: any) {
      this.user = { 
          ...user,
          roleId: user.userRoles?.[0]?.roleId || user.role?.id || null
      };
      // Load selected branches from user scopes
      this.selectedBranchIds = (user.userScopes || [])
          .filter((scope: any) => scope.scopeType === 'branch')
          .map((scope: any) => scope.scopeId);
      this.userDialog = true;
  }

  hideDialog() {
      this.userDialog = false;
      this.submitted = false;
      this.selectedBranchIds = [];
  }

  getUserBranches(user: any): any[] {
      if (!user.userScopes) return [];
      return user.userScopes
          .filter((scope: any) => scope.scopeType === 'branch' && scope.branch)
          .map((scope: any) => ({
              id: scope.scopeId,
              branchName: scope.branch?.nameAr || scope.branch?.name || 'Unknown'
          }));
  }

  isBranchSelected(branchId: string): boolean {
      return this.selectedBranchIds.includes(branchId);
  }

  toggleBranch(branchId: string) {
      const index = this.selectedBranchIds.indexOf(branchId);
      if (index > -1) {
          this.selectedBranchIds.splice(index, 1);
      } else {
          this.selectedBranchIds.push(branchId);
      }
  }

  async saveUser() {
      this.submitted = true;

      // Basic validation
      if (!this.user.username || !this.user.email) return;

      if (this.user.id) {
          // Update
          const updateData: any = {
              email: this.user.email,
              username: this.user.username,
          };
          if (this.user.roleId) {
              updateData.roleId = this.user.roleId;
          }

          try {
              // Update user basic info
              await this.trpc.client.users.update.mutate({
                  id: this.user.id,
                  data: updateData
              });

              // Update branch assignments
              await this.updateUserBranchScopes(this.user.id, this.user.roleId || this.user.userRoles?.[0]?.roleId);

              this.messageService.add({ 
                  severity: 'success', 
                  summary: this.translate.instant('ADMIN.USERS.MESSAGES.SUCCESS'), 
                  detail: this.translate.instant('ADMIN.USERS.MESSAGES.UPDATED') 
              });
              this.loadUsers();
              this.userDialog = false;
              this.user = {};
              this.selectedBranchIds = [];
          } catch (err: any) {
              console.error('Error updating user:', err);
              this.messageService.add({ 
                  severity: 'error', 
                  summary: this.translate.instant('ADMIN.USERS.MESSAGES.ERROR'), 
                  detail: err.message || this.translate.instant('ADMIN.USERS.MESSAGES.UPDATE_FAILED') 
              });
          }
      } else {
          // Create
          const createData: any = {
              email: this.user.email,
              username: this.user.username,
              password: 'password123', // Default password
          };
          if (this.user.roleId) {
              createData.roleId = this.user.roleId;
          }

          try {
              // Create user
              const newUser = await this.trpc.client.users.create.mutate(createData);

              // Update branch assignments for new user
              if (newUser?.id && this.user.roleId) {
                  await this.updateUserBranchScopes(newUser.id, this.user.roleId);
              }

              this.messageService.add({ 
                  severity: 'success', 
                  summary: this.translate.instant('ADMIN.USERS.MESSAGES.SUCCESS'), 
                  detail: this.translate.instant('ADMIN.USERS.MESSAGES.CREATED') 
              });
              this.loadUsers();
              this.userDialog = false;
              this.user = {};
              this.selectedBranchIds = [];
          } catch (err: any) {
              console.error('Error creating user:', err);
              this.messageService.add({ 
                  severity: 'error', 
                  summary: this.translate.instant('ADMIN.USERS.MESSAGES.ERROR'), 
                  detail: err.message || this.translate.instant('ADMIN.USERS.MESSAGES.CREATE_FAILED') 
              });
          }
      }
  }

  async updateUserBranchScopes(userId: string, roleId: string | null | undefined) {
      if (!roleId) {
          console.warn('No roleId provided, skipping branch scope assignment');
          return;
      }

      try {
          // Get existing branch scopes for this user
          const existingScopes = await this.trpc.client.organization.userScopesFindAll.query({ userId });
          const branchScopes = existingScopes.filter((scope: any) => scope.scopeType === 'branch');

          // Delete existing branch scopes
          for (const scope of branchScopes) {
              await this.trpc.client.organization.userScopesDelete.mutate({ id: scope.id });
          }

          // Create new branch scopes for selected branches
          for (const branchId of this.selectedBranchIds) {
              await this.trpc.client.organization.userScopesCreate.mutate({
                  userId,
                  scopeType: 'branch',
                  scopeId: branchId,
                  roleId: roleId,
                  canView: true,
                  canCreate: false,
                  canEdit: false,
                  canDelete: false,
                  canApprove: false,
                  isPrimary: false,
              });
          }
      } catch (error) {
          console.error('Error updating user branch scopes:', error);
          throw error;
      }
  }

  findIndexById(id: string): number {
      if (!this.users) return -1;
      let index = -1;
      for (let i = 0; i < this.users.length; i++) {
          if (this.users[i].id === id) {
              index = i;
              break;
          }
      }
      return index;
  }
}

