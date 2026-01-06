
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: '', loadComponent: () => import('./components/customer-list/customer-list.component').then(m => m.CustomerListComponent) },
  { path: 'customers', loadComponent: () => import('./components/customer-list/customer-list.component').then(m => m.CustomerListComponent) },
  { path: 'customers/:id', loadComponent: () => import('./components/customer-detail/customer-detail.component').then(m => m.CustomerDetailComponent) },
  { path: 'customers/:id/statement', loadComponent: () => import('./components/customer-statement/customer-statement.component').then(m => m.CustomerStatementComponent) },
  { path: 'subscriptions/new', loadComponent: () => import('./components/subscription-wizard/subscription-wizard.component').then(m => m.SubscriptionWizardComponent) },
  { path: 'subsidies', loadComponent: () => import('./components/subsidy-dashboard/subsidy-dashboard.component').then(m => m.SubsidyDashboardComponent) },
  { path: 'billing-cycles', loadComponent: () => import('./components/billing-cycles/billing-cycles.component').then(m => m.BillingCyclesComponent) },
  { path: 'invoices', loadComponent: () => import('./components/invoices/invoices.component').then(m => m.InvoicesComponent) },
  { path: 'invoices/:id', loadComponent: () => import('./components/invoice-detail/invoice-detail.component').then(m => m.InvoiceDetailComponent) },
  { path: 'payments', loadComponent: () => import('./components/payment-list/payment-list.component').then(m => m.PaymentListComponent) },
  { path: 'debts', loadComponent: () => import('./components/debt-list/debt-list.component').then(m => m.DebtListComponent) },
  { path: 'disconnections', loadComponent: () => import('./components/disconnection-list/disconnection-list.component').then(m => m.DisconnectionListComponent) },
  { path: 'pos', loadComponent: () => import('./components/pos-interface/pos-interface.component').then(m => m.PosInterfaceComponent) },
  { path: 'meter-readings', loadComponent: () => import('./components/meter-readings/meter-readings.component').then(m => m.MeterReadingsComponent) },
  { path: 'tariffs', loadComponent: () => import('./components/tariffs-management/tariffs-management.component').then(m => m.TariffsManagementComponent) },
  { path: 'recurring-billing', loadComponent: () => import('./components/recurring-billing/recurring-billing.component').then(m => m.RecurringBillingComponent) },
  { path: 'reports', loadComponent: () => import('./components/billing-reports/billing-reports.component').then(m => m.BillingReportsComponent) },
  { path: 'ar-aging', loadComponent: () => import('./components/ar-aging/ar-aging.component').then(m => m.ArAgingComponent) },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BillingRoutingModule { }
