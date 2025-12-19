import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-role-management',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, DialogModule, FormsModule, InputTextModule, CheckboxModule, ToastModule, TranslateModule],
  template: `
    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold text-gray-800">{{ 'ADMIN.ROLES.TITLE' | translate }}</h1>
        <p-button [label]="'ADMIN.ROLES.ADD_ROLE' | translate" icon="pi pi-plus" (onClick)="openNew()"></p-button>
      </div>

      <p-table [value]="roles" [tableStyle]="{ 'min-width': '50rem' }">
        <ng-template pTemplate="header">
          <tr>
            <th>{{ 'ADMIN.ROLES.TABLE.CODE' | translate }}</th>
            <th>{{ 'ADMIN.ROLES.TABLE.NAME' | translate }}</th>
            <th>{{ 'ADMIN.ROLES.TABLE.DESC' | translate }}</th>
            <th>{{ 'ADMIN.ROLES.TABLE.STATUS' | translate }}</th>
            <th>{{ 'ADMIN.ROLES.TABLE.ACTIONS' | translate }}</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-role>
          <tr>
            <td>{{ role.code }}</td>
            <td>{{ role.name }}</td>
            <td>{{ role.description }}</td>
            <td>
              <span [class]="'px-2 py-1 rounded text-sm ' + (role.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800')">
                {{ role.isActive ? ('ADMIN.USERS.STATUS.ACTIVE' | translate) : ('ADMIN.USERS.STATUS.INACTIVE' | translate) }}
              </span>
            </td>
            <td>
              <p-button icon="pi pi-pencil" [rounded]="true" [text]="true" severity="info" (onClick)="editRole(role)"></p-button>
              <p-button icon="pi pi-trash" [rounded]="true" [text]="true" severity="danger" (onClick)="deleteRole(role)"></p-button>
            </td>
          </tr>
        </ng-template>
      </p-table>

      <p-dialog [(visible)]="roleDialog" [style]="{ width: '450px' }" [header]="'ADMIN.ROLES.DIALOG.TITLE' | translate" [modal]="true" styleClass="p-fluid">
        <ng-template pTemplate="content">
            <div class="field mb-4">
                <label for="code" class="block text-sm font-medium text-gray-700">{{ 'ADMIN.ROLES.DIALOG.CODE' | translate }}</label>
                <input type="text" pInputText id="code" [(ngModel)]="role.code" required autofocus />
            </div>
            <div class="field mb-4">
                <label for="name" class="block text-sm font-medium text-gray-700">{{ 'ADMIN.ROLES.DIALOG.NAME' | translate }}</label>
                <input type="text" pInputText id="name" [(ngModel)]="role.name" required />
            </div>
            <div class="field mb-4">
                <label for="description" class="block text-sm font-medium text-gray-700">{{ 'ADMIN.ROLES.DIALOG.DESC' | translate }}</label>
                <textarea id="description" pInputTextarea [(ngModel)]="role.description" required rows="3" class="w-full border rounded p-2"></textarea>
            </div>
        </ng-template>

        <ng-template pTemplate="footer">
            <p-button [label]="'ADMIN.ROLES.DIALOG.CANCEL' | translate" icon="pi pi-times" [text]="true" (onClick)="hideDialog()"></p-button>
            <p-button [label]="'ADMIN.ROLES.DIALOG.SAVE' | translate" icon="pi pi-check" [text]="true" (onClick)="saveRole()"></p-button>
        </ng-template>
      </p-dialog>
    </div>
    <p-toast></p-toast>
  `,
  providers: [MessageService]
})
export class RoleManagementComponent implements OnInit {
  private http = inject(HttpClient);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);

  roles: any[] = [];
  roleDialog: boolean = false;
  role: any = {};
  submitted: boolean = false;

  ngOnInit() {
      this.loadRoles();
  }

  loadRoles() {
      this.http.get<any[]>('/api/roles').subscribe(data => this.roles = data);
  }

  openNew() {
      this.role = {};
      this.submitted = false;
      this.roleDialog = true;
  }

  editRole(role: any) {
      this.role = { ...role };
      this.roleDialog = true;
  }

  deleteRole(role: any) {
       this.http.delete('/api/roles/' + role.id).subscribe({
           next: () => {
               this.messageService.add({ severity: 'success', summary: this.translate.instant('ADMIN.ROLES.MESSAGES.SUCCESS'), detail: this.translate.instant('ADMIN.ROLES.MESSAGES.DELETED') });
               this.loadRoles();
           },
           error: () => {
               this.messageService.add({ severity: 'error', summary: this.translate.instant('ADMIN.ROLES.MESSAGES.ERROR'), detail: this.translate.instant('ADMIN.ROLES.MESSAGES.DELETE_FAILED') });
           }
       })
  }

  hideDialog() {
      this.roleDialog = false;
      this.submitted = false;
  }

  saveRole() {
      this.submitted = true;

      // Basic validation
      if (!this.role.name || !this.role.code) return;

      if (this.role.id) {
          // Update
          this.http.patch('/api/roles/' + this.role.id, this.role).subscribe({
              next: () => {
                  this.messageService.add({ severity: 'success', summary: this.translate.instant('ADMIN.ROLES.MESSAGES.SUCCESS'), detail: this.translate.instant('ADMIN.ROLES.MESSAGES.UPDATED') });
                  this.loadRoles();
                  this.roleDialog = false;
                  this.role = {};
              }
          })
      } else {
          // Create
          this.http.post('/api/roles', this.role).subscribe({
              next: () => {
                   this.messageService.add({ severity: 'success', summary: this.translate.instant('ADMIN.ROLES.MESSAGES.SUCCESS'), detail: this.translate.instant('ADMIN.ROLES.MESSAGES.CREATED') });
                   this.loadRoles();
                   this.roleDialog = false;
                   this.role = {};
              }
          });
      }
  }

  findIndexById(id: string): number {
      let index = -1;
      for (let i = 0; i < this.roles.length; i++) {
          if (this.roles[i].id === id) {
              index = i;
              break;
          }
      }
      return index;
  }
}
