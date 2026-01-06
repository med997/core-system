import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-permission-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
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
        <h2 class="text-2xl font-bold">{{ 'ADMIN.PERMISSIONS.TITLE' | translate }}</h2>
        <p-button
          [label]="'ADMIN.PERMISSIONS.ADD_PERMISSION' | translate"
          icon="pi pi-plus"
          (click)="openNew()"
        ></p-button>
      </div>

      <!-- Permissions Table -->
      <p-table
        [value]="permissions || []"
        [loading]="loading"
        styleClass="p-datatable-sm"
        [rowHover]="true"
        [paginator]="true"
        [rows]="20"
        [rowsPerPageOptions]="[10, 20, 50]"
        [globalFilterFields]="['name', 'module', 'action', 'code']"
      >
        <ng-template pTemplate="caption">
          <div class="flex justify-between items-center">
            <span class="p-input-icon-left">
              <i class="pi pi-search"></i>
              <input
                type="text"
                pInputText
                placeholder="{{ 'ADMIN.PERMISSIONS.SEARCH' | translate }}"
                (input)="onGlobalFilter($event)"
                class="w-full"
              />
            </span>
          </div>
        </ng-template>
        <ng-template pTemplate="header">
          <tr>
            <th>{{ 'ADMIN.PERMISSIONS.TABLE.MODULE' | translate }}</th>
            <th>{{ 'ADMIN.PERMISSIONS.TABLE.ACTION' | translate }}</th>
            <th>{{ 'ADMIN.PERMISSIONS.TABLE.NAME' | translate }}</th>
            <th>{{ 'ADMIN.PERMISSIONS.TABLE.CODE' | translate }}</th>
            <th>{{ 'ADMIN.PERMISSIONS.TABLE.DESCRIPTION' | translate }}</th>
            <th>{{ 'ADMIN.PERMISSIONS.TABLE.ROLES' | translate }}</th>
            <th style="width: 150px">{{ 'ADMIN.PERMISSIONS.TABLE.ACTIONS' | translate }}</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-permission>
          <tr>
            <td>
              <p-tag [value]="permission.module" severity="info"></p-tag>
            </td>
            <td>
              <p-tag [value]="permission.action" severity="success"></p-tag>
            </td>
            <td class="font-semibold">{{ permission.name }}</td>
            <td>
              <code class="text-xs bg-gray-100 px-2 py-1 rounded" *ngIf="permission.code">{{ permission.code }}</code>
              <span *ngIf="!permission.code" class="text-gray-400">-</span>
            </td>
            <td>{{ permission.description || '-' }}</td>
            <td>
              <span class="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-semibold">
                {{ permission._count?.roles || 0 }}
              </span>
            </td>
            <td>
              <div class="flex gap-2">
                <p-button
                  icon="pi pi-pencil"
                  styleClass="p-button-text p-button-sm"
                  (click)="editPermission(permission)"
                  [title]="'ADMIN.PERMISSIONS.EDIT' | translate"
                ></p-button>
                <p-button
                  icon="pi pi-trash"
                  styleClass="p-button-text p-button-sm p-button-danger"
                  (click)="deletePermission(permission)"
                  [disabled]="(permission._count?.roles || 0) > 0"
                  [title]="'ADMIN.PERMISSIONS.DELETE' | translate"
                ></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>

      <!-- Permission Dialog -->
      <p-dialog
        [(visible)]="permissionDialog"
        [header]="(editingPermission ? 'ADMIN.PERMISSIONS.EDIT_PERMISSION' : 'ADMIN.PERMISSIONS.ADD_PERMISSION') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '600px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
        [draggable]="false"
        [resizable]="false"
      >
        <div class="space-y-4">
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'ADMIN.PERMISSIONS.MODULE' | translate }} *</label>
            <input pInputText [(ngModel)]="permissionForm.module" class="w-full" required />
            <small class="text-gray-500">{{ 'ADMIN.PERMISSIONS.MODULE_HINT' | translate }}</small>
          </div>

          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'ADMIN.PERMISSIONS.ACTION' | translate }} *</label>
            <input pInputText [(ngModel)]="permissionForm.action" class="w-full" required />
            <small class="text-gray-500">{{ 'ADMIN.PERMISSIONS.ACTION_HINT' | translate }}</small>
          </div>

          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'ADMIN.PERMISSIONS.NAME' | translate }} *</label>
            <input pInputText [(ngModel)]="permissionForm.name" class="w-full" required />
          </div>

          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'ADMIN.PERMISSIONS.CODE' | translate }}</label>
            <input pInputText [(ngModel)]="permissionForm.code" class="w-full" />
            <small class="text-gray-500">{{ 'ADMIN.PERMISSIONS.CODE_HINT' | translate }}</small>
          </div>

          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'ADMIN.PERMISSIONS.DESCRIPTION' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="permissionForm.description" rows="3" class="w-full"></textarea>
          </div>
        </div>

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
            (click)="savePermission()"
            [loading]="saving"
          ></p-button>
        </ng-template>
      </p-dialog>
    </div>
  `,
})
export class PermissionManagementComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  permissions: any[] | null = null;
  loading = false;
  saving = false;
  permissionDialog = false;
  editingPermission: any = null;

  permissionForm = {
    module: '',
    action: '',
    name: '',
    code: '',
    description: '',
  };

  async ngOnInit() {
    await this.loadPermissions();
  }

  async loadPermissions() {
    this.loading = true;
    try {
      this.permissions = await this.trpc.client.permissions.findAll.query();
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

  openNew() {
    this.editingPermission = null;
    this.permissionForm = {
      module: '',
      action: '',
      name: '',
      code: '',
      description: '',
    };
    this.permissionDialog = true;
  }

  editPermission(permission: any) {
    this.editingPermission = permission;
    this.permissionForm = {
      module: permission.module,
      action: permission.action,
      name: permission.name,
      code: permission.code || '',
      description: permission.description || '',
    };
    this.permissionDialog = true;
  }

  async savePermission() {
    if (!this.permissionForm.module || !this.permissionForm.action || !this.permissionForm.name) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('ADMIN.PERMISSIONS.REQUIRED_FIELDS'),
      });
      return;
    }

    this.saving = true;
    try {
      if (this.editingPermission) {
        // Update
        await this.trpc.client.permissions.update.mutate({
          id: this.editingPermission.id,
          data: this.permissionForm,
        });
      } else {
        // Create
        await this.trpc.client.permissions.create.mutate(this.permissionForm);
      }

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('ADMIN.PERMISSIONS.SAVED'),
      });

      this.hideDialog();
      await this.loadPermissions();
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

  async deletePermission(permission: any) {
    if ((permission._count?.roles || 0) > 0) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('COMMON.WARNING'),
        detail: this.translate.instant('ADMIN.PERMISSIONS.CANNOT_DELETE_IN_USE'),
      });
      return;
    }

    if (!confirm(this.translate.instant('ADMIN.PERMISSIONS.CONFIRM_DELETE'))) {
      return;
    }

    try {
      await this.trpc.client.permissions.remove.mutate({ id: permission.id });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('COMMON.SUCCESS'),
        detail: this.translate.instant('ADMIN.PERMISSIONS.DELETED'),
      });
      await this.loadPermissions();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message,
      });
    }
  }

  onGlobalFilter(event: any) {
    // This will be handled by PrimeNG table's built-in filtering
    // For now, we'll implement a simple client-side filter
    const value = event.target.value;
    // PrimeNG table handles this automatically with globalFilterFields
  }

  hideDialog() {
    this.permissionDialog = false;
    this.editingPermission = null;
    this.permissionForm = {
      module: '',
      action: '',
      name: '',
      code: '',
      description: '',
    };
  }
}

