import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { CardModule } from 'primeng/card';
import { TabsModule } from 'primeng/tabs';
import { DialogModule } from 'primeng/dialog';
import { PaginatorModule } from 'primeng/paginator';
import { CheckboxModule } from 'primeng/checkbox';
import { TooltipModule } from 'primeng/tooltip';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

import { FieldRoutingModule } from './field-routing-module';

import { OperationListComponent } from './components/operation-list/operation-list.component';
import { OperationDetailComponent } from './components/operation-detail/operation-detail.component';
import { OperationFormComponent } from './components/operation-form/operation-form.component';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    FieldRoutingModule,
    TranslateModule,
    FormsModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    SelectModule,
    DatePickerModule,
    CardModule,
    TabsModule,
    DialogModule,
    PaginatorModule,
    CheckboxModule,
    TooltipModule,
    ToastModule,
    // Standalone components
    OperationListComponent,
    OperationDetailComponent,
    OperationFormComponent,
  ],
  providers: [MessageService]
})
export class FieldModule { }

