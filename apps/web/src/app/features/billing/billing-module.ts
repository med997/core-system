
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { GoogleMapsModule } from '@angular/google-maps';
import { HttpClientModule, HttpClientJsonpModule } from '@angular/common/http';
import { BillingRoutingModule } from './billing-routing-module';
// Note: All components are now standalone, removed from declarations
import { SubscriptionWizardComponent } from './components/subscription-wizard/subscription-wizard.component';
import { SubsidyDashboardComponent } from './components/subsidy-dashboard/subsidy-dashboard.component';

@NgModule({
  declarations: [
    // All components are standalone - imported in routing module
    SubscriptionWizardComponent,
    SubsidyDashboardComponent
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
