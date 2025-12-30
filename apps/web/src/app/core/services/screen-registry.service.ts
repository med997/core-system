import { Injectable } from '@angular/core';

/**
 * Screen Registry Service
 * Maps application screens (routes) to permission modules and actions
 * 
 * Permission format: {module}.{action}
 * Actions: view, create, update, delete
 */
@Injectable({
  providedIn: 'root'
})
export class ScreenRegistryService {
  /**
   * Screen to Permission Mapping
   * Key: Route path
   * Value: Permission configuration
   */
  private screenPermissions: Map<string, ScreenPermission> = new Map([
    // Organization Module
    ['organization/business', { module: 'organization', actions: ['view', 'update'] }],
    ['organization/business-settings', { module: 'organization', actions: ['view', 'update'] }],
    ['organization/stations', { module: 'stations', actions: ['view', 'create', 'update', 'delete'] }],
    ['organization/station-dashboard/:id', { module: 'stations', actions: ['view'] }],
    ['organization/stations-map', { module: 'stations', actions: ['view'] }],
    ['organization/tree', { module: 'organization', actions: ['view', 'create', 'update', 'delete'] }],
    ['organization/management', { module: 'organization', actions: ['view', 'create', 'update', 'delete'] }],

    // Inventory Module
    ['inventory', { module: 'inventory', actions: ['view'] }],
    ['inventory/items', { module: 'inventory_items', actions: ['view', 'create', 'update', 'delete'] }],
    ['inventory/categories', { module: 'inventory_categories', actions: ['view', 'create', 'update', 'delete'] }],
    ['inventory/warehouses', { module: 'inventory_warehouses', actions: ['view', 'create', 'update', 'delete'] }],
    ['inventory/storage-locations', { module: 'inventory_storage_locations', actions: ['view', 'create', 'update', 'delete'] }],
    ['inventory/units', { module: 'inventory_units', actions: ['view', 'create', 'update', 'delete'] }],
    ['inventory/movements', { module: 'inventory_movements', actions: ['view', 'create'] }],
    ['inventory/transfers', { module: 'inventory_transfers', actions: ['view', 'create', 'update'] }],
    ['inventory/adjustments', { module: 'inventory_adjustments', actions: ['view', 'create', 'update'] }],
    ['inventory/purchase-requests', { module: 'inventory_purchase_requests', actions: ['view', 'create', 'update', 'delete'] }],
    ['inventory/purchase-orders', { module: 'inventory_purchase_orders', actions: ['view', 'create', 'update', 'delete'] }],
    ['inventory/grn', { module: 'inventory_grn', actions: ['view', 'create', 'update'] }],
    ['inventory/purchase-invoices', { module: 'inventory_purchase_invoices', actions: ['view', 'create', 'update', 'delete'] }],
    ['inventory/quotations', { module: 'inventory_quotations', actions: ['view', 'create', 'update', 'delete'] }],
    ['inventory/suppliers', { module: 'inventory_suppliers', actions: ['view', 'create', 'update', 'delete'] }],
    ['inventory/supplier-payments', { module: 'inventory_supplier_payments', actions: ['view', 'create', 'update'] }],
    ['inventory/stock-counts', { module: 'inventory_stock_counts', actions: ['view', 'create', 'update'] }],
    ['inventory/damaged-inventory', { module: 'inventory_damaged', actions: ['view', 'create', 'update'] }],
    ['inventory/meter-tracking', { module: 'inventory_meter_tracking', actions: ['view'] }],
    ['inventory/three-way-matching', { module: 'inventory_matching', actions: ['view', 'update'] }],
    ['inventory/payment-vouchers', { module: 'inventory_payment_vouchers', actions: ['view', 'create', 'update'] }],

    // Accounting Module
    ['accounting/chart-of-accounts', { module: 'accounts', actions: ['view', 'create', 'update', 'delete'] }],
    ['accounting/cost-centers', { module: 'cost_centers', actions: ['view', 'create', 'update', 'delete'] }],
    ['accounting/clearing-accounts', { module: 'clearing_accounts', actions: ['view', 'create', 'update', 'delete'] }],
    ['accounting/journal-entries', { module: 'journal_entries', actions: ['view', 'create', 'update', 'delete', 'post'] }],
    ['accounting/journal-entry', { module: 'journal_entries', actions: ['create'] }],
    ['accounting/reports', { module: 'financial_reports', actions: ['view', 'export'] }],
    ['accounting/kpis', { module: 'financial_kpis', actions: ['view'] }],

    // Reconciliation
    ['reconciliation', { module: 'reconciliation', actions: ['view', 'create', 'update'] }],
    ['reconciliation/reports', { module: 'reconciliation_reports', actions: ['view', 'export'] }],

    // Financial Management
    ['financial/entities', { module: 'financial_entities', actions: ['view', 'create', 'update', 'delete'] }],
    ['collection/cash-management', { module: 'collection_cash', actions: ['view', 'create', 'update'] }],
    ['financial-custody/management', { module: 'financial_custody', actions: ['view', 'create', 'update', 'delete'] }],
    ['payment-orders/management', { module: 'payment_orders', actions: ['view', 'create', 'update', 'delete', 'approve', 'pay'] }],
    ['opening-balance/management', { module: 'opening_balance', actions: ['view', 'create', 'update', 'delete', 'post'] }],
    ['service-catalog/management', { module: 'service_catalog', actions: ['view', 'create', 'update', 'delete'] }],

    // Billing & Customers
    ['billing', { module: 'customers', actions: ['view'] }],
    ['billing/subscriptions/new', { module: 'subscriptions', actions: ['create'] }],
    ['billing/subsidies', { module: 'subsidies', actions: ['view', 'create', 'update', 'delete'] }],
    ['billing/invoices', { module: 'invoices', actions: ['view', 'create', 'update', 'delete', 'void'] }],

    // Assets & Maintenance
    ['assets', { module: 'assets', actions: ['view'] }],
    ['assets/accounting', { module: 'asset_accounting', actions: ['view', 'create', 'update'] }],
    ['assets/maintenance/requests', { module: 'maintenance_requests', actions: ['view', 'create', 'update', 'delete'] }],
    ['assets/network-map', { module: 'network_map', actions: ['view'] }],

    // Projects
    ['projects/dashboard', { module: 'projects', actions: ['view'] }],
    ['projects/wbs', { module: 'projects_wbs', actions: ['view', 'create', 'update', 'delete'] }],
    ['projects/gantt', { module: 'projects_gantt', actions: ['view', 'update'] }],

    // Administration
    ['admin/users', { module: 'users', actions: ['view', 'create', 'update', 'delete'] }],
    ['admin/roles', { module: 'roles', actions: ['view', 'create', 'update', 'delete'] }],
    ['admin/permissions', { module: 'permissions', actions: ['view', 'create', 'update', 'delete'] }],
    ['settings', { module: 'settings', actions: ['view', 'update'] }],
    ['data-migration/management', { module: 'data_migration', actions: ['view', 'create', 'update'] }],
  ]);

  /**
   * Get permission configuration for a screen
   */
  getScreenPermission(route: string): ScreenPermission | null {
    // Try exact match first
    if (this.screenPermissions.has(route)) {
      return this.screenPermissions.get(route)!;
    }

    // Try to match with parameters (e.g., :id)
    for (const [screenRoute, permission] of this.screenPermissions.entries()) {
      const routePattern = screenRoute.replace(/:[^/]+/g, '[^/]+');
      const regex = new RegExp(`^${routePattern}$`);
      if (regex.test(route)) {
        return permission;
      }
    }

    return null;
  }

  /**
   * Get all registered screens
   */
  getAllScreens(): Array<{ route: string; permission: ScreenPermission }> {
    return Array.from(this.screenPermissions.entries()).map(([route, permission]) => ({
      route,
      permission
    }));
  }

  /**
   * Register a new screen permission
   */
  registerScreen(route: string, permission: ScreenPermission): void {
    this.screenPermissions.set(route, permission);
  }

  /**
   * Generate permission code for a module and action
   */
  generatePermissionCode(module: string, action: string): string {
    return `${module}.${action}`;
  }
}

export interface ScreenPermission {
  module: string;
  actions: PermissionAction[];
}

export type PermissionAction = 'view' | 'create' | 'update' | 'delete' | 'post' | 'approve' | 'pay' | 'void' | 'export';

