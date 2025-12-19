import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { KpiCardComponent } from '../../../../shared/ui/kpi-card/kpi-card.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, DialogModule, FormsModule, InputTextModule, ToastModule, KpiCardComponent, TranslateModule],
  template: `
    <div class="space-y-8 animate-fade-in">
      <!-- Mini-Dashboard / KPI Widgets -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <app-kpi-card 
          [title]="'ADMIN.USERS.KPI.TOTAL' | translate" 
          [value]="users.length" 
          icon="pi pi-users" 
          [trend]="12" 
          [description]="'ADMIN.USERS.KPI.TOTAL_DESC' | translate"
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

        <p-table [value]="users" [tableStyle]="{ 'min-width': '50rem' }" styleClass="p-datatable-sm">
          <ng-template pTemplate="header">
            <tr class="text-surface-500 text-xs uppercase tracking-wider border-b border-surface-200">
              <th class="p-4 font-semibold">{{ 'ADMIN.USERS.TABLE.USER' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'ADMIN.USERS.TABLE.ROLE' | translate }}</th>
              <th class="p-4 font-semibold">{{ 'ADMIN.USERS.TABLE.ORG' | translate }}</th>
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
              <td class="p-4 text-sm text-surface-600">{{ user.organization?.name || 'N/A' }}</td>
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

      <p-dialog [(visible)]="userDialog" [style]="{ width: '450px' }" [header]="'ADMIN.USERS.DIALOG.TITLE' | translate" [modal]="true" styleClass="p-fluid glass-card">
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
  private http = inject(HttpClient);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);

  users: any[] = [];
  roles: any[] = [];
  userDialog: boolean = false;
  user: any = {};
  submitted: boolean = false;

  ngOnInit() {
      this.loadUsers();
      this.loadRoles();
  }

  loadUsers() {
      this.http.get<any[]>('/api/users').subscribe(data => this.users = data);
  }

  loadRoles() {
      this.http.get<any[]>('/api/roles').subscribe(data => this.roles = data);
  }

  openNew() {
      this.user = {};
      this.submitted = false;
      this.userDialog = true;
  }

  editUser(user: any) {
      this.user = { ...user };
      this.userDialog = true;
  }

  hideDialog() {
      this.userDialog = false;
      this.submitted = false;
  }

  saveUser() {
      this.submitted = true;

      // Basic validation
      if (!this.user.username || !this.user.email) return;

      if (this.user.id) {
          // Update
          this.http.patch('/api/users/' + this.user.id, this.user).subscribe({
              next: () => {
                  this.messageService.add({ severity: 'success', summary: this.translate.instant('ADMIN.USERS.MESSAGES.SUCCESS'), detail: this.translate.instant('ADMIN.USERS.MESSAGES.UPDATED') });
                  this.loadUsers();
                  this.userDialog = false;
                  this.user = {};
              },
              error: () => {
                   this.messageService.add({ severity: 'error', summary: this.translate.instant('ADMIN.USERS.MESSAGES.ERROR'), detail: this.translate.instant('ADMIN.USERS.MESSAGES.UPDATE_FAILED') });
              }
          });
      } else {
          // Create
          this.http.post('/api/users/register', { ...this.user, password: 'password123' }).subscribe({
              next: () => {
                   this.messageService.add({ severity: 'success', summary: this.translate.instant('ADMIN.USERS.MESSAGES.SUCCESS'), detail: this.translate.instant('ADMIN.USERS.MESSAGES.CREATED') });
                   this.loadUsers();
                   this.userDialog = false;
                   this.user = {};
              },
              error: () => {
                  this.messageService.add({ severity: 'error', summary: this.translate.instant('ADMIN.USERS.MESSAGES.ERROR'), detail: this.translate.instant('ADMIN.USERS.MESSAGES.CREATE_FAILED') });
              }
          });
      }
  }

  findIndexById(id: string): number {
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

