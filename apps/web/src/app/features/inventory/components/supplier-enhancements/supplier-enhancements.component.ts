import { Component, OnInit, ChangeDetectorRef, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TabsModule } from 'primeng/tabs';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import { RatingModule } from 'primeng/rating';

@Component({
  selector: 'app-supplier-enhancements',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DialogModule,
    TabsModule,
    TagModule,
    ToastModule,
    TranslateModule,
    FormsModule,
    InputTextModule,
    TextareaModule,
    InputNumberModule,
    DatePickerModule,
    RatingModule,
  ],
  providers: [MessageService],
  template: `
    <div class="space-y-6" *ngIf="supplierId">
      <p-tabs value="0">
        <p-tablist>
          <p-tab value="0">{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.CONTACTS' | translate }}</p-tab>
          <p-tab value="1">{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.BANK_ACCOUNTS' | translate }}</p-tab>
          <p-tab value="2">{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.RATINGS' | translate }}</p-tab>
          <p-tab value="3">{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.INCIDENTS' | translate }}</p-tab>
        </p-tablist>
        <p-tabpanels>
          <!-- Contacts Tab -->
          <p-tabpanel value="0">
            <div class="space-y-4">
            <div class="flex justify-end">
              <p-button 
                [label]="'INVENTORY.SUPPLIER_ENHANCEMENTS.ADD_CONTACT' | translate" 
                icon="pi pi-plus" 
                (onClick)="openContactDialog()" 
                styleClass="p-button-sm">
              </p-button>
            </div>
            <p-table [value]="contacts" [loading]="loadingContacts">
              <ng-template pTemplate="header">
                <tr>
                  <th>{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.NAME' | translate }}</th>
                  <th>{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.POSITION' | translate }}</th>
                  <th>{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.PHONE' | translate }}</th>
                  <th>{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.EMAIL' | translate }}</th>
                  <th class="text-end">{{ 'COMMON.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-contact>
                <tr>
                  <td>{{ contact.name }}</td>
                  <td>{{ contact.position || '-' }}</td>
                  <td>{{ contact.phone || contact.mobile || '-' }}</td>
                  <td>{{ contact.email || '-' }}</td>
                  <td class="text-end">
                    <button (click)="editContact(contact)" class="p-2 text-primary-600 hover:text-primary-700">
                      <i class="pi pi-pencil"></i>
                    </button>
                    <button (click)="deleteContact(contact)" class="p-2 text-red-600 hover:text-red-700 ms-2">
                      <i class="pi pi-trash"></i>
                    </button>
                  </td>
                </tr>
              </ng-template>
            </p-table>
          </div>
          </p-tabpanel>

          <!-- Bank Accounts Tab -->
          <p-tabpanel value="1">
            <div class="space-y-4">
            <div class="flex justify-end">
              <p-button 
                [label]="'INVENTORY.SUPPLIER_ENHANCEMENTS.ADD_BANK_ACCOUNT' | translate" 
                icon="pi pi-plus" 
                (onClick)="openBankAccountDialog()" 
                styleClass="p-button-sm">
              </p-button>
            </div>
            <p-table [value]="bankAccounts" [loading]="loadingBankAccounts">
              <ng-template pTemplate="header">
                <tr>
                  <th>{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.BANK_NAME' | translate }}</th>
                  <th>{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.ACCOUNT_NUMBER' | translate }}</th>
                  <th>{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.ACCOUNT_NAME' | translate }}</th>
                  <th>{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.CURRENCY' | translate }}</th>
                  <th class="text-end">{{ 'COMMON.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-account>
                <tr>
                  <td>{{ account.bankName }}</td>
                  <td class="font-mono">{{ account.accountNumber }}</td>
                  <td>{{ account.accountName }}</td>
                  <td>{{ account.currency }}</td>
                  <td class="text-end">
                    <button (click)="editBankAccount(account)" class="p-2 text-primary-600 hover:text-primary-700">
                      <i class="pi pi-pencil"></i>
                    </button>
                    <button (click)="deleteBankAccount(account)" class="p-2 text-red-600 hover:text-red-700 ms-2">
                      <i class="pi pi-trash"></i>
                    </button>
                  </td>
                </tr>
              </ng-template>
            </p-table>
          </div>
          </p-tabpanel>

          <!-- Ratings Tab -->
          <p-tabpanel value="2">
            <div class="space-y-4">
            <div class="flex justify-end">
              <p-button 
                [label]="'INVENTORY.SUPPLIER_ENHANCEMENTS.ADD_RATING' | translate" 
                icon="pi pi-plus" 
                (onClick)="openRatingDialog()" 
                styleClass="p-button-sm">
              </p-button>
            </div>
            <p-table [value]="ratings" [loading]="loadingRatings">
              <ng-template pTemplate="header">
                <tr>
                  <th>{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.PERIOD' | translate }}</th>
                  <th>{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.OVERALL_SCORE' | translate }}</th>
                  <th>{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.QUALITY' | translate }}</th>
                  <th>{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.DELIVERY' | translate }}</th>
                  <th>{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.PRICE' | translate }}</th>
                  <th class="text-end">{{ 'COMMON.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-rating>
                <tr>
                  <td>{{ rating.periodStart | date:'short' }} - {{ rating.periodEnd | date:'short' }}</td>
                  <td>
                    <p-rating [(ngModel)]="rating.overallScore" [readonly]="true"></p-rating>
                  </td>
                  <td>{{ rating.qualityScore }}</td>
                  <td>{{ rating.deliveryScore }}</td>
                  <td>{{ rating.priceScore }}</td>
                  <td class="text-end">
                    <button (click)="viewRating(rating)" class="p-2 text-primary-600 hover:text-primary-700">
                      <i class="pi pi-eye"></i>
                    </button>
                  </td>
                </tr>
              </ng-template>
            </p-table>
          </div>
          </p-tabpanel>

          <!-- Incidents Tab -->
          <p-tabpanel value="3">
            <div class="space-y-4">
            <div class="flex justify-end">
              <p-button 
                [label]="'INVENTORY.SUPPLIER_ENHANCEMENTS.ADD_INCIDENT' | translate" 
                icon="pi pi-plus" 
                (onClick)="openIncidentDialog()" 
                styleClass="p-button-sm">
              </p-button>
            </div>
            <p-table [value]="incidents" [loading]="loadingIncidents">
              <ng-template pTemplate="header">
                <tr>
                  <th>{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.INCIDENT_TYPE' | translate }}</th>
                  <th>{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.SEVERITY' | translate }}</th>
                  <th>{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.STATUS' | translate }}</th>
                  <th>{{ 'INVENTORY.SUPPLIER_ENHANCEMENTS.DATE' | translate }}</th>
                  <th class="text-end">{{ 'COMMON.ACTIONS' | translate }}</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-incident>
                <tr>
                  <td>{{ incident.incidentType }}</td>
                  <td>
                    <p-tag [value]="incident.severity" [severity]="getSeveritySeverity(incident.severity)"></p-tag>
                  </td>
                  <td>
                    <p-tag [value]="incident.status" [severity]="getStatusSeverity(incident.status)"></p-tag>
                  </td>
                  <td>{{ incident.reportedAt | date:'short' }}</td>
                  <td class="text-end">
                    <button 
                      *ngIf="incident.status === 'open'" 
                      (click)="resolveIncident(incident)" 
                      class="p-2 text-success-600 hover:text-success-700">
                      <i class="pi pi-check"></i>
                    </button>
                  </td>
                </tr>
              </ng-template>
            </p-table>
          </div>
          </p-tabpanel>
        </p-tabpanels>
      </p-tabs>

      <!-- Contact Dialog -->
      <p-dialog [header]="(currentContact.id ? 'INVENTORY.SUPPLIER_ENHANCEMENTS.EDIT_CONTACT' : 'INVENTORY.SUPPLIER_ENHANCEMENTS.ADD_CONTACT') | translate" [modal]="true" [style]="{ width: '90vw', maxWidth: '600px', maxHeight: '90vh' }" [contentStyle]="{ overflow: 'auto' }">
        <div class="space-y-4">
          <input type="text" pInputText [(ngModel)]="currentContact.name" [placeholder]="'INVENTORY.SUPPLIER_ENHANCEMENTS.NAME' | translate" class="w-full" />
          <input type="text" pInputText [(ngModel)]="currentContact.position" [placeholder]="'INVENTORY.SUPPLIER_ENHANCEMENTS.POSITION' | translate" class="w-full" />
          <input type="text" pInputText [(ngModel)]="currentContact.phone" [placeholder]="'INVENTORY.SUPPLIER_ENHANCEMENTS.PHONE' | translate" class="w-full" />
          <input type="email" pInputText [(ngModel)]="currentContact.email" [placeholder]="'INVENTORY.SUPPLIER_ENHANCEMENTS.EMAIL' | translate" class="w-full" />
        </div>
        <ng-template pTemplate="footer">
          <p-button [label]="'COMMON.CANCEL' | translate" (onClick)="contactDialogVisible = false" [text]="true"></p-button>
          <p-button [label]="'COMMON.SAVE' | translate" (onClick)="saveContact()" styleClass="p-button-primary"></p-button>
        </ng-template>
      </p-dialog>

      <!-- Similar dialogs for Bank Account, Rating, Incident -->
      <!-- (Implementation similar to Contact Dialog) -->
    </div>
  `
})
export class SupplierEnhancementsComponent implements OnInit {
  @Input() supplierId!: string;
  
  contacts: any[] = [];
  bankAccounts: any[] = [];
  ratings: any[] = [];
  incidents: any[] = [];
  
  loadingContacts = false;
  loadingBankAccounts = false;
  loadingRatings = false;
  loadingIncidents = false;
  
  contactDialogVisible = false;
  currentContact: any = {};

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    if (this.supplierId) {
      await Promise.all([
        this.loadContacts(),
        this.loadBankAccounts(),
        this.loadRatings(),
        this.loadIncidents(),
      ]);
    }
  }

  async loadContacts() {
    try {
      this.loadingContacts = true;
      this.contacts = await this.trpc.client.inventory.supplierContacts.findAll.query({ supplierId: this.supplierId });
    } catch (error) {
      console.error('Error loading contacts:', error);
    } finally {
      this.loadingContacts = false;
    }
  }

  async loadBankAccounts() {
    try {
      this.loadingBankAccounts = true;
      this.bankAccounts = await this.trpc.client.inventory.supplierBankAccounts.findAll.query({ supplierId: this.supplierId });
    } catch (error) {
      console.error('Error loading bank accounts:', error);
    } finally {
      this.loadingBankAccounts = false;
    }
  }

  async loadRatings() {
    try {
      this.loadingRatings = true;
      this.ratings = await this.trpc.client.inventory.supplierRatings.findAll.query({ supplierId: this.supplierId });
    } catch (error) {
      console.error('Error loading ratings:', error);
    } finally {
      this.loadingRatings = false;
    }
  }

  async loadIncidents() {
    try {
      this.loadingIncidents = true;
      this.incidents = await this.trpc.client.inventory.supplierIncidents.findAll.query({ supplierId: this.supplierId });
    } catch (error) {
      console.error('Error loading incidents:', error);
    } finally {
      this.loadingIncidents = false;
    }
  }

  openContactDialog() {
    this.currentContact = { supplierId: this.supplierId };
    this.contactDialogVisible = true;
  }

  async saveContact() {
    try {
      if (this.currentContact.id) {
        await this.trpc.client.inventory.supplierContacts.update.mutate({
          id: this.currentContact.id,
          data: this.currentContact,
        });
      } else {
        await this.trpc.client.inventory.supplierContacts.create.mutate(this.currentContact);
      }
      this.contactDialogVisible = false;
      await this.loadContacts();
    } catch (error) {
      console.error('Error saving contact:', error);
    }
  }

  editContact(contact: any) {
    this.currentContact = { ...contact };
    this.contactDialogVisible = true;
  }

  async deleteContact(contact: any) {
    try {
      await this.trpc.client.inventory.supplierContacts.remove.mutate({ id: contact.id });
      await this.loadContacts();
    } catch (error) {
      console.error('Error deleting contact:', error);
    }
  }

  openBankAccountDialog() {
    // Similar implementation
  }

  editBankAccount(account: any) {
    // TODO: Implement edit bank account
  }

  async deleteBankAccount(account: any) {
    try {
      await this.trpc.client.inventory.supplierBankAccounts.remove.mutate({ id: account.id });
      await this.loadBankAccounts();
    } catch (error) {
      console.error('Error deleting bank account:', error);
    }
  }

  openRatingDialog() {
    // Similar implementation
  }

  viewRating(rating: any) {
    // TODO: Implement view rating
  }

  openIncidentDialog() {
    // Similar implementation
  }

  async resolveIncident(incident: any) {
    // Similar implementation
  }

  getSeveritySeverity(severity: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    const map: any = { low: 'info', medium: 'warn', high: 'danger', critical: 'danger' };
    return map[severity] || 'info';
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    const map: any = { open: 'warn', investigating: 'info', resolved: 'success', closed: 'info' };
    return map[status] || 'info';
  }
}

