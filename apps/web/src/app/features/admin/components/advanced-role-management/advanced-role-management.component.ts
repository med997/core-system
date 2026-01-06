import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { CheckboxModule } from 'primeng/checkbox';
import { CardModule } from 'primeng/card';
import { TabsModule } from 'primeng/tabs';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-advanced-role-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    CheckboxModule,
    CardModule,
    TabsModule,
    TagModule,
    ToastModule,
    TranslateModule,
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">{{ 'ADMIN.ROLES.ADVANCED.TITLE' | translate }}</h2>
        <div class="flex gap-2">
          <p-button
            [label]="'ADMIN.ROLES.CLONE_ROLE' | translate"
            icon="pi pi-copy"
            (click)="openCloneDialog()"
            [disabled]="!selectedRole"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'ADMIN.ROLES.ADD_ROLE' | translate"
            icon="pi pi-plus"
            (click)="openNew()"
          ></p-button>
        </div>
      </div>

      <!-- Roles Table -->
      <p-table
        [value]="roles || []"
        [selection]="selectedRole"
        (selectionChange)="selectedRole = $event"
        [loading]="loading"
        styleClass="p-datatable-sm"
        [rowHover]="true"
        selectionMode="single"
        dataKey="id"
      >
        <ng-template pTemplate="header">
          <tr>
            <th style="width: 50px"></th>
            <th>{{ 'ADMIN.ROLES.TABLE.NAME' | translate }}</th>
            <th>{{ 'ADMIN.ROLES.TABLE.DESC' | translate }}</th>
            <th>{{ 'ADMIN.ROLES.TABLE.PERMISSIONS' | translate }}</th>
            <th>{{ 'ADMIN.ROLES.TABLE.USERS' | translate }}</th>
            <th>{{ 'ADMIN.ROLES.TABLE.STATUS' | translate }}</th>
            <th style="width: 200px">{{ 'ADMIN.ROLES.TABLE.ACTIONS' | translate }}</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-role>
          <tr [class.bg-blue-50]="selectedRole?.id === role.id">
            <td>
              <p-checkbox [ngModel]="selectedRole?.id === role.id" (onChange)="selectRole(role)"></p-checkbox>
            </td>
            <td>
              <div class="font-semibold">{{ role.name }}</div>
              <div class="text-xs text-gray-500" *ngIf="role.code">{{ role.code }}</div>
            </td>
            <td>{{ role.description || '-' }}</td>
            <td>
              <span class="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-semibold">
                {{ role.rolePermissions?.length || 0 }} {{ 'ADMIN.ROLES.TABLE.PERMISSIONS' | translate }}
              </span>
            </td>
            <td>
              <span class="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-semibold">
                {{ role._count?.userRoles || 0 }} {{ 'ADMIN.ROLES.TABLE.USERS' | translate }}
              </span>
            </td>
            <td>
              <p-tag
                [value]="role.isSystem ? ('ADMIN.ROLES.SYSTEM' | translate) : ('ADMIN.ROLES.CUSTOM' | translate)"
                [severity]="role.isSystem ? 'info' : 'success'"
              ></p-tag>
            </td>
            <td>
              <div class="flex gap-2">
                <p-button
                  icon="pi pi-eye"
                  styleClass="p-button-text p-button-sm"
                  (click)="viewRole(role)"
                  [title]="'ADMIN.ROLES.VIEW' | translate"
                ></p-button>
                <p-button
                  icon="pi pi-pencil"
                  styleClass="p-button-text p-button-sm"
                  (click)="editRole(role)"
                  [title]="'ADMIN.ROLES.EDIT' | translate"
                ></p-button>
                <p-button
                  icon="pi pi-trash"
                  styleClass="p-button-text p-button-sm p-button-danger"
                  (click)="deleteRole(role)"
                  [disabled]="role.isSystem"
                  [title]="'ADMIN.ROLES.DELETE' | translate"
                ></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>

      <!-- Role Dialog -->
      <p-dialog
        [(visible)]="roleDialog"
        [header]="(editingRole ? 'ADMIN.ROLES.EDIT_ROLE' : 'ADMIN.ROLES.ADD_ROLE') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '800px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
        [draggable]="false"
        [resizable]="false"
      >
        <p-tabs value="0" *ngIf="roleDialog">
          <p-tablist>
            <p-tab value="0">{{ 'ADMIN.ROLES.BASIC_INFO' | translate }}</p-tab>
            <p-tab value="1">{{ 'ADMIN.ROLES.PERMISSIONS' | translate }}</p-tab>
            <p-tab value="2" *ngIf="editingRole">{{ 'ADMIN.ROLES.USERS' | translate }}</p-tab>
          </p-tablist>
          <p-tabpanels>
            <!-- Basic Info -->
            <p-tabpanel value="0">
              <div class="space-y-4">
              <div class="flex flex-col">
                <label class="mb-2 text-sm font-medium">{{ 'ADMIN.ROLES.NAME' | translate }} *</label>
                <input pInputText [(ngModel)]="roleForm.name" class="w-full" required />
              </div>

              <div class="flex flex-col">
                <label class="mb-2 text-sm font-medium">{{ 'ADMIN.ROLES.DESCRIPTION' | translate }}</label>
                <textarea pInputTextarea [(ngModel)]="roleForm.description" rows="3" class="w-full"></textarea>
              </div>
            </div>
            </p-tabpanel>

            <!-- Permissions -->
            <p-tabpanel value="1">
              <div class="space-y-4">
              <div class="flex justify-between items-center mb-4">
                <span class="text-sm text-gray-600">
                  {{ 'ADMIN.ROLES.SELECT_PERMISSIONS' | translate }}
                </span>
                <div class="flex gap-2">
                  <p-button
                    [label]="'ADMIN.ROLES.SELECT_ALL' | translate"
                    (click)="selectAllPermissions()"
                    [text]="true"
                    styleClass="p-button-sm"
                  ></p-button>
                  <p-button
                    [label]="'ADMIN.ROLES.DESELECT_ALL' | translate"
                    (click)="deselectAllPermissions()"
                    [text]="true"
                    styleClass="p-button-sm"
                  ></p-button>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                <div *ngFor="let permission of allPermissions" class="flex items-center space-x-2 p-2 border border-surface-200 rounded hover:bg-surface-50">
                  <p-checkbox
                    [(ngModel)]="permission.selected"
                    [binary]="true"
                    [inputId]="'perm-' + permission.id"
                  ></p-checkbox>
                  <label [for]="'perm-' + permission.id" class="cursor-pointer flex-1">
                    <div class="font-medium text-sm">{{ permission.name }}</div>
                    <div class="text-xs text-gray-500" *ngIf="permission.description">{{ permission.description }}</div>
                  </label>
                </div>
              </div>
            </div>
            </p-tabpanel>

            <!-- Users -->
            <p-tabpanel value="2" *ngIf="editingRole">
              <div class="space-y-4">
              <p-table [value]="roleUsers" styleClass="p-datatable-sm" *ngIf="roleUsers.length > 0">
                <ng-template pTemplate="header">
                  <tr>
                    <th>{{ 'ADMIN.ROLES.USER_NAME' | translate }}</th>
                    <th>{{ 'ADMIN.ROLES.USER_EMAIL' | translate }}</th>
                    <th>{{ 'ADMIN.ROLES.USER_STATUS' | translate }}</th>
                  </tr>
                </ng-template>
                <ng-template pTemplate="body" let-user>
                  <tr>
                    <td>{{ user.name }}</td>
                    <td>{{ user.email }}</td>
                    <td>
                      <p-tag
                        [value]="user.isActive ? ('ADMIN.USERS.STATUS.ACTIVE' | translate) : ('ADMIN.USERS.STATUS.INACTIVE' | translate)"
                        [severity]="user.isActive ? 'success' : 'danger'"
                      ></p-tag>
                    </td>
                  </tr>
                </ng-template>
              </p-table>
              <div *ngIf="roleUsers.length === 0" class="text-center py-8 text-gray-500">
                {{ 'ADMIN.ROLES.NO_USERS' | translate }}
              </div>
            </div>
            </p-tabpanel>
          </p-tabpanels>
        </p-tabs>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="hideDialog()"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'COMMON.SAVE' | translate"
            icon="pi pi-check"
            (click)="saveRole()"
            [loading]="saving"
          ></p-button>
        </ng-template>
      </p-dialog>

      <!-- Clone Role Dialog -->
      <p-dialog
        [(visible)]="cloneDialog"
        [header]="'ADMIN.ROLES.CLONE_ROLE' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '500px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div class="space-y-4">
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'ADMIN.ROLES.NEW_ROLE_NAME' | translate }} *</label>
            <input pInputText [(ngModel)]="cloneRoleName" class="w-full" />
          </div>
          <p class="text-sm text-gray-600">
            {{ 'ADMIN.ROLES.CLONE_DESCRIPTION' | translate }}: {{ selectedRole?.name }}
          </p>
        </div>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="cloneDialog = false"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'ADMIN.ROLES.CLONE' | translate"
            icon="pi pi-copy"
            (click)="cloneRole()"
            [disabled]="!cloneRoleName"
            [loading]="cloning"
          ></p-button>
        </ng-template>
      </p-dialog>
    </div>
  `,
})
export class AdvancedRoleManagementComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  roles: any[] | null = null;
  selectedRole: any = null;
  allPermissions: any[] = [];
  roleUsers: any[] = [];
  loading = false;
  saving = false;
  cloning = false;

  roleDialog = false;
  cloneDialog = false;
  editingRole: any = null;
  cloneRoleName = '';

  roleForm = {
    name: '',
    description: '',
  };

  async ngOnInit() {
    await Promise.all([this.loadRoles(), this.loadPermissions()]);
  }

  async loadRoles() {
    this.loading = true;
    try {
      this.roles = await this.trpc.client.roles.findAll.query();
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message,
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async loadPermissions() {
    try {
      const permissions = await this.trpc.client.roles.getAllPermissions.query();
      this.allPermissions = permissions.map((p: any) => ({
        ...p,
        selected: false,
      }));
    } catch (error: any) {
      console.error('Failed to load permissions:', error);
    }
  }

  async loadRoleUsers(roleId: string) {
    try {
      this.roleUsers = await this.trpc.client.roles.getRoleUsers.query({ roleId });
    } catch (error: any) {
      console.error('Failed to load role users:', error);
    }
  }

  selectRole(role: any) {
    this.selectedRole = this.selectedRole?.id === role.id ? null : role;
  }

  openNew() {
    this.editingRole = null;
    this.roleForm = { name: '', description: '' };
    this.allPermissions.forEach((p) => (p.selected = false));
    this.roleUsers = [];
    this.roleDialog = true;
  }

  async viewRole(role: any) {
    this.editingRole = role;
    this.roleForm = {
      name: role.name,
      description: role.description || '',
    };

    // Load role with permissions
    const roleWithPerms = await this.trpc.client.roles.getRoleWithPermissions.query({ roleId: role.id });
    
    if (!roleWithPerms) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('ADMIN.ROLES.ERROR_LOADING'),
      });
      return;
    }
    
    // Mark selected permissions
    const selectedPermIds = new Set(roleWithPerms.rolePermissions.map((rp: any) => rp.permissionId));
    this.allPermissions.forEach((p) => {
      p.selected = selectedPermIds.has(p.id);
    });

    // Load users
    await this.loadRoleUsers(role.id);

    this.roleDialog = true;
  }

  async editRole(role: any) {
    await this.viewRole(role);
  }

  async saveRole() {
    if (!this.roleForm.name) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('ADMIN.ROLES.NAME_REQUIRED'),
      });
      return;
    }

    this.saving = true;
    try {
      const selectedPermissionIds = this.allPermissions.filter((p) => p.selected).map((p) => p.id);

      if (this.editingRole) {
        // Update role
        await this.trpc.client.roles.update.mutate({
          id: this.editingRole.id,
          data: {
            name: this.roleForm.name,
            description: this.roleForm.description,
          },
        });

        // Update permissions
        await this.trpc.client.roles.assignPermissions.mutate({
          roleId: this.editingRole.id,
          permissionIds: selectedPermissionIds,
        });
      } else {
        // Create role
        const newRole = await this.trpc.client.roles.create.mutate({
          name: this.roleForm.name,
          description: this.roleForm.description,
        });

        // Assign permissions
        await this.trpc.client.roles.assignPermissions.mutate({
          roleId: newRole.id,
          permissionIds: selectedPermissionIds,
        });
      }

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('ADMIN.ROLES.SAVED'),
      });

      this.hideDialog();
      await this.loadRoles();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message,
      });
    } finally {
      this.saving = false;
    }
  }

  async deleteRole(role: any) {
    if (!confirm(this.translate.instant('ADMIN.ROLES.CONFIRM_DELETE'))) {
      return;
    }

    try {
      await this.trpc.client.roles.remove.mutate({ id: role.id });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('ADMIN.ROLES.DELETED'),
      });
      await this.loadRoles();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message,
      });
    }
  }

  async cloneRole() {
    if (!this.selectedRole || !this.cloneRoleName) {
      return;
    }

    this.cloning = true;
    try {
      await this.trpc.client.roles.cloneRole.mutate({
        roleId: this.selectedRole.id,
        newName: this.cloneRoleName,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('ADMIN.ROLES.CLONED'),
      });

      this.cloneDialog = false;
      this.cloneRoleName = '';
      await this.loadRoles();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message,
      });
    } finally {
      this.cloning = false;
    }
  }

  openCloneDialog() {
    if (this.selectedRole) {
      this.cloneRoleName = `${this.selectedRole.name} (Copy)`;
      this.cloneDialog = true;
    }
  }

  selectAllPermissions() {
    this.allPermissions.forEach((p) => (p.selected = true));
  }

  deselectAllPermissions() {
    this.allPermissions.forEach((p) => (p.selected = false));
  }

  hideDialog() {
    this.roleDialog = false;
    this.editingRole = null;
    this.roleForm = { name: '', description: '' };
    this.allPermissions.forEach((p) => (p.selected = false));
    this.roleUsers = [];
  }
}

