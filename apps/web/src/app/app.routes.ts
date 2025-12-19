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
            { path: 'organization/stations', component: StationsListComponent, data: { animation: 'StationsList' } },
            { path: 'organization/tree', loadComponent: () => import('./features/organization/components/organization-tree/organization-tree.component').then(m => m.OrganizationTreeComponent), data: { animation: 'OrgTree' } },
            { path: 'settings', loadComponent: () => import('./features/settings/components/settings-form/settings-form.component').then(m => m.SettingsComponent), data: { animation: 'Settings' } },
            { path: 'accounting/chart-of-accounts', loadComponent: () => import('./features/accounting/components/chart-of-accounts/chart-of-accounts.component').then(m => m.ChartOfAccountsComponent), data: { animation: 'ChartOfAccounts' } },
            { path: 'accounting/journal-entry', loadComponent: () => import('./features/accounting/components/journal-entry-form/journal-entry-form.component').then(m => m.JournalEntryFormComponent), data: { animation: 'JournalEntry' } },
            { path: 'reconciliation', loadComponent: () => import('./features/reconciliation/pages/reconciliation-center/reconciliation-center.component').then(m => m.ReconciliationCenterComponent), data: { animation: 'Reconciliation' } },
            { path: 'admin/users', loadComponent: () => import('./features/admin/components/user-management/user-management.component').then(m => m.UserManagementComponent), data: { animation: 'UserManagement' } },
            { path: 'admin/roles', loadComponent: () => import('./features/admin/components/role-management/role-management.component').then(m => m.RoleManagementComponent), data: { animation: 'RoleManagement' } },
            
            // Assets Module
            { path: 'assets', loadChildren: () => import('./features/assets/assets-module').then(m => m.AssetsModule), data: { animation: 'Assets' } },

            // Billing Module
            { path: 'billing', loadChildren: () => import('./features/billing/billing-module').then(m => m.BillingModule), data: { animation: 'Billing' } },

            // Projects Module
            { path: 'projects', loadChildren: () => import('./features/projects/projects-module').then(m => m.ProjectsModule), data: { animation: 'Projects' } },
        ]
    },
    { path: '**', redirectTo: 'login' }
];
