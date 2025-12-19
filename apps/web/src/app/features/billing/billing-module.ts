
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { GoogleMapsModule } from '@angular/google-maps';
import { HttpClientModule, HttpClientJsonpModule } from '@angular/common/http';
import { BillingRoutingModule } from './billing-routing-module';
import { CustomerListComponent } from './components/customer-list/customer-list.component';
import { SubscriptionWizardComponent } from './components/subscription-wizard/subscription-wizard.component';
import { SubsidyDashboardComponent } from './components/subsidy-dashboard/subsidy-dashboard.component';
import { InvoicesComponent } from './components/invoices/invoices.component';

@NgModule({
  declarations: [
    CustomerListComponent,
    SubscriptionWizardComponent,
    SubsidyDashboardComponent,
    InvoicesComponent
  ],
  imports: [
    CommonModule,
    BillingRoutingModule,
    TranslateModule,
    GoogleMapsModule,
    HttpClientModule,
    HttpClientJsonpModule
  ]
})
export class BillingModule { }
