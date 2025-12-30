import { Route } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { BusinessProfileComponent } from './features/organization/business-profile/business-profile.component';
import { StationsListComponent } from './features/organization/stations/stations-list.component';
import { AppLayoutComponent } from './core/layout/app-layout/app-layout';
import { AuthGuard } from './core/guards/auth.guard';

export const appRoutes: Route[] = [
    { path: 'login', component: LoginComponent },
    { 
        path: '',
        component: AppLayoutComponent,
        canActivate: [AuthGuard],
        children: [
            { path: 'organization/business', component: BusinessProfileComponent, data: { animation: 'BusinessProfile' } },
            { path: 'organization/business-settings', loadComponent: () => import('./features/organization/components/business-settings/business-settings.component').then(m => m.BusinessSettingsComponent), data: { animation: 'BusinessSettings' } },
            { path: 'organization/stations', component: StationsListComponent, data: { animation: 'StationsList' } },
            { path: 'organization/station-dashboard/:id', loadComponent: () => import('./features/organization/components/station-dashboard/station-dashboard.component').then(m => m.StationDashboardComponent), data: { animation: 'StationDashboard' } },
            { path: 'organization/stations-map', loadComponent: () => import('./features/organization/components/stations-map/stations-map.component').then(m => m.StationsMapComponent), data: { animation: 'StationsMap' } },
            { path: 'organization/tree', loadComponent: () => import('./features/organization/components/organization-tree/organization-tree.component').then(m => m.OrganizationTreeComponent), data: { animation: 'OrgTree' } },
            { path: 'settings', loadComponent: () => import('./features/settings/components/settings-form/settings-form.component').then(m => m.SettingsComponent), data: { animation: 'Settings' } },
            { path: 'accounting/chart-of-accounts', loadComponent: () => import('./features/accounting/components/chart-of-accounts/chart-of-accounts.component').then(m => m.ChartOfAccountsComponent), data: { animation: 'ChartOfAccounts' } },
            { path: 'accounting/cost-centers', loadComponent: () => import('./features/accounting/components/cost-centers-management/cost-centers-management.component').then(m => m.CostCentersManagementComponent), data: { animation: 'CostCenters' } },
            { path: 'accounting/clearing-accounts', loadComponent: () => import('./features/accounting/components/clearing-accounts-management/clearing-accounts-management.component').then(m => m.ClearingAccountsManagementComponent), data: { animation: 'ClearingAccounts' } },
            { path: 'accounting/kpis', loadComponent: () => import('./features/accounting/components/financial-kpis-dashboard/financial-kpis-dashboard.component').then(m => m.FinancialKPIsDashboardComponent), data: { animation: 'FinancialKPIs' } },
            { path: 'accounting/journal-entries', loadComponent: () => import('./features/accounting/components/journal-entries-list/journal-entries-list.component').then(m => m.JournalEntriesListComponent), data: { animation: 'JournalEntries' } },
            { path: 'accounting/journal-entry', loadComponent: () => import('./features/accounting/components/journal-entry-form/journal-entry-form.component').then(m => m.JournalEntryFormComponent), data: { animation: 'JournalEntry' } },
            { path: 'accounting/journal-entry/:id', loadComponent: () => import('./features/accounting/components/journal-entry-form/journal-entry-form.component').then(m => m.JournalEntryFormComponent), data: { animation: 'JournalEntryEdit' } },
            { path: 'accounting/reports', loadComponent: () => import('./features/accounting/components/financial-reports/financial-reports.component').then(m => m.FinancialReportsComponent), data: { animation: 'FinancialReports' } },
            { path: 'reconciliation/reports', loadComponent: () => import('./features/reconciliation/components/reconciliation-reports/reconciliation-reports.component').then(m => m.ReconciliationReportsComponent), data: { animation: 'ReconciliationReports' } },
            { path: 'collection/cash-management', loadComponent: () => import('./features/collection/components/collection-cash-management/collection-cash-management.component').then(m => m.CollectionCashManagementComponent), data: { animation: 'CollectionCash' } },
            { path: 'financial-custody/management', loadComponent: () => import('./features/financial-custody/components/financial-custody-management/financial-custody-management.component').then(m => m.FinancialCustodyManagementComponent), data: { animation: 'FinancialCustody' } },
            { path: 'payment-orders/management', loadComponent: () => import('./features/payment-orders/components/payment-orders-management/payment-orders-management.component').then(m => m.PaymentOrdersManagementComponent), data: { animation: 'PaymentOrders' } },
            { path: 'opening-balance/management', loadComponent: () => import('./features/opening-balance/components/opening-balance-management/opening-balance-management.component').then(m => m.OpeningBalanceManagementComponent), data: { animation: 'OpeningBalance' } },
            { path: 'service-catalog/management', loadComponent: () => import('./features/service-catalog/components/service-catalog-management/service-catalog-management.component').then(m => m.ServiceCatalogManagementComponent), data: { animation: 'ServiceCatalog' } },
            { path: 'organization/management', loadComponent: () => import('./features/organization/components/organization-management/organization-management.component').then(m => m.OrganizationManagementComponent), data: { animation: 'Organization' } },
            { path: 'data-migration/management', loadComponent: () => import('./features/data-migration/components/data-migration-management/data-migration-management.component').then(m => m.DataMigrationManagementComponent), data: { animation: 'DataMigration' } },
            { path: 'reconciliation', loadComponent: () => import('./features/reconciliation/pages/reconciliation-center/reconciliation-center.component').then(m => m.ReconciliationCenterComponent), data: { animation: 'Reconciliation' } },
            { path: 'financial/entities', loadComponent: () => import('./features/financial/financial-entities/financial-entities').then(m => m.FinancialEntitiesComponent), data: { animation: 'FinancialEntities' } },
            { path: 'admin/users', loadComponent: () => import('./features/admin/components/user-management/user-management.component').then(m => m.UserManagementComponent), data: { animation: 'UserManagement' } },
            { path: 'admin/user-profile/:id', loadComponent: () => import('./features/admin/components/user-profile/user-profile.component').then(m => m.UserProfileComponent), data: { animation: 'UserProfile' } },
            { path: 'admin/roles', loadComponent: () => import('./features/admin/components/advanced-role-management/advanced-role-management.component').then(m => m.AdvancedRoleManagementComponent), data: { animation: 'RoleManagement' } },
            { path: 'admin/permissions', loadComponent: () => import('./features/admin/components/permission-management/permission-management.component').then(m => m.PermissionManagementComponent), data: { animation: 'PermissionManagement' } },
            
            // Assets Module
            { path: 'assets', loadChildren: () => import('./features/assets/assets-module').then(m => m.AssetsModule), data: { animation: 'Assets' } },

            // Billing Module
            { path: 'billing', loadChildren: () => import('./features/billing/billing-module').then(m => m.BillingModule), data: { animation: 'Billing' } },

            // Projects Module
            { path: 'projects', loadChildren: () => import('./features/projects/projects-module').then(m => m.ProjectsModule), data: { animation: 'Projects' } },

            // Inventory Module
            { path: 'inventory', loadChildren: () => import('./features/inventory/inventory-module').then(m => m.InventoryModule), data: { animation: 'Inventory' } },

            // HR Module
            { path: 'hr', loadChildren: () => import('./features/hr/hr-module').then(m => m.HrModule), data: { animation: 'HR' } },

            // Field Operations Module
            { path: 'field', loadChildren: () => import('./features/field/field-module').then(m => m.FieldModule), data: { animation: 'Field' } },
        ]
    },
    { path: '**', redirectTo: 'login' }
];
