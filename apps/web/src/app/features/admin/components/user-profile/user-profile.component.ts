import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    InputTextModule,
    ButtonModule,
    TableModule,
    TabsModule,
    ToastModule,
    DialogModule,
    TranslateModule,
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">{{ 'ADMIN.USER_PROFILE.TITLE' | translate }}</h2>
        <p-button
          [label]="'ADMIN.USER_PROFILE.CHANGE_PASSWORD' | translate"
          icon="pi pi-key"
          (click)="showChangePasswordDialog = true"
          [text]="true"
        ></p-button>
      </div>

      <div *ngIf="loading" class="text-center py-8">
        <i class="pi pi-spin pi-spinner text-4xl text-gray-400"></i>
      </div>

      <div *ngIf="!loading && user" class="space-y-6">
        <p-tabs value="0">
          <p-tablist>
            <p-tab value="0">{{ 'ADMIN.USER_PROFILE.PROFILE' | translate }}</p-tab>
            <p-tab value="1">{{ 'ADMIN.USER_PROFILE.ROLES' | translate }}</p-tab>
            <p-tab value="2">{{ 'ADMIN.USER_PROFILE.SESSIONS' | translate }}</p-tab>
          </p-tablist>
          <p-tabpanels>
            <!-- Profile Information -->
            <p-tabpanel value="0">
              <p-card>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="flex flex-col">
                  <label class="mb-2 text-sm font-medium text-gray-600">{{ 'ADMIN.USER_PROFILE.NAME' | translate }}</label>
                  <input pInputText [(ngModel)]="profileForm.name" class="w-full" />
                </div>

                <div class="flex flex-col">
                  <label class="mb-2 text-sm font-medium text-gray-600">{{ 'ADMIN.USER_PROFILE.EMAIL' | translate }}</label>
                  <input pInputText type="email" [(ngModel)]="profileForm.email" class="w-full" />
                </div>

                <div class="flex flex-col">
                  <label class="mb-2 text-sm font-medium text-gray-600">{{ 'ADMIN.USER_PROFILE.PHONE' | translate }}</label>
                  <input pInputText [(ngModel)]="profileForm.phone" class="w-full" />
                </div>

                <div class="flex flex-col">
                  <label class="mb-2 text-sm font-medium text-gray-600">{{ 'ADMIN.USER_PROFILE.USERNAME' | translate }}</label>
                  <input pInputText [(ngModel)]="user.username" class="w-full" disabled />
                </div>

                <div class="flex flex-col">
                  <label class="mb-2 text-sm font-medium text-gray-600">{{ 'ADMIN.USER_PROFILE.STATUS' | translate }}</label>
                  <div>
                    <span
                      [class]="
                        'px-3 py-1 rounded-full text-sm font-semibold ' +
                        (user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800')
                      "
                    >
                      {{ user.isActive ? ('ADMIN.USER_PROFILE.ACTIVE' | translate) : ('ADMIN.USER_PROFILE.INACTIVE' | translate) }}
                    </span>
                  </div>
                </div>

                <div class="flex flex-col">
                  <label class="mb-2 text-sm font-medium text-gray-600">{{ 'ADMIN.USER_PROFILE.CREATED_AT' | translate }}</label>
                  <div>{{ user.createdAt | date: 'full' }}</div>
                </div>

                <div class="flex flex-col md:col-span-2">
                  <label class="mb-2 text-sm font-medium text-gray-600">{{ 'ADMIN.USER_PROFILE.BUSINESS' | translate }}</label>
                  <div>{{ user.business?.name || '-' }}</div>
                </div>
              </div>

              <div class="mt-6 flex justify-end">
                <p-button
                  [label]="'COMMON.SAVE' | translate"
                  icon="pi pi-save"
                  (click)="saveProfile()"
                  [loading]="saving"
                ></p-button>
              </div>
            </p-card>
            </p-tabpanel>

            <!-- Roles -->
            <p-tabpanel value="1">
              <p-card>
              <div class="space-y-4">
                <div *ngFor="let userRole of user.userRoles" class="p-4 border border-surface-200 rounded-lg">
                  <div class="flex justify-between items-center">
                    <div>
                      <div class="font-semibold">{{ userRole.role.name }}</div>
                      <div class="text-sm text-gray-600">{{ userRole.role.description || '-' }}</div>
                    </div>
                    <span
                      *ngIf="userRole.role.isSystem"
                      class="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-semibold"
                    >
                      {{ 'ADMIN.USER_PROFILE.SYSTEM_ROLE' | translate }}
                    </span>
                  </div>
                </div>
                <div *ngIf="user.userRoles.length === 0" class="text-center py-8 text-gray-500">
                  {{ 'ADMIN.USER_PROFILE.NO_ROLES' | translate }}
                </div>
              </div>
            </p-card>
            </p-tabpanel>

            <!-- Sessions -->
            <p-tabpanel value="2">
              <p-card>
              <div class="mb-4 flex justify-end">
                <p-button
                  [label]="'ADMIN.USER_PROFILE.REVOKE_ALL' | translate"
                  icon="pi pi-sign-out"
                  (click)="revokeAllSessions()"
                  styleClass="p-button-danger"
                  [text]="true"
                ></p-button>
              </div>

              <p-table [value]="sessions" styleClass="p-datatable-sm">
                <ng-template pTemplate="header">
                  <tr>
                    <th>{{ 'ADMIN.USER_PROFILE.SESSION_ID' | translate }}</th>
                    <th>{{ 'ADMIN.USER_PROFILE.CREATED_AT' | translate }}</th>
                    <th>{{ 'ADMIN.USER_PROFILE.LAST_ACTIVITY' | translate }}</th>
                    <th>{{ 'ADMIN.USER_PROFILE.ACTIONS' | translate }}</th>
                  </tr>
                </ng-template>
                <ng-template pTemplate="body" let-session>
                  <tr>
                    <td class="font-mono text-xs">{{ session.id.substring(0, 8) }}...</td>
                    <td>{{ session.createdAt | date: 'short' }}</td>
                    <td>{{ session.lastActivityAt | date: 'short' }}</td>
                    <td>
                      <p-button
                        icon="pi pi-times"
                        styleClass="p-button-text p-button-danger p-button-sm"
                        (click)="revokeSession(session.id)"
                        [title]="'ADMIN.USER_PROFILE.REVOKE' | translate"
                      ></p-button>
                    </td>
                  </tr>
                </ng-template>
                <ng-template pTemplate="emptymessage">
                  <tr>
                    <td colspan="4" class="text-center py-8 text-gray-500">
                      {{ 'ADMIN.USER_PROFILE.NO_SESSIONS' | translate }}
                    </td>
                  </tr>
                </ng-template>
              </p-table>
            </p-card>
            </p-tabpanel>
          </p-tabpanels>
        </p-tabs>
      </div>

      <!-- Change Password Dialog -->
      <p-dialog
        [(visible)]="showChangePasswordDialog"
        [header]="'ADMIN.USER_PROFILE.CHANGE_PASSWORD' | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '600px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
      >
        <div class="space-y-4">
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'ADMIN.USER_PROFILE.CURRENT_PASSWORD' | translate }}</label>
            <input pInputText type="password" [(ngModel)]="passwordForm.currentPassword" class="w-full" />
          </div>

          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'ADMIN.USER_PROFILE.NEW_PASSWORD' | translate }}</label>
            <input pInputText type="password" [(ngModel)]="passwordForm.newPassword" class="w-full" />
          </div>

          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'ADMIN.USER_PROFILE.CONFIRM_PASSWORD' | translate }}</label>
            <input pInputText type="password" [(ngModel)]="passwordForm.confirmPassword" class="w-full" />
          </div>

          <div *ngIf="passwordForm.newPassword && passwordForm.confirmPassword && passwordForm.newPassword !== passwordForm.confirmPassword" class="text-red-600 text-sm">
            {{ 'ADMIN.USER_PROFILE.PASSWORDS_NOT_MATCH' | translate }}
          </div>
        </div>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="showChangePasswordDialog = false"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'COMMON.SAVE' | translate"
            icon="pi pi-check"
            (click)="changePassword()"
            [disabled]="passwordForm.newPassword !== passwordForm.confirmPassword || !passwordForm.newPassword"
            [loading]="changingPassword"
          ></p-button>
        </ng-template>
      </p-dialog>
    </div>
  `,
})
export class UserProfileComponent implements OnInit {
  private trpc = inject(TrpcService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);

  userId: string = '';
  user: any = null;
  sessions: any[] = [];
  loading = false;
  saving = false;
  changingPassword = false;

  profileForm = {
    name: '',
    email: '',
    phone: '',
  };

  passwordForm = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  };

  showChangePasswordDialog = false;

  async ngOnInit() {
    this.userId = this.route.snapshot.params['id'] || this.route.snapshot.queryParams['id'];
    if (this.userId) {
      await this.loadProfile();
      await this.loadSessions();
    } else {
      // TODO: Get current user ID from auth service
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: 'User ID is required',
      });
    }
  }

  async loadProfile() {
    this.loading = true;
    try {
      this.user = await this.trpc.client.users.getProfile.query({ userId: this.userId });
      this.profileForm = {
        name: this.user.name || '',
        email: this.user.email || '',
        phone: this.user.phone || '',
      };
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.loading = false;
    }
  }

  async loadSessions() {
    try {
      this.sessions = await this.trpc.client.users.getMySessions.query({ userId: this.userId });
    } catch (error: any) {
      console.error('Failed to load sessions:', error);
    }
  }

  async saveProfile() {
    this.saving = true;
    try {
      await this.trpc.client.users.updateProfile.mutate({
        userId: this.userId,
        data: this.profileForm,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('ADMIN.USER_PROFILE.PROFILE_UPDATED'),
      });

      await this.loadProfile();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.saving = false;
    }
  }

  async changePassword() {
    if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('ADMIN.USER_PROFILE.PASSWORDS_NOT_MATCH'),
      });
      return;
    }

    this.changingPassword = true;
    try {
      await this.trpc.client.users.changePassword.mutate({
        userId: this.userId,
        currentPassword: this.passwordForm.currentPassword,
        newPassword: this.passwordForm.newPassword,
      });

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('ADMIN.USER_PROFILE.PASSWORD_CHANGED'),
      });

      this.showChangePasswordDialog = false;
      this.passwordForm = {
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      };
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.changingPassword = false;
    }
  }

  async revokeSession(sessionId: string) {
    try {
      await this.trpc.client.users.revokeSession.mutate({ sessionId });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('ADMIN.USER_PROFILE.SESSION_REVOKED'),
      });
      await this.loadSessions();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    }
  }

  async revokeAllSessions() {
    if (!confirm(this.translate.instant('ADMIN.USER_PROFILE.CONFIRM_REVOKE_ALL'))) {
      return;
    }

    try {
      await this.trpc.client.users.revokeAllSessions.mutate({
        userId: this.userId,
      });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('ADMIN.USER_PROFILE.ALL_SESSIONS_REVOKED'),
      });
      await this.loadSessions();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    }
  }
}

