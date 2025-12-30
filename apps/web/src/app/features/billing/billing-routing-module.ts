
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: '', loadComponent: () => import('./components/customer-list/customer-list.component').then(m => m.CustomerListComponent) },
  { path: 'customers', loadComponent: () => import('./components/customer-list/customer-list.component').then(m => m.CustomerListComponent) },
  { path: 'customers/:id', loadComponent: () => import('./components/customer-detail/customer-detail.component').then(m => m.CustomerDetailComponent) },
  { path: 'customers/:id/statement', loadComponent: () => import('./components/customer-statement/customer-statement.component').then(m => m.CustomerStatementComponent) },
  { path: 'subscriptions/new', loadComponent: () => import('./components/subscription-wizard/subscription-wizard.component').then(m => m.SubscriptionWizardComponent) },
  { path: 'subsidies', loadComponent: () => import('./components/subsidy-dashboard/subsidy-dashboard.component').then(m => m.SubsidyDashboardComponent) },
  { path: 'invoices', loadComponent: () => import('./components/invoices/invoices.component').then(m => m.InvoicesComponent) },
  { path: 'invoices/:id', loadComponent: () => import('./components/invoice-detail/invoice-detail.component').then(m => m.InvoiceDetailComponent) },
  { path: 'payments', loadComponent: () => import('./components/payment-list/payment-list.component').then(m => m.PaymentListComponent) },
  { path: 'pos', loadComponent: () => import('./components/pos-interface/pos-interface.component').then(m => m.PosInterfaceComponent) },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BillingRoutingModule { }
