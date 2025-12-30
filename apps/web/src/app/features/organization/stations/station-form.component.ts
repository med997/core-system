import { Component, EventEmitter, Input, Output, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { CheckboxModule } from 'primeng/checkbox';
import { TranslateModule } from '@ngx-translate/core';
import { TrpcService } from '../../../core/trpc/trpc.service';

@Component({
  selector: 'app-station-form',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogModule, ButtonModule, InputTextModule, Select, CheckboxModule, TranslateModule],
  template: `
    <p-dialog [(visible)]="visible" 
        [header]="station.id ? ('ORGANIZATION.STATIONS.FORM.EDIT_TITLE' | translate) : ('ORGANIZATION.STATIONS.FORM.NEW_TITLE' | translate)" 
        [modal]="true" 
        [style]="{width: '450px'}" 
        styleClass="p-fluid glass-card" 
        (onHide)="cancel()">
        <ng-template pTemplate="content">
            <div class="flex flex-col gap-5 pt-4">
                <div class="field flex flex-col gap-2">
                    <label class="text-sm font-semibold text-slate-700">{{ 'ORGANIZATION.STATIONS.FORM.NAME' | translate }}</label>
                    <input pInputText [(ngModel)]="station.name" [placeholder]="'ORGANIZATION.STATIONS.FORM.NAME_PLACEHOLDER' | translate" />
                    <small class="text-red-500" *ngIf="!station.name && station.name !== undefined">{{ 'ORGANIZATION.STATIONS.FORM.REQUIRED_NAME' | translate }}</small>
                </div>
                
                <div class="field flex flex-col gap-2">
                    <label class="text-sm font-semibold text-slate-700">{{ 'ORGANIZATION.STATIONS.FORM.TYPE_LABEL' | translate }}</label>
                    <p-select [options]="types" [(ngModel)]="station.type" [placeholder]="'ORGANIZATION.STATIONS.FORM.TYPE_PLACEHOLDER' | translate" appendTo="body" optionLabel="label" optionValue="value" class="w-full">
                        <ng-template let-item pTemplate="selectedItem">
                            {{ item.label | translate }}
                        </ng-template>
                        <ng-template let-item pTemplate="item">
                            {{ item.label | translate }}
                        </ng-template>
                    </p-select>
                </div>
                
                <div class="field flex flex-col gap-2">
                    <label class="text-sm font-semibold text-slate-700">{{ 'ORGANIZATION.STATIONS.FORM.BRANCH_LABEL' | translate }}</label>
                    <p-select 
                        [options]="branches" 
                        [(ngModel)]="station.branchId" 
                        [placeholder]="'ORGANIZATION.STATIONS.FORM.BRANCH_PLACEHOLDER' | translate" 
                        appendTo="body" 
                        optionLabel="nameAr" 
                        optionValue="id" 
                        [showClear]="true"
                        class="w-full">
                    </p-select>
                </div>
                
                <div class="field flex flex-col gap-2">
                    <label class="text-sm font-semibold text-slate-700">{{ 'ORGANIZATION.STATIONS.FORM.LOCATION_LABEL' | translate }}</label>
                    <input pInputText [(ngModel)]="station.location" [placeholder]="'ORGANIZATION.STATIONS.FORM.LOCATION_PLACEHOLDER' | translate" />
                </div>
                
                <div class="border-t pt-4 mt-2">
                    <label class="block text-sm font-semibold text-slate-700 mb-3">{{ 'ORGANIZATION.STATIONS.FORM.ASSETS_LABEL' | translate }}</label>
                    <div class="flex gap-6">
                        <div class="field-checkbox flex items-center gap-2">
                            <p-checkbox [(ngModel)]="station.hasGenerators" [binary]="true" inputId="gen"></p-checkbox>
                            <label for="gen" class="cursor-pointer text-slate-700">{{ 'ORGANIZATION.STATIONS.FORM.GENERATORS' | translate }}</label>
                        </div>
                        <div class="field-checkbox flex items-center gap-2">
                            <p-checkbox [(ngModel)]="station.hasSolar" [binary]="true" inputId="solar"></p-checkbox>
                            <label for="solar" class="cursor-pointer text-slate-700">{{ 'ORGANIZATION.STATIONS.FORM.SOLAR' | translate }}</label>
                        </div>
                    </div>
                </div>
            </div>
        </ng-template>
        
        <ng-template pTemplate="footer">
            <div class="flex justify-end gap-2 pt-4">
                <p-button [label]="'ORGANIZATION.STATIONS.FORM.CANCEL' | translate" (onClick)="cancel()" [text]="true" severity="secondary"></p-button>
                <p-button [label]="'ORGANIZATION.STATIONS.FORM.SAVE' | translate" (onClick)="save()" [disabled]="!station.name" icon="pi pi-check"></p-button>
            </div>
        </ng-template>
    </p-dialog>
  `
})
export class StationFormComponent implements OnInit {
  @Input() visible = false;
  @Input() station: any = {};
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() onSave = new EventEmitter<any>();

  private trpc = inject(TrpcService);
  branches: any[] = [];

  types = [
    { label: 'ORGANIZATION.STATIONS.FORM.TYPE_OPT.GEN_DIST', value: 'generation_distribution' },
    { label: 'ORGANIZATION.STATIONS.FORM.TYPE_OPT.SOLAR', value: 'solar' },
    { label: 'ORGANIZATION.STATIONS.FORM.TYPE_OPT.DIST_ONLY', value: 'distribution_only' },
    { label: 'ORGANIZATION.STATIONS.FORM.TYPE_OPT.GEN_ONLY', value: 'generation_only' }
  ];

  async ngOnInit() {
    await this.loadBranches();
  }

  async loadBranches() {
    try {
      this.branches = await this.trpc.client.organization.getUserAllowedBranches.query();
    } catch (error) {
      console.error('Error loading branches:', error);
      this.branches = [];
    }
  }

  cancel() {
    this.visible = false;
    this.visibleChange.emit(false);
  }

  save() {
    this.onSave.emit(this.station);
    this.visible = false;
    this.visibleChange.emit(false);
  }
}
