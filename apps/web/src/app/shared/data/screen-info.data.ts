import { ScreenInfo } from '../components/screen-info-dialog/screen-info-dialog.component';

export const SCREEN_INFO_DATA: Record<string, ScreenInfo> = {
  // ========== Inventory Screens ==========
  'inventory-purchase-requests': {
    title: 'INVENTORY.PURCHASE_REQUESTS.TITLE',
    description: 'INVENTORY.PURCHASE_REQUESTS.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.PURCHASE_REQUESTS.INFO.USAGE_1',
      'INVENTORY.PURCHASE_REQUESTS.INFO.USAGE_2',
      'INVENTORY.PURCHASE_REQUESTS.INFO.USAGE_3',
      'INVENTORY.PURCHASE_REQUESTS.INFO.USAGE_4',
      'INVENTORY.PURCHASE_REQUESTS.INFO.USAGE_5',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.PURCHASE_ORDERS.TITLE',
        path: '/inventory/purchase-orders',
        description: 'INVENTORY.PURCHASE_REQUESTS.INFO.RELATED_PO',
      },
      {
        name: 'INVENTORY.QUOTATIONS.TITLE',
        path: '/inventory/quotations',
        description: 'INVENTORY.PURCHASE_REQUESTS.INFO.RELATED_QUOTATIONS',
      },
      {
        name: 'INVENTORY.ITEMS.TITLE',
        path: '/inventory/items',
        description: 'INVENTORY.PURCHASE_REQUESTS.INFO.RELATED_ITEMS',
      },
    ],
    businessProcess: 'INVENTORY.PURCHASE_REQUESTS.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.PURCHASE_REQUESTS.INFO.TIP_1',
      'INVENTORY.PURCHASE_REQUESTS.INFO.TIP_2',
      'INVENTORY.PURCHASE_REQUESTS.INFO.TIP_3',
      'INVENTORY.PURCHASE_REQUESTS.INFO.TIP_4',
    ],
  },
  'inventory-purchase-orders': {
    title: 'INVENTORY.PURCHASE_ORDERS.TITLE',
    description: 'INVENTORY.PURCHASE_ORDERS.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.PURCHASE_ORDERS.INFO.USAGE_1',
      'INVENTORY.PURCHASE_ORDERS.INFO.USAGE_2',
      'INVENTORY.PURCHASE_ORDERS.INFO.USAGE_3',
      'INVENTORY.PURCHASE_ORDERS.INFO.USAGE_4',
      'INVENTORY.PURCHASE_ORDERS.INFO.USAGE_5',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.PURCHASE_REQUESTS.TITLE',
        path: '/inventory/purchase-requests',
        description: 'INVENTORY.PURCHASE_ORDERS.INFO.RELATED_PR',
      },
      {
        name: 'INVENTORY.GRN.TITLE',
        path: '/inventory/grn',
        description: 'INVENTORY.PURCHASE_ORDERS.INFO.RELATED_GRN',
      },
      {
        name: 'INVENTORY.PURCHASE_INVOICES.TITLE',
        path: '/inventory/purchase-invoices',
        description: 'INVENTORY.PURCHASE_ORDERS.INFO.RELATED_INVOICES',
      },
      {
        name: 'INVENTORY.QUOTATIONS.TITLE',
        path: '/inventory/quotations',
        description: 'INVENTORY.PURCHASE_ORDERS.INFO.RELATED_QUOTATIONS',
      },
    ],
    businessProcess: 'INVENTORY.PURCHASE_ORDERS.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.PURCHASE_ORDERS.INFO.TIP_1',
      'INVENTORY.PURCHASE_ORDERS.INFO.TIP_2',
      'INVENTORY.PURCHASE_ORDERS.INFO.TIP_3',
      'INVENTORY.PURCHASE_ORDERS.INFO.TIP_4',
    ],
  },
  'inventory-purchase-invoices': {
    title: 'INVENTORY.PURCHASE_INVOICES.TITLE',
    description: 'INVENTORY.PURCHASE_INVOICES.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.PURCHASE_INVOICES.INFO.USAGE_1',
      'INVENTORY.PURCHASE_INVOICES.INFO.USAGE_2',
      'INVENTORY.PURCHASE_INVOICES.INFO.USAGE_3',
      'INVENTORY.PURCHASE_INVOICES.INFO.USAGE_4',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.PURCHASE_ORDERS.TITLE',
        path: '/inventory/purchase-orders',
        description: 'INVENTORY.PURCHASE_INVOICES.INFO.RELATED_PO',
      },
      {
        name: 'INVENTORY.GRN.TITLE',
        path: '/inventory/grn',
        description: 'INVENTORY.PURCHASE_INVOICES.INFO.RELATED_GRN',
      },
      {
        name: 'INVENTORY.MATCHING.TITLE',
        path: '/inventory/three-way-matching',
        description: 'INVENTORY.PURCHASE_INVOICES.INFO.RELATED_MATCHING',
      },
    ],
    businessProcess: 'INVENTORY.PURCHASE_INVOICES.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.PURCHASE_INVOICES.INFO.TIP_1',
      'INVENTORY.PURCHASE_INVOICES.INFO.TIP_2',
      'INVENTORY.PURCHASE_INVOICES.INFO.TIP_3',
    ],
  },
  'inventory-grn': {
    title: 'INVENTORY.GRN.TITLE',
    description: 'INVENTORY.GRN.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.GRN.INFO.USAGE_1',
      'INVENTORY.GRN.INFO.USAGE_2',
      'INVENTORY.GRN.INFO.USAGE_3',
      'INVENTORY.GRN.INFO.USAGE_4',
      'INVENTORY.GRN.INFO.USAGE_5',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.PURCHASE_ORDERS.TITLE',
        path: '/inventory/purchase-orders',
        description: 'INVENTORY.GRN.INFO.RELATED_PO',
      },
      {
        name: 'INVENTORY.PURCHASE_INVOICES.TITLE',
        path: '/inventory/purchase-invoices',
        description: 'INVENTORY.GRN.INFO.RELATED_INVOICES',
      },
      {
        name: 'INVENTORY.MATCHING.TITLE',
        path: '/inventory/three-way-matching',
        description: 'INVENTORY.GRN.INFO.RELATED_MATCHING',
      },
    ],
    businessProcess: 'INVENTORY.GRN.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.GRN.INFO.TIP_1',
      'INVENTORY.GRN.INFO.TIP_2',
      'INVENTORY.GRN.INFO.TIP_3',
      'INVENTORY.GRN.INFO.TIP_4',
    ],
  },
  'inventory-quotations': {
    title: 'INVENTORY.QUOTATIONS.TITLE',
    description: 'INVENTORY.QUOTATIONS.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.QUOTATIONS.INFO.USAGE_1',
      'INVENTORY.QUOTATIONS.INFO.USAGE_2',
      'INVENTORY.QUOTATIONS.INFO.USAGE_3',
      'INVENTORY.QUOTATIONS.INFO.USAGE_4',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.PURCHASE_REQUESTS.TITLE',
        path: '/inventory/purchase-requests',
        description: 'INVENTORY.QUOTATIONS.INFO.RELATED_PR',
      },
      {
        name: 'INVENTORY.PURCHASE_ORDERS.TITLE',
        path: '/inventory/purchase-orders',
        description: 'INVENTORY.QUOTATIONS.INFO.RELATED_PO',
      },
      {
        name: 'INVENTORY.SUPPLIERS.TITLE',
        path: '/inventory/suppliers',
        description: 'INVENTORY.QUOTATIONS.INFO.RELATED_SUPPLIERS',
      },
    ],
    businessProcess: 'INVENTORY.QUOTATIONS.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.QUOTATIONS.INFO.TIP_1',
      'INVENTORY.QUOTATIONS.INFO.TIP_2',
      'INVENTORY.QUOTATIONS.INFO.TIP_3',
    ],
  },
  'billing-customers': {
    title: 'BILLING.CUSTOMER_MANAGEMENT',
    description: 'BILLING.INFO.DESCRIPTION',
    usage: [
      'BILLING.INFO.USAGE_1',
      'BILLING.INFO.USAGE_2',
      'BILLING.INFO.USAGE_3',
      'BILLING.INFO.USAGE_4',
    ],
    relatedScreens: [
      {
        name: 'BILLING.NEW_SUBSCRIPTION',
        path: '/billing/subscriptions/new',
        description: 'BILLING.INFO.RELATED_SUBSCRIPTION',
      },
      {
        name: 'BILLING.INVOICES',
        path: '/billing/invoices',
        description: 'BILLING.INFO.RELATED_INVOICES',
      },
      {
        name: 'BILLING.SUBSIDIES',
        path: '/billing/subsidies',
        description: 'BILLING.INFO.RELATED_SUBSIDIES',
      },
    ],
    businessProcess: 'BILLING.INFO.BUSINESS_PROCESS',
    tips: [
      'BILLING.INFO.TIP_1',
      'BILLING.INFO.TIP_2',
      'BILLING.INFO.TIP_3',
      'BILLING.INFO.TIP_4',
    ],
  },
  'projects-wbs': {
    title: 'PROJECTS.WBS.TITLE',
    description: 'PROJECTS.WBS.INFO.DESCRIPTION',
    usage: [
      'PROJECTS.WBS.INFO.USAGE_1',
      'PROJECTS.WBS.INFO.USAGE_2',
      'PROJECTS.WBS.INFO.USAGE_3',
      'PROJECTS.WBS.INFO.USAGE_4',
    ],
    relatedScreens: [
      {
        name: 'SIDEBAR.PROJECT_DASHBOARD',
        path: '/projects/dashboard',
        description: 'PROJECTS.WBS.INFO.RELATED_DASHBOARD',
      },
      {
        name: 'SIDEBAR.GANTT_CHART',
        path: '/projects/gantt',
        description: 'PROJECTS.WBS.INFO.RELATED_GANTT',
      },
    ],
    businessProcess: 'PROJECTS.WBS.INFO.BUSINESS_PROCESS',
    tips: [
      'PROJECTS.WBS.INFO.TIP_1',
      'PROJECTS.WBS.INFO.TIP_2',
      'PROJECTS.WBS.INFO.TIP_3',
    ],
  },
  // ========== Additional Inventory Screens ==========
  'inventory-dashboard': {
    title: 'INVENTORY.DASHBOARD.TITLE',
    description: 'INVENTORY.DASHBOARD.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.DASHBOARD.INFO.USAGE_1',
      'INVENTORY.DASHBOARD.INFO.USAGE_2',
      'INVENTORY.DASHBOARD.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.ITEMS.TITLE',
        path: '/inventory/items',
        description: 'INVENTORY.DASHBOARD.INFO.RELATED_ITEMS',
      },
      {
        name: 'INVENTORY.PURCHASE_ORDERS.TITLE',
        path: '/inventory/purchase-orders',
        description: 'INVENTORY.DASHBOARD.INFO.RELATED_PO',
      },
      {
        name: 'INVENTORY.WAREHOUSES.TITLE',
        path: '/inventory/warehouses',
        description: 'INVENTORY.DASHBOARD.INFO.RELATED_WAREHOUSES',
      },
    ],
    businessProcess: 'INVENTORY.DASHBOARD.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.DASHBOARD.INFO.TIP_1',
      'INVENTORY.DASHBOARD.INFO.TIP_2',
    ],
  },
  'inventory-items': {
    title: 'INVENTORY.ITEMS.TITLE',
    description: 'INVENTORY.ITEMS.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.ITEMS.INFO.USAGE_1',
      'INVENTORY.ITEMS.INFO.USAGE_2',
      'INVENTORY.ITEMS.INFO.USAGE_3',
      'INVENTORY.ITEMS.INFO.USAGE_4',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.CATEGORIES.TITLE',
        path: '/inventory/categories',
        description: 'INVENTORY.ITEMS.INFO.RELATED_CATEGORIES',
      },
      {
        name: 'INVENTORY.UNITS.TITLE',
        path: '/inventory/units',
        description: 'INVENTORY.ITEMS.INFO.RELATED_UNITS',
      },
      {
        name: 'INVENTORY.MOVEMENTS.TITLE',
        path: '/inventory/movements',
        description: 'INVENTORY.ITEMS.INFO.RELATED_MOVEMENTS',
      },
    ],
    businessProcess: 'INVENTORY.ITEMS.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.ITEMS.INFO.TIP_1',
      'INVENTORY.ITEMS.INFO.TIP_2',
      'INVENTORY.ITEMS.INFO.TIP_3',
    ],
  },
  'inventory-categories': {
    title: 'INVENTORY.CATEGORIES.TITLE',
    description: 'INVENTORY.CATEGORIES.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.CATEGORIES.INFO.USAGE_1',
      'INVENTORY.CATEGORIES.INFO.USAGE_2',
      'INVENTORY.CATEGORIES.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.ITEMS.TITLE',
        path: '/inventory/items',
        description: 'INVENTORY.CATEGORIES.INFO.RELATED_ITEMS',
      },
    ],
    businessProcess: 'INVENTORY.CATEGORIES.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.CATEGORIES.INFO.TIP_1',
      'INVENTORY.CATEGORIES.INFO.TIP_2',
    ],
  },
  'inventory-warehouses': {
    title: 'INVENTORY.WAREHOUSES.TITLE',
    description: 'INVENTORY.WAREHOUSES.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.WAREHOUSES.INFO.USAGE_1',
      'INVENTORY.WAREHOUSES.INFO.USAGE_2',
      'INVENTORY.WAREHOUSES.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.STORAGE_LOCATIONS.TITLE',
        path: '/inventory/storage-locations',
        description: 'INVENTORY.WAREHOUSES.INFO.RELATED_LOCATIONS',
      },
      {
        name: 'INVENTORY.MOVEMENTS.TITLE',
        path: '/inventory/movements',
        description: 'INVENTORY.WAREHOUSES.INFO.RELATED_MOVEMENTS',
      },
    ],
    businessProcess: 'INVENTORY.WAREHOUSES.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.WAREHOUSES.INFO.TIP_1',
      'INVENTORY.WAREHOUSES.INFO.TIP_2',
    ],
  },
  'inventory-storage-locations': {
    title: 'INVENTORY.STORAGE_LOCATIONS.TITLE',
    description: 'INVENTORY.STORAGE_LOCATIONS.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.STORAGE_LOCATIONS.INFO.USAGE_1',
      'INVENTORY.STORAGE_LOCATIONS.INFO.USAGE_2',
      'INVENTORY.STORAGE_LOCATIONS.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.WAREHOUSES.TITLE',
        path: '/inventory/warehouses',
        description: 'INVENTORY.STORAGE_LOCATIONS.INFO.RELATED_WAREHOUSES',
      },
    ],
    businessProcess: 'INVENTORY.STORAGE_LOCATIONS.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.STORAGE_LOCATIONS.INFO.TIP_1',
    ],
  },
  'inventory-units': {
    title: 'INVENTORY.UNITS.TITLE',
    description: 'INVENTORY.UNITS.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.UNITS.INFO.USAGE_1',
      'INVENTORY.UNITS.INFO.USAGE_2',
      'INVENTORY.UNITS.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.ITEMS.TITLE',
        path: '/inventory/items',
        description: 'INVENTORY.UNITS.INFO.RELATED_ITEMS',
      },
    ],
    businessProcess: 'INVENTORY.UNITS.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.UNITS.INFO.TIP_1',
    ],
  },
  'inventory-movements': {
    title: 'INVENTORY.MOVEMENTS.TITLE',
    description: 'INVENTORY.MOVEMENTS.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.MOVEMENTS.INFO.USAGE_1',
      'INVENTORY.MOVEMENTS.INFO.USAGE_2',
      'INVENTORY.MOVEMENTS.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.ITEMS.TITLE',
        path: '/inventory/items',
        description: 'INVENTORY.MOVEMENTS.INFO.RELATED_ITEMS',
      },
      {
        name: 'INVENTORY.TRANSFERS.TITLE',
        path: '/inventory/transfers',
        description: 'INVENTORY.MOVEMENTS.INFO.RELATED_TRANSFERS',
      },
    ],
    businessProcess: 'INVENTORY.MOVEMENTS.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.MOVEMENTS.INFO.TIP_1',
      'INVENTORY.MOVEMENTS.INFO.TIP_2',
    ],
  },
  'inventory-transfers': {
    title: 'INVENTORY.TRANSFERS.TITLE',
    description: 'INVENTORY.TRANSFERS.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.TRANSFERS.INFO.USAGE_1',
      'INVENTORY.TRANSFERS.INFO.USAGE_2',
      'INVENTORY.TRANSFERS.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.WAREHOUSES.TITLE',
        path: '/inventory/warehouses',
        description: 'INVENTORY.TRANSFERS.INFO.RELATED_WAREHOUSES',
      },
      {
        name: 'INVENTORY.MOVEMENTS.TITLE',
        path: '/inventory/movements',
        description: 'INVENTORY.TRANSFERS.INFO.RELATED_MOVEMENTS',
      },
    ],
    businessProcess: 'INVENTORY.TRANSFERS.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.TRANSFERS.INFO.TIP_1',
      'INVENTORY.TRANSFERS.INFO.TIP_2',
    ],
  },
  'inventory-adjustments': {
    title: 'INVENTORY.ADJUSTMENTS.TITLE',
    description: 'INVENTORY.ADJUSTMENTS.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.ADJUSTMENTS.INFO.USAGE_1',
      'INVENTORY.ADJUSTMENTS.INFO.USAGE_2',
      'INVENTORY.ADJUSTMENTS.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.ITEMS.TITLE',
        path: '/inventory/items',
        description: 'INVENTORY.ADJUSTMENTS.INFO.RELATED_ITEMS',
      },
      {
        name: 'INVENTORY.STOCK_COUNTS.TITLE',
        path: '/inventory/stock-counts',
        description: 'INVENTORY.ADJUSTMENTS.INFO.RELATED_STOCK_COUNTS',
      },
    ],
    businessProcess: 'INVENTORY.ADJUSTMENTS.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.ADJUSTMENTS.INFO.TIP_1',
      'INVENTORY.ADJUSTMENTS.INFO.TIP_2',
    ],
  },
  'inventory-stock-counts': {
    title: 'INVENTORY.STOCK_COUNTS.TITLE',
    description: 'INVENTORY.STOCK_COUNTS.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.STOCK_COUNTS.INFO.USAGE_1',
      'INVENTORY.STOCK_COUNTS.INFO.USAGE_2',
      'INVENTORY.STOCK_COUNTS.INFO.USAGE_3',
      'INVENTORY.STOCK_COUNTS.INFO.USAGE_4',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.ADJUSTMENTS.TITLE',
        path: '/inventory/adjustments',
        description: 'INVENTORY.STOCK_COUNTS.INFO.RELATED_ADJUSTMENTS',
      },
      {
        name: 'INVENTORY.ITEMS.TITLE',
        path: '/inventory/items',
        description: 'INVENTORY.STOCK_COUNTS.INFO.RELATED_ITEMS',
      },
    ],
    businessProcess: 'INVENTORY.STOCK_COUNTS.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.STOCK_COUNTS.INFO.TIP_1',
      'INVENTORY.STOCK_COUNTS.INFO.TIP_2',
    ],
  },
  'inventory-damaged': {
    title: 'INVENTORY.DAMAGED_INVENTORY.TITLE',
    description: 'INVENTORY.DAMAGED_INVENTORY.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.DAMAGED_INVENTORY.INFO.USAGE_1',
      'INVENTORY.DAMAGED_INVENTORY.INFO.USAGE_2',
      'INVENTORY.DAMAGED_INVENTORY.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.ITEMS.TITLE',
        path: '/inventory/items',
        description: 'INVENTORY.DAMAGED_INVENTORY.INFO.RELATED_ITEMS',
      },
      {
        name: 'INVENTORY.ADJUSTMENTS.TITLE',
        path: '/inventory/adjustments',
        description: 'INVENTORY.DAMAGED_INVENTORY.INFO.RELATED_ADJUSTMENTS',
      },
    ],
    businessProcess: 'INVENTORY.DAMAGED_INVENTORY.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.DAMAGED_INVENTORY.INFO.TIP_1',
      'INVENTORY.DAMAGED_INVENTORY.INFO.TIP_2',
    ],
  },
  'inventory-meter-tracking': {
    title: 'INVENTORY.METER_TRACKING.TITLE',
    description: 'INVENTORY.METER_TRACKING.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.METER_TRACKING.INFO.USAGE_1',
      'INVENTORY.METER_TRACKING.INFO.USAGE_2',
      'INVENTORY.METER_TRACKING.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.ITEMS.TITLE',
        path: '/inventory/items',
        description: 'INVENTORY.METER_TRACKING.INFO.RELATED_ITEMS',
      },
      {
        name: 'INVENTORY.WAREHOUSES.TITLE',
        path: '/inventory/warehouses',
        description: 'INVENTORY.METER_TRACKING.INFO.RELATED_WAREHOUSES',
      },
    ],
    businessProcess: 'INVENTORY.METER_TRACKING.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.METER_TRACKING.INFO.TIP_1',
    ],
  },
  'inventory-suppliers': {
    title: 'INVENTORY.SUPPLIERS.TITLE',
    description: 'INVENTORY.SUPPLIERS.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.SUPPLIERS.INFO.USAGE_1',
      'INVENTORY.SUPPLIERS.INFO.USAGE_2',
      'INVENTORY.SUPPLIERS.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.PURCHASE_ORDERS.TITLE',
        path: '/inventory/purchase-orders',
        description: 'INVENTORY.SUPPLIERS.INFO.RELATED_PO',
      },
      {
        name: 'INVENTORY.QUOTATIONS.TITLE',
        path: '/inventory/quotations',
        description: 'INVENTORY.SUPPLIERS.INFO.RELATED_QUOTATIONS',
      },
    ],
    businessProcess: 'INVENTORY.SUPPLIERS.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.SUPPLIERS.INFO.TIP_1',
      'INVENTORY.SUPPLIERS.INFO.TIP_2',
    ],
  },
  'inventory-supplier-payments': {
    title: 'INVENTORY.SUPPLIER_PAYMENTS.TITLE',
    description: 'INVENTORY.SUPPLIER_PAYMENTS.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.SUPPLIER_PAYMENTS.INFO.USAGE_1',
      'INVENTORY.SUPPLIER_PAYMENTS.INFO.USAGE_2',
      'INVENTORY.SUPPLIER_PAYMENTS.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.PURCHASE_INVOICES.TITLE',
        path: '/inventory/purchase-invoices',
        description: 'INVENTORY.SUPPLIER_PAYMENTS.INFO.RELATED_INVOICES',
      },
      {
        name: 'INVENTORY.PAYMENT_VOUCHERS.TITLE',
        path: '/inventory/payment-vouchers',
        description: 'INVENTORY.SUPPLIER_PAYMENTS.INFO.RELATED_VOUCHERS',
      },
    ],
    businessProcess: 'INVENTORY.SUPPLIER_PAYMENTS.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.SUPPLIER_PAYMENTS.INFO.TIP_1',
    ],
  },
  'inventory-three-way-matching': {
    title: 'INVENTORY.MATCHING.TITLE',
    description: 'INVENTORY.MATCHING.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.MATCHING.INFO.USAGE_1',
      'INVENTORY.MATCHING.INFO.USAGE_2',
      'INVENTORY.MATCHING.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.PURCHASE_ORDERS.TITLE',
        path: '/inventory/purchase-orders',
        description: 'INVENTORY.MATCHING.INFO.RELATED_PO',
      },
      {
        name: 'INVENTORY.GRN.TITLE',
        path: '/inventory/grn',
        description: 'INVENTORY.MATCHING.INFO.RELATED_GRN',
      },
      {
        name: 'INVENTORY.PURCHASE_INVOICES.TITLE',
        path: '/inventory/purchase-invoices',
        description: 'INVENTORY.MATCHING.INFO.RELATED_INVOICES',
      },
    ],
    businessProcess: 'INVENTORY.MATCHING.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.MATCHING.INFO.TIP_1',
      'INVENTORY.MATCHING.INFO.TIP_2',
    ],
  },
  'inventory-payment-vouchers': {
    title: 'INVENTORY.PAYMENT_VOUCHERS.TITLE',
    description: 'INVENTORY.PAYMENT_VOUCHERS.INFO.DESCRIPTION',
    usage: [
      'INVENTORY.PAYMENT_VOUCHERS.INFO.USAGE_1',
      'INVENTORY.PAYMENT_VOUCHERS.INFO.USAGE_2',
      'INVENTORY.PAYMENT_VOUCHERS.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.PURCHASE_INVOICES.TITLE',
        path: '/inventory/purchase-invoices',
        description: 'INVENTORY.PAYMENT_VOUCHERS.INFO.RELATED_INVOICES',
      },
      {
        name: 'INVENTORY.SUPPLIER_PAYMENTS.TITLE',
        path: '/inventory/supplier-payments',
        description: 'INVENTORY.PAYMENT_VOUCHERS.INFO.RELATED_PAYMENTS',
      },
    ],
    businessProcess: 'INVENTORY.PAYMENT_VOUCHERS.INFO.BUSINESS_PROCESS',
    tips: [
      'INVENTORY.PAYMENT_VOUCHERS.INFO.TIP_1',
      'INVENTORY.PAYMENT_VOUCHERS.INFO.TIP_2',
    ],
  },
  // ========== HR Screens ==========
  'hr-employees': {
    title: 'HR.EMPLOYEES.TITLE',
    description: 'HR.EMPLOYEES.INFO.DESCRIPTION',
    usage: [
      'HR.EMPLOYEES.INFO.USAGE_1',
      'HR.EMPLOYEES.INFO.USAGE_2',
      'HR.EMPLOYEES.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'HR.DEPARTMENTS.TITLE',
        path: '/hr/departments',
        description: 'HR.EMPLOYEES.INFO.RELATED_DEPARTMENTS',
      },
      {
        name: 'HR.PAYROLL.TITLE',
        path: '/hr/payroll',
        description: 'HR.EMPLOYEES.INFO.RELATED_PAYROLL',
      },
      {
        name: 'HR.ATTENDANCE.TITLE',
        path: '/hr/attendance',
        description: 'HR.EMPLOYEES.INFO.RELATED_ATTENDANCE',
      },
    ],
    businessProcess: 'HR.EMPLOYEES.INFO.BUSINESS_PROCESS',
    tips: [
      'HR.EMPLOYEES.INFO.TIP_1',
      'HR.EMPLOYEES.INFO.TIP_2',
    ],
  },
  'hr-departments': {
    title: 'HR.DEPARTMENTS.TITLE',
    description: 'HR.DEPARTMENTS.INFO.DESCRIPTION',
    usage: [
      'HR.DEPARTMENTS.INFO.USAGE_1',
      'HR.DEPARTMENTS.INFO.USAGE_2',
      'HR.DEPARTMENTS.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'HR.EMPLOYEES.TITLE',
        path: '/hr/employees',
        description: 'HR.DEPARTMENTS.INFO.RELATED_EMPLOYEES',
      },
      {
        name: 'HR.POSITIONS.TITLE',
        path: '/hr/positions',
        description: 'HR.DEPARTMENTS.INFO.RELATED_POSITIONS',
      },
    ],
    businessProcess: 'HR.DEPARTMENTS.INFO.BUSINESS_PROCESS',
    tips: [
      'HR.DEPARTMENTS.INFO.TIP_1',
    ],
  },
  'hr-positions': {
    title: 'HR.POSITIONS.TITLE',
    description: 'HR.POSITIONS.INFO.DESCRIPTION',
    usage: [
      'HR.POSITIONS.INFO.USAGE_1',
      'HR.POSITIONS.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'HR.EMPLOYEES.TITLE',
        path: '/hr/employees',
        description: 'HR.POSITIONS.INFO.RELATED_EMPLOYEES',
      },
      {
        name: 'HR.DEPARTMENTS.TITLE',
        path: '/hr/departments',
        description: 'HR.POSITIONS.INFO.RELATED_DEPARTMENTS',
      },
    ],
    businessProcess: 'HR.POSITIONS.INFO.BUSINESS_PROCESS',
    tips: [
      'HR.POSITIONS.INFO.TIP_1',
    ],
  },
  'hr-payroll': {
    title: 'HR.PAYROLL.TITLE',
    description: 'HR.PAYROLL.INFO.DESCRIPTION',
    usage: [
      'HR.PAYROLL.INFO.USAGE_1',
      'HR.PAYROLL.INFO.USAGE_2',
      'HR.PAYROLL.INFO.USAGE_3',
      'HR.PAYROLL.INFO.USAGE_4',
    ],
    relatedScreens: [
      {
        name: 'HR.EMPLOYEES.TITLE',
        path: '/hr/employees',
        description: 'HR.PAYROLL.INFO.RELATED_EMPLOYEES',
      },
      {
        name: 'HR.ATTENDANCE.TITLE',
        path: '/hr/attendance',
        description: 'HR.PAYROLL.INFO.RELATED_ATTENDANCE',
      },
    ],
    businessProcess: 'HR.PAYROLL.INFO.BUSINESS_PROCESS',
    tips: [
      'HR.PAYROLL.INFO.TIP_1',
      'HR.PAYROLL.INFO.TIP_2',
    ],
  },
  'hr-leaves': {
    title: 'HR.LEAVES.TITLE',
    description: 'HR.LEAVES.INFO.DESCRIPTION',
    usage: [
      'HR.LEAVES.INFO.USAGE_1',
      'HR.LEAVES.INFO.USAGE_2',
      'HR.LEAVES.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'HR.EMPLOYEES.TITLE',
        path: '/hr/employees',
        description: 'HR.LEAVES.INFO.RELATED_EMPLOYEES',
      },
      {
        name: 'HR.ATTENDANCE.TITLE',
        path: '/hr/attendance',
        description: 'HR.LEAVES.INFO.RELATED_ATTENDANCE',
      },
    ],
    businessProcess: 'HR.LEAVES.INFO.BUSINESS_PROCESS',
    tips: [
      'HR.LEAVES.INFO.TIP_1',
    ],
  },
  'hr-attendance': {
    title: 'HR.ATTENDANCE.TITLE',
    description: 'HR.ATTENDANCE.INFO.DESCRIPTION',
    usage: [
      'HR.ATTENDANCE.INFO.USAGE_1',
      'HR.ATTENDANCE.INFO.USAGE_2',
      'HR.ATTENDANCE.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'HR.EMPLOYEES.TITLE',
        path: '/hr/employees',
        description: 'HR.ATTENDANCE.INFO.RELATED_EMPLOYEES',
      },
      {
        name: 'HR.PAYROLL.TITLE',
        path: '/hr/payroll',
        description: 'HR.ATTENDANCE.INFO.RELATED_PAYROLL',
      },
    ],
    businessProcess: 'HR.ATTENDANCE.INFO.BUSINESS_PROCESS',
    tips: [
      'HR.ATTENDANCE.INFO.TIP_1',
      'HR.ATTENDANCE.INFO.TIP_2',
    ],
  },
  'hr-work-schedules': {
    title: 'HR.WORK_SCHEDULES.TITLE',
    description: 'HR.WORK_SCHEDULES.INFO.DESCRIPTION',
    usage: [
      'HR.WORK_SCHEDULES.INFO.USAGE_1',
      'HR.WORK_SCHEDULES.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'HR.EMPLOYEES.TITLE',
        path: '/hr/employees',
        description: 'HR.WORK_SCHEDULES.INFO.RELATED_EMPLOYEES',
      },
      {
        name: 'HR.ATTENDANCE.TITLE',
        path: '/hr/attendance',
        description: 'HR.WORK_SCHEDULES.INFO.RELATED_ATTENDANCE',
      },
    ],
    businessProcess: 'HR.WORK_SCHEDULES.INFO.BUSINESS_PROCESS',
    tips: [
      'HR.WORK_SCHEDULES.INFO.TIP_1',
    ],
  },
  // ========== Accounting Screens ==========
  'accounting-chart-of-accounts': {
    title: 'ACCOUNTING.CHART_OF_ACCOUNTS.TITLE',
    description: 'ACCOUNTING.CHART_OF_ACCOUNTS.INFO.DESCRIPTION',
    usage: [
      'ACCOUNTING.CHART_OF_ACCOUNTS.INFO.USAGE_1',
      'ACCOUNTING.CHART_OF_ACCOUNTS.INFO.USAGE_2',
      'ACCOUNTING.CHART_OF_ACCOUNTS.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'ACCOUNTING.JOURNAL_ENTRIES.TITLE',
        path: '/accounting/journal-entries',
        description: 'ACCOUNTING.CHART_OF_ACCOUNTS.INFO.RELATED_JOURNAL',
      },
      {
        name: 'ACCOUNTING.FINANCIAL_REPORTS.TITLE',
        path: '/accounting/financial-reports',
        description: 'ACCOUNTING.CHART_OF_ACCOUNTS.INFO.RELATED_REPORTS',
      },
    ],
    businessProcess: 'ACCOUNTING.CHART_OF_ACCOUNTS.INFO.BUSINESS_PROCESS',
    tips: [
      'ACCOUNTING.CHART_OF_ACCOUNTS.INFO.TIP_1',
    ],
  },
  'accounting-cost-centers': {
    title: 'ACCOUNTING.COST_CENTERS.TITLE',
    description: 'ACCOUNTING.COST_CENTERS.INFO.DESCRIPTION',
    usage: [
      'ACCOUNTING.COST_CENTERS.INFO.USAGE_1',
      'ACCOUNTING.COST_CENTERS.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'ACCOUNTING.JOURNAL_ENTRIES.TITLE',
        path: '/accounting/journal-entries',
        description: 'ACCOUNTING.COST_CENTERS.INFO.RELATED_JOURNAL',
      },
    ],
    businessProcess: 'ACCOUNTING.COST_CENTERS.INFO.BUSINESS_PROCESS',
    tips: [
      'ACCOUNTING.COST_CENTERS.INFO.TIP_1',
    ],
  },
  'accounting-clearing-accounts': {
    title: 'ACCOUNTING.CLEARING_ACCOUNTS.TITLE',
    description: 'ACCOUNTING.CLEARING_ACCOUNTS.INFO.DESCRIPTION',
    usage: [
      'ACCOUNTING.CLEARING_ACCOUNTS.INFO.USAGE_1',
      'ACCOUNTING.CLEARING_ACCOUNTS.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'ACCOUNTING.CHART_OF_ACCOUNTS.TITLE',
        path: '/accounting/chart-of-accounts',
        description: 'ACCOUNTING.CLEARING_ACCOUNTS.INFO.RELATED_CHART',
      },
    ],
    businessProcess: 'ACCOUNTING.CLEARING_ACCOUNTS.INFO.BUSINESS_PROCESS',
    tips: [
      'ACCOUNTING.CLEARING_ACCOUNTS.INFO.TIP_1',
    ],
  },
  'accounting-journal-entries': {
    title: 'ACCOUNTING.JOURNAL_ENTRIES.TITLE',
    description: 'ACCOUNTING.JOURNAL_ENTRIES.INFO.DESCRIPTION',
    usage: [
      'ACCOUNTING.JOURNAL_ENTRIES.INFO.USAGE_1',
      'ACCOUNTING.JOURNAL_ENTRIES.INFO.USAGE_2',
      'ACCOUNTING.JOURNAL_ENTRIES.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'ACCOUNTING.CHART_OF_ACCOUNTS.TITLE',
        path: '/accounting/chart-of-accounts',
        description: 'ACCOUNTING.JOURNAL_ENTRIES.INFO.RELATED_CHART',
      },
      {
        name: 'ACCOUNTING.FINANCIAL_REPORTS.TITLE',
        path: '/accounting/financial-reports',
        description: 'ACCOUNTING.JOURNAL_ENTRIES.INFO.RELATED_REPORTS',
      },
    ],
    businessProcess: 'ACCOUNTING.JOURNAL_ENTRIES.INFO.BUSINESS_PROCESS',
    tips: [
      'ACCOUNTING.JOURNAL_ENTRIES.INFO.TIP_1',
      'ACCOUNTING.JOURNAL_ENTRIES.INFO.TIP_2',
    ],
  },
  'accounting-financial-reports': {
    title: 'ACCOUNTING.FINANCIAL_REPORTS.TITLE',
    description: 'ACCOUNTING.FINANCIAL_REPORTS.INFO.DESCRIPTION',
    usage: [
      'ACCOUNTING.FINANCIAL_REPORTS.INFO.USAGE_1',
      'ACCOUNTING.FINANCIAL_REPORTS.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'ACCOUNTING.JOURNAL_ENTRIES.TITLE',
        path: '/accounting/journal-entries',
        description: 'ACCOUNTING.FINANCIAL_REPORTS.INFO.RELATED_JOURNAL',
      },
      {
        name: 'ACCOUNTING.FINANCIAL_KPIS.TITLE',
        path: '/accounting/financial-kpis',
        description: 'ACCOUNTING.FINANCIAL_REPORTS.INFO.RELATED_KPIS',
      },
    ],
    businessProcess: 'ACCOUNTING.FINANCIAL_REPORTS.INFO.BUSINESS_PROCESS',
    tips: [
      'ACCOUNTING.FINANCIAL_REPORTS.INFO.TIP_1',
    ],
  },
  'accounting-financial-kpis': {
    title: 'ACCOUNTING.FINANCIAL_KPIS.TITLE',
    description: 'ACCOUNTING.FINANCIAL_KPIS.INFO.DESCRIPTION',
    usage: [
      'ACCOUNTING.FINANCIAL_KPIS.INFO.USAGE_1',
      'ACCOUNTING.FINANCIAL_KPIS.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'ACCOUNTING.FINANCIAL_REPORTS.TITLE',
        path: '/accounting/financial-reports',
        description: 'ACCOUNTING.FINANCIAL_KPIS.INFO.RELATED_REPORTS',
      },
    ],
    businessProcess: 'ACCOUNTING.FINANCIAL_KPIS.INFO.BUSINESS_PROCESS',
    tips: [
      'ACCOUNTING.FINANCIAL_KPIS.INFO.TIP_1',
    ],
  },
  // ========== Assets Screens ==========
  'assets-registry': {
    title: 'ASSETS.REGISTRY.TITLE',
    description: 'ASSETS.REGISTRY.INFO.DESCRIPTION',
    usage: [
      'ASSETS.REGISTRY.INFO.USAGE_1',
      'ASSETS.REGISTRY.INFO.USAGE_2',
      'ASSETS.REGISTRY.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'ASSETS.DEPRECIATION.TITLE',
        path: '/assets/depreciation',
        description: 'ASSETS.REGISTRY.INFO.RELATED_DEPRECIATION',
      },
    ],
    businessProcess: 'ASSETS.REGISTRY.INFO.BUSINESS_PROCESS',
    tips: [
      'ASSETS.REGISTRY.INFO.TIP_1',
    ],
  },
  'assets-stations': {
    title: 'ASSETS.STATIONS.TITLE',
    description: 'ASSETS.STATIONS.INFO.DESCRIPTION',
    usage: [
      'ASSETS.STATIONS.INFO.USAGE_1',
      'ASSETS.STATIONS.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'ASSETS.WORK_ORDERS.TITLE',
        path: '/assets/work-orders',
        description: 'ASSETS.STATIONS.INFO.RELATED_WORK_ORDERS',
      },
    ],
    businessProcess: 'ASSETS.STATIONS.INFO.BUSINESS_PROCESS',
    tips: [
      'ASSETS.STATIONS.INFO.TIP_1',
    ],
  },
  'assets-work-orders': {
    title: 'ASSETS.WORK_ORDERS.TITLE',
    description: 'ASSETS.WORK_ORDERS.INFO.DESCRIPTION',
    usage: [
      'ASSETS.WORK_ORDERS.INFO.USAGE_1',
      'ASSETS.WORK_ORDERS.INFO.USAGE_2',
      'ASSETS.WORK_ORDERS.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'ASSETS.MAINTENANCE_REQUESTS.TITLE',
        path: '/assets/maintenance/requests',
        description: 'ASSETS.WORK_ORDERS.INFO.RELATED_REQUESTS',
      },
      {
        name: 'ASSETS.TECHNICIANS.TITLE',
        path: '/assets/technicians',
        description: 'ASSETS.WORK_ORDERS.INFO.RELATED_TECHNICIANS',
      },
    ],
    businessProcess: 'ASSETS.WORK_ORDERS.INFO.BUSINESS_PROCESS',
    tips: [
      'ASSETS.WORK_ORDERS.INFO.TIP_1',
    ],
  },
  'assets-maintenance-requests': {
    title: 'ASSETS.MAINTENANCE_REQUESTS.TITLE',
    description: 'ASSETS.MAINTENANCE_REQUESTS.INFO.DESCRIPTION',
    usage: [
      'ASSETS.MAINTENANCE_REQUESTS.INFO.USAGE_1',
      'ASSETS.MAINTENANCE_REQUESTS.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'ASSETS.WORK_ORDERS.TITLE',
        path: '/assets/work-orders',
        description: 'ASSETS.MAINTENANCE_REQUESTS.INFO.RELATED_WORK_ORDERS',
      },
    ],
    businessProcess: 'ASSETS.MAINTENANCE_REQUESTS.INFO.BUSINESS_PROCESS',
    tips: [
      'ASSETS.MAINTENANCE_REQUESTS.INFO.TIP_1',
    ],
  },
  'assets-maintenance-plans': {
    title: 'ASSETS.MAINTENANCE_PLANS.TITLE',
    description: 'ASSETS.MAINTENANCE_PLANS.INFO.DESCRIPTION',
    usage: [
      'ASSETS.MAINTENANCE_PLANS.INFO.USAGE_1',
      'ASSETS.MAINTENANCE_PLANS.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'ASSETS.WORK_ORDERS.TITLE',
        path: '/assets/work-orders',
        description: 'ASSETS.MAINTENANCE_PLANS.INFO.RELATED_WORK_ORDERS',
      },
    ],
    businessProcess: 'ASSETS.MAINTENANCE_PLANS.INFO.BUSINESS_PROCESS',
    tips: [
      'ASSETS.MAINTENANCE_PLANS.INFO.TIP_1',
    ],
  },
  'assets-technicians': {
    title: 'ASSETS.TECHNICIANS.TITLE',
    description: 'ASSETS.TECHNICIANS.INFO.DESCRIPTION',
    usage: [
      'ASSETS.TECHNICIANS.INFO.USAGE_1',
      'ASSETS.TECHNICIANS.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'ASSETS.WORK_ORDERS.TITLE',
        path: '/assets/work-orders',
        description: 'ASSETS.TECHNICIANS.INFO.RELATED_WORK_ORDERS',
      },
    ],
    businessProcess: 'ASSETS.TECHNICIANS.INFO.BUSINESS_PROCESS',
    tips: [
      'ASSETS.TECHNICIANS.INFO.TIP_1',
    ],
  },
  'assets-contractors': {
    title: 'ASSETS.CONTRACTORS.TITLE',
    description: 'ASSETS.CONTRACTORS.INFO.DESCRIPTION',
    usage: [
      'ASSETS.CONTRACTORS.INFO.USAGE_1',
      'ASSETS.CONTRACTORS.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'ASSETS.WORK_ORDERS.TITLE',
        path: '/assets/work-orders',
        description: 'ASSETS.CONTRACTORS.INFO.RELATED_WORK_ORDERS',
      },
    ],
    businessProcess: 'ASSETS.CONTRACTORS.INFO.BUSINESS_PROCESS',
    tips: [
      'ASSETS.CONTRACTORS.INFO.TIP_1',
    ],
  },
  'assets-depreciation': {
    title: 'ASSETS.DEPRECIATION.TITLE',
    description: 'ASSETS.DEPRECIATION.INFO.DESCRIPTION',
    usage: [
      'ASSETS.DEPRECIATION.INFO.USAGE_1',
      'ASSETS.DEPRECIATION.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'ASSETS.REGISTRY.TITLE',
        path: '/assets/accounting',
        description: 'ASSETS.DEPRECIATION.INFO.RELATED_REGISTRY',
      },
    ],
    businessProcess: 'ASSETS.DEPRECIATION.INFO.BUSINESS_PROCESS',
    tips: [
      'ASSETS.DEPRECIATION.INFO.TIP_1',
    ],
  },
  'assets-distribution-boxes': {
    title: 'ASSETS.DISTRIBUTION_BOXES.TITLE',
    description: 'ASSETS.DISTRIBUTION_BOXES.INFO.DESCRIPTION',
    usage: [
      'ASSETS.DISTRIBUTION_BOXES.INFO.USAGE_1',
      'ASSETS.DISTRIBUTION_BOXES.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'ASSETS.STATIONS.TITLE',
        path: '/assets',
        description: 'ASSETS.DISTRIBUTION_BOXES.INFO.RELATED_STATIONS',
      },
    ],
    businessProcess: 'ASSETS.DISTRIBUTION_BOXES.INFO.BUSINESS_PROCESS',
    tips: [
      'ASSETS.DISTRIBUTION_BOXES.INFO.TIP_1',
    ],
  },
  'assets-migration-plans': {
    title: 'ASSETS.MIGRATION_PLANS.TITLE',
    description: 'ASSETS.MIGRATION_PLANS.INFO.DESCRIPTION',
    usage: [
      'ASSETS.MIGRATION_PLANS.INFO.USAGE_1',
      'ASSETS.MIGRATION_PLANS.INFO.USAGE_2',
    ],
    relatedScreens: [],
    businessProcess: 'ASSETS.MIGRATION_PLANS.INFO.BUSINESS_PROCESS',
    tips: [
      'ASSETS.MIGRATION_PLANS.INFO.TIP_1',
    ],
  },
  // ========== Field Operations Screens ==========
  'field-operations': {
    title: 'FIELD.OPERATIONS.TITLE',
    description: 'FIELD.OPERATIONS.INFO.DESCRIPTION',
    usage: [
      'FIELD.OPERATIONS.INFO.USAGE_1',
      'FIELD.OPERATIONS.INFO.USAGE_2',
      'FIELD.OPERATIONS.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'FIELD.TEAMS.TITLE',
        path: '/field/teams',
        description: 'FIELD.OPERATIONS.INFO.RELATED_TEAMS',
      },
      {
        name: 'FIELD.WORKERS.TITLE',
        path: '/field/workers',
        description: 'FIELD.OPERATIONS.INFO.RELATED_WORKERS',
      },
    ],
    businessProcess: 'FIELD.OPERATIONS.INFO.BUSINESS_PROCESS',
    tips: [
      'FIELD.OPERATIONS.INFO.TIP_1',
    ],
  },
  'field-teams': {
    title: 'FIELD.TEAMS.TITLE',
    description: 'FIELD.TEAMS.INFO.DESCRIPTION',
    usage: [
      'FIELD.TEAMS.INFO.USAGE_1',
      'FIELD.TEAMS.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'FIELD.OPERATIONS.TITLE',
        path: '/field/operations',
        description: 'FIELD.TEAMS.INFO.RELATED_OPERATIONS',
      },
      {
        name: 'FIELD.WORKERS.TITLE',
        path: '/field/workers',
        description: 'FIELD.TEAMS.INFO.RELATED_WORKERS',
      },
    ],
    businessProcess: 'FIELD.TEAMS.INFO.BUSINESS_PROCESS',
    tips: [
      'FIELD.TEAMS.INFO.TIP_1',
    ],
  },
  'field-workers': {
    title: 'FIELD.WORKERS.TITLE',
    description: 'FIELD.WORKERS.INFO.DESCRIPTION',
    usage: [
      'FIELD.WORKERS.INFO.USAGE_1',
      'FIELD.WORKERS.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'FIELD.TEAMS.TITLE',
        path: '/field/teams',
        description: 'FIELD.WORKERS.INFO.RELATED_TEAMS',
      },
      {
        name: 'FIELD.OPERATIONS.TITLE',
        path: '/field/operations',
        description: 'FIELD.WORKERS.INFO.RELATED_OPERATIONS',
      },
    ],
    businessProcess: 'FIELD.WORKERS.INFO.BUSINESS_PROCESS',
    tips: [
      'FIELD.WORKERS.INFO.TIP_1',
    ],
  },
  'field-material-requests': {
    title: 'FIELD.MATERIAL_REQUESTS.TITLE',
    description: 'FIELD.MATERIAL_REQUESTS.INFO.DESCRIPTION',
    usage: [
      'FIELD.MATERIAL_REQUESTS.INFO.USAGE_1',
      'FIELD.MATERIAL_REQUESTS.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'INVENTORY.ITEMS.TITLE',
        path: '/inventory/items',
        description: 'FIELD.MATERIAL_REQUESTS.INFO.RELATED_ITEMS',
      },
    ],
    businessProcess: 'FIELD.MATERIAL_REQUESTS.INFO.BUSINESS_PROCESS',
    tips: [
      'FIELD.MATERIAL_REQUESTS.INFO.TIP_1',
    ],
  },
  'field-equipment': {
    title: 'FIELD.EQUIPMENT.TITLE',
    description: 'FIELD.EQUIPMENT.INFO.DESCRIPTION',
    usage: [
      'FIELD.EQUIPMENT.INFO.USAGE_1',
      'FIELD.EQUIPMENT.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'FIELD.OPERATIONS.TITLE',
        path: '/field/operations',
        description: 'FIELD.EQUIPMENT.INFO.RELATED_OPERATIONS',
      },
    ],
    businessProcess: 'FIELD.EQUIPMENT.INFO.BUSINESS_PROCESS',
    tips: [
      'FIELD.EQUIPMENT.INFO.TIP_1',
    ],
  },
  'field-inspections': {
    title: 'FIELD.INSPECTIONS.TITLE',
    description: 'FIELD.INSPECTIONS.INFO.DESCRIPTION',
    usage: [
      'FIELD.INSPECTIONS.INFO.USAGE_1',
      'FIELD.INSPECTIONS.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'FIELD.OPERATIONS.TITLE',
        path: '/field/operations',
        description: 'FIELD.INSPECTIONS.INFO.RELATED_OPERATIONS',
      },
    ],
    businessProcess: 'FIELD.INSPECTIONS.INFO.BUSINESS_PROCESS',
    tips: [
      'FIELD.INSPECTIONS.INFO.TIP_1',
    ],
  },
  // ========== Billing Screens ==========
  'billing-subscriptions': {
    title: 'BILLING.NEW_SUBSCRIPTION',
    description: 'BILLING.SUBSCRIPTIONS.INFO.DESCRIPTION',
    usage: [
      'BILLING.SUBSCRIPTIONS.INFO.USAGE_1',
      'BILLING.SUBSCRIPTIONS.INFO.USAGE_2',
      'BILLING.SUBSCRIPTIONS.INFO.USAGE_3',
    ],
    relatedScreens: [
      {
        name: 'BILLING.CUSTOMER_MANAGEMENT',
        path: '/billing/customers',
        description: 'BILLING.SUBSCRIPTIONS.INFO.RELATED_CUSTOMERS',
      },
      {
        name: 'BILLING.INVOICES',
        path: '/billing/invoices',
        description: 'BILLING.SUBSCRIPTIONS.INFO.RELATED_INVOICES',
      },
    ],
    businessProcess: 'BILLING.SUBSCRIPTIONS.INFO.BUSINESS_PROCESS',
    tips: [
      'BILLING.SUBSCRIPTIONS.INFO.TIP_1',
    ],
  },
  'billing-invoices': {
    title: 'BILLING.INVOICES',
    description: 'BILLING.INVOICES_INFO.DESCRIPTION',
    usage: [
      'BILLING.INVOICES_INFO.USAGE_1',
      'BILLING.INVOICES_INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'BILLING.CUSTOMER_MANAGEMENT',
        path: '/billing/customers',
        description: 'BILLING.INVOICES_INFO.RELATED_CUSTOMERS',
      },
    ],
    businessProcess: 'BILLING.INVOICES_INFO.BUSINESS_PROCESS',
    tips: [
      'BILLING.INVOICES_INFO.TIP_1',
    ],
  },
  'billing-subsidies': {
    title: 'BILLING.SUBSIDIES',
    description: 'BILLING.SUBSIDIES_INFO.DESCRIPTION',
    usage: [
      'BILLING.SUBSIDIES_INFO.USAGE_1',
      'BILLING.SUBSIDIES_INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'BILLING.CUSTOMER_MANAGEMENT',
        path: '/billing/customers',
        description: 'BILLING.SUBSIDIES_INFO.RELATED_CUSTOMERS',
      },
    ],
    businessProcess: 'BILLING.SUBSIDIES_INFO.BUSINESS_PROCESS',
    tips: [
      'BILLING.SUBSIDIES_INFO.TIP_1',
    ],
  },
  // ========== Projects Screens ==========
  'projects-dashboard': {
    title: 'SIDEBAR.PROJECT_DASHBOARD',
    description: 'PROJECTS.DASHBOARD.INFO.DESCRIPTION',
    usage: [
      'PROJECTS.DASHBOARD.INFO.USAGE_1',
      'PROJECTS.DASHBOARD.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'PROJECTS.WBS.TITLE',
        path: '/projects/wbs',
        description: 'PROJECTS.DASHBOARD.INFO.RELATED_WBS',
      },
      {
        name: 'SIDEBAR.GANTT_CHART',
        path: '/projects/gantt',
        description: 'PROJECTS.DASHBOARD.INFO.RELATED_GANTT',
      },
    ],
    businessProcess: 'PROJECTS.DASHBOARD.INFO.BUSINESS_PROCESS',
    tips: [
      'PROJECTS.DASHBOARD.INFO.TIP_1',
    ],
  },
  'projects-gantt': {
    title: 'SIDEBAR.GANTT_CHART',
    description: 'PROJECTS.GANTT.INFO.DESCRIPTION',
    usage: [
      'PROJECTS.GANTT.INFO.USAGE_1',
      'PROJECTS.GANTT.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'PROJECTS.WBS.TITLE',
        path: '/projects/wbs',
        description: 'PROJECTS.GANTT.INFO.RELATED_WBS',
      },
      {
        name: 'SIDEBAR.PROJECT_DASHBOARD',
        path: '/projects/dashboard',
        description: 'PROJECTS.GANTT.INFO.RELATED_DASHBOARD',
      },
    ],
    businessProcess: 'PROJECTS.GANTT.INFO.BUSINESS_PROCESS',
    tips: [
      'PROJECTS.GANTT.INFO.TIP_1',
    ],
  },
  // ========== Admin Screens ==========
  'admin-users': {
    title: 'ADMIN.USERS.TITLE',
    description: 'ADMIN.USERS.INFO.DESCRIPTION',
    usage: [
      'ADMIN.USERS.INFO.USAGE_1',
      'ADMIN.USERS.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'ADMIN.ROLES.TITLE',
        path: '/admin/roles',
        description: 'ADMIN.USERS.INFO.RELATED_ROLES',
      },
    ],
    businessProcess: 'ADMIN.USERS.INFO.BUSINESS_PROCESS',
    tips: [
      'ADMIN.USERS.INFO.TIP_1',
    ],
  },
  'admin-roles': {
    title: 'ADMIN.ROLES.TITLE',
    description: 'ADMIN.ROLES.INFO.DESCRIPTION',
    usage: [
      'ADMIN.ROLES.INFO.USAGE_1',
      'ADMIN.ROLES.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'ADMIN.PERMISSIONS.TITLE',
        path: '/admin/permissions',
        description: 'ADMIN.ROLES.INFO.RELATED_PERMISSIONS',
      },
    ],
    businessProcess: 'ADMIN.ROLES.INFO.BUSINESS_PROCESS',
    tips: [
      'ADMIN.ROLES.INFO.TIP_1',
    ],
  },
  'admin-permissions': {
    title: 'ADMIN.PERMISSIONS.TITLE',
    description: 'ADMIN.PERMISSIONS.INFO.DESCRIPTION',
    usage: [
      'ADMIN.PERMISSIONS.INFO.USAGE_1',
      'ADMIN.PERMISSIONS.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'ADMIN.ROLES.TITLE',
        path: '/admin/roles',
        description: 'ADMIN.PERMISSIONS.INFO.RELATED_ROLES',
      },
    ],
    businessProcess: 'ADMIN.PERMISSIONS.INFO.BUSINESS_PROCESS',
    tips: [
      'ADMIN.PERMISSIONS.INFO.TIP_1',
    ],
  },
  // ========== Organization Screens ==========
  'organization-business': {
    title: 'ORGANIZATION.BUSINESS.TITLE',
    description: 'ORGANIZATION.BUSINESS.INFO.DESCRIPTION',
    usage: [
      'ORGANIZATION.BUSINESS.INFO.USAGE_1',
      'ORGANIZATION.BUSINESS.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'ORGANIZATION.STATIONS.TITLE',
        path: '/organization/stations',
        description: 'ORGANIZATION.BUSINESS.INFO.RELATED_STATIONS',
      },
    ],
    businessProcess: 'ORGANIZATION.BUSINESS.INFO.BUSINESS_PROCESS',
    tips: [
      'ORGANIZATION.BUSINESS.INFO.TIP_1',
    ],
  },
  'organization-stations': {
    title: 'ORGANIZATION.STATIONS.TITLE',
    description: 'ORGANIZATION.STATIONS.INFO.DESCRIPTION',
    usage: [
      'ORGANIZATION.STATIONS.INFO.USAGE_1',
      'ORGANIZATION.STATIONS.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'ORGANIZATION.TREE.TITLE',
        path: '/organization/tree',
        description: 'ORGANIZATION.STATIONS.INFO.RELATED_TREE',
      },
    ],
    businessProcess: 'ORGANIZATION.STATIONS.INFO.BUSINESS_PROCESS',
    tips: [
      'ORGANIZATION.STATIONS.INFO.TIP_1',
    ],
  },
  'organization-tree': {
    title: 'ORGANIZATION.TREE.TITLE',
    description: 'ORGANIZATION.TREE.INFO.DESCRIPTION',
    usage: [
      'ORGANIZATION.TREE.INFO.USAGE_1',
      'ORGANIZATION.TREE.INFO.USAGE_2',
    ],
    relatedScreens: [
      {
        name: 'ORGANIZATION.STATIONS.TITLE',
        path: '/organization/stations',
        description: 'ORGANIZATION.TREE.INFO.RELATED_STATIONS',
      },
    ],
    businessProcess: 'ORGANIZATION.TREE.INFO.BUSINESS_PROCESS',
    tips: [
      'ORGANIZATION.TREE.INFO.TIP_1',
    ],
  },
};

