
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CustomerListComponent } from './components/customer-list/customer-list.component';
import { SubscriptionWizardComponent } from './components/subscription-wizard/subscription-wizard.component';
import { SubsidyDashboardComponent } from './components/subsidy-dashboard/subsidy-dashboard.component';
import { InvoicesComponent } from './components/invoices/invoices.component';

const routes: Routes = [
  { path: '', component: CustomerListComponent },
  { path: 'subscriptions/new', component: SubscriptionWizardComponent },
  { path: 'subsidies', component: SubsidyDashboardComponent },
  { path: 'invoices', component: InvoicesComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BillingRoutingModule { }
