export type ColumnType = 'text' | 'number' | 'date' | 'tag' | 'boolean' | 'custom';
export type FilterType = 'text' | 'select' | 'date' | 'daterange' | 'number';
export type ActionType = 'view' | 'edit' | 'delete' | 'custom';
export type SeverityType = 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null;

export interface FilterOption {
  label: string; // Translation key
  value: any;
}

export interface ColumnConfig {
  field: string;
  header: string; // Translation key
  type: ColumnType;
  sortable?: boolean;
  width?: string;
  template?: (row: any, field: string) => string; // Optional custom template function
  format?: (value: any) => string; // Optional formatting function
  align?: 'left' | 'right' | 'center';
  tagValueKey?: (value: any, row: any) => string; // For tag type - function to get translation key
  tagSeverity?: (value: any, row: any) => 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null; // For tag type - function to get severity
}

export interface FilterConfig {
  field: string; // Maps to API parameter
  type: FilterType;
  label: string; // Translation key
  placeholder?: string; // Translation key
  options?: FilterOption[]; // For select type
  icon?: string;
  gridCols?: number; // Grid column span (default: 1)
  min?: number; // For number type
  max?: number; // For number type
}

export interface ActionConfig {
  type: ActionType;
  icon: string;
  severity: SeverityType;
  tooltip: string; // Translation key
  handler: (row: any) => void;
  visible?: (row: any) => boolean;
  disabled?: (row: any) => boolean;
}

export interface AddButtonConfig {
  label: string; // Translation key
  handler: () => void;
}

export interface HeaderConfig {
  icon: string;
  title: string; // Translation key
  subtitle?: string; // Translation key
  addButton?: AddButtonConfig;
  screenInfo?: any; // Screen info for screen-info-dialog
}

export interface PaginationConfig {
  rows: number;
  rowsPerPageOptions: number[];
}

export interface BaseTableConfig<T = any> {
  columns: ColumnConfig[];
  filters: FilterConfig[];
  actions: ActionConfig[];
  header: HeaderConfig;
  apiQuery: (params: any) => Promise<{ items: T[]; total: number }>;
  pagination: PaginationConfig;
  emptyMessage?: string; // Translation key
  globalFilterFields?: string[]; // For client-side filtering (optional)
  hideHeader?: boolean; // Option to hide the header (useful when header is rendered manually before KPI cards)
}

