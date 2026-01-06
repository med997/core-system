import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { FinancialEntity, FinancialService } from '../../../core/financial/financial';
import { SelectModule } from 'primeng/select';

@Component({
  selector: 'app-financial-entities',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    SelectModule,
    ToastModule,
    ConfirmDialogModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './financial-entities.html',
  styleUrls: ['./financial-entities.css']
})
export class FinancialEntitiesComponent implements OnInit {
  entities: FinancialEntity[] = [];
  entityDialog = false;
  entity: Partial<FinancialEntity> = {};
  submitted = false;
  loading = false;

  types = [
    { label: 'Bank Account', value: 'bank' },
    { label: 'Cash Register', value: 'cash' },
    { label: 'Digital Wallet', value: 'wallet' }
  ];

  private financialService = inject(FinancialService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  ngOnInit() {
    this.loadEntities();
  }

  loadEntities() {
    this.loading = true;
    // TODO: Get businessId from organization service or user context
    const businessId = '00000000-0000-0000-0000-000000000000'; // Replace with actual businessId
    this.financialService.getEntities(businessId).subscribe({
      next: (data) => {
        this.entities = data;
        this.loading = false;
      },
      error: () => {
        this.messageService.add({severity:'error', summary:'Error', detail:'Failed to load entities'});
        this.loading = false;
      }
    });
  }

  openNew() {
    this.entity = { type: 'bank', currency: 'SAR', isActive: true };
    this.submitted = false;
    this.entityDialog = true;
  }

  editEntity(entity: FinancialEntity) {
    this.entity = { ...entity };
    this.entityDialog = true;
  }

  deleteEntity(entity: FinancialEntity) {
    this.confirmationService.confirm({
        message: 'Are you sure you want to delete ' + entity.name + '?',
        header: 'Confirm',
        icon: 'pi pi-exclamation-triangle',
        accept: () => {
            this.financialService.deleteEntity(entity.id!).subscribe(() => {
                this.messageService.add({severity:'success', summary:'Successful', detail:'Entity Deleted'});
                this.loadEntities();
            });
        }
    });
  }

  saveEntity() {
    this.submitted = true;

    if (this.entity.name?.trim()) {
        this.loading = true;

        if (this.entity.id) {
            this.financialService.updateEntity(this.entity.id, this.entity).subscribe({
                next: () => {
                    this.messageService.add({severity:'success', summary:'Successful', detail:'Entity Updated'});
                    this.loadEntities();
                    this.entityDialog = false;
                    this.entity = {};
                },
                error: () => this.loading = false
            });
        } else {
            // Need businessId - typically handled by backend from User context or passed explicitly
            // For now, assuming backend infers it or we pass a dummy if missing from form
            if (!this.entity.businessId) {
              this.entity.businessId = '00000000-0000-0000-0000-000000000000'; // Replace with actual logic if needed
            }

            this.financialService.createEntity(this.entity).subscribe({
                next: () => {
                    this.messageService.add({severity:'success', summary:'Successful', detail:'Entity Created'});
                    this.loadEntities();
                    this.entityDialog = false;
                    this.entity = {};
                },
                error: () => this.loading = false
            });
        }
    }
  }

  hideDialog() {
    this.entityDialog = false;
    this.submitted = false;
  }
}
