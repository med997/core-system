import { Component, Input, OnInit, OnChanges, SimpleChanges, inject, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ScreenInfoDialogComponent } from '../screen-info-dialog/screen-info-dialog.component';
import { BaseTableConfig, FilterConfig, ColumnConfig, ActionConfig } from './base-table.types';

@Component({
  selector: 'app-base-table',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    Select,
    DatePickerModule,
    CardModule,
    TagModule,
    TooltipModule,
    ToastModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService],
  templateUrl: './base-table.component.html',
  styleUrls: ['./base-table.component.scss'],
})
export class BaseTableComponent<T = any> implements OnInit, OnChanges {
  @Input() config!: BaseTableConfig<T>;
  @Output() actionClick = new EventEmitter<{ action: ActionConfig; row: T }>();
  @Output() rowClick = new EventEmitter<T>();

  translate = inject(TranslateService);
  private messageService = inject(MessageService);
  private cdr = inject(ChangeDetectorRef);

  items: T[] = [];
  loading = false;
  totalRecords = 0;
  first = 0;
  rows = 10;

  // Filter state (public for external access)
  filterValues: { [key: string]: any } = {};
  dateRangeValues: { [key: string]: { from?: Date; to?: Date } } = {};

  ngOnInit() {
    if (this.config) {
      this.rows = this.config.pagination.rows;
      this.initializeFilters();
      this.loadData();
    } else {
      console.warn('BaseTableComponent: config is required');
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['config'] && this.config) {
      this.rows = this.config.pagination.rows;
      this.initializeFilters();
      this.first = 0; // Reset pagination when config changes
      this.loadData();
    }
  }

  initializeFilters() {
    if (!this.config?.filters) return;
    
    this.config.filters.forEach(filter => {
      if (filter.type === 'daterange') {
        this.dateRangeValues[filter.field] = {};
      } else {
        this.filterValues[filter.field] = null;
      }
    });
  }

  async loadData(event?: any) {
    if (event) {
      this.first = event.first;
      this.rows = event.rows;
    }

    this.loading = true;
    try {
      // Build query parameters
      const params: any = {
        page: Math.floor(this.first / this.rows) + 1,
        limit: this.rows,
      };

      // Add filter values
      Object.keys(this.filterValues).forEach(key => {
        const value = this.filterValues[key];
        if (value !== null && value !== undefined && value !== '') {
          params[key] = value;
        }
      });

      // Add date range values
      Object.keys(this.dateRangeValues).forEach(key => {
        const range = this.dateRangeValues[key];
        if (range?.from) {
          params[`${key}From`] = range.from;
        }
        if (range?.to) {
          params[`${key}To`] = range.to;
        }
      });

      // Call API query
      const result: any = await this.config.apiQuery(params);
      
      // Handle different response formats
      if (result && typeof result === 'object') {
        if ('items' in result) {
          this.items = result.items || [];
          this.totalRecords = result.total || 0;
        } else if ('data' in result) {
          this.items = result.data || [];
          this.totalRecords = result.total || 0;
        } else if ('entries' in result) {
          this.items = result.entries || [];
          this.totalRecords = result.total || 0;
        } else if (Array.isArray(result)) {
          this.items = result;
          this.totalRecords = result.length;
        } else {
          this.items = [];
          this.totalRecords = 0;
        }
      } else {
        this.items = [];
        this.totalRecords = 0;
      }
    } catch (error: any) {
      console.error('Error loading data:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: error.message || this.translate.instant('COMMON.TABLE.LOAD_ERROR'),
      });
      this.items = [];
      this.totalRecords = 0;
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onFilter() {
    this.first = 0;
    this.loadData();
  }

  clearFilters() {
    this.initializeFilters();
    this.first = 0;
    this.loadData();
  }

  onActionClick(action: ActionConfig, row: T) {
    if (action.disabled && action.disabled(row)) {
      return;
    }
    this.actionClick.emit({ action, row });
    action.handler(row);
  }

  onRowClickHandler(row: T) {
    this.rowClick.emit(row);
  }

  getCellValue(row: any, column: ColumnConfig): any {
    const value = this.getNestedValue(row, column.field);
    
    if (column.format) {
      return column.format(value);
    }
    
    if (column.type === 'date' && value) {
      return new Date(value);
    }
    
    return value;
  }

  getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, prop) => current?.[prop], obj);
  }

  getTagSeverity(value: any, column: ColumnConfig, row?: any): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    if (column.tagSeverity) {
      return column.tagSeverity(value, row || {});
    }
    
    if (column.type === 'tag' || column.type === 'boolean') {
      if (typeof value === 'boolean') {
        if (column.field === 'isActive') {
          return value ? 'success' : 'danger';
        }
        if (column.field === 'isAvailable') {
          return value ? 'success' : 'warn';
        }
        return value ? 'success' : 'danger';
      }
    }
    return 'info';
  }

  getTagValue(value: any, column: ColumnConfig, row?: any): string {
    if (column.tagValueKey) {
      return column.tagValueKey(value, row || {});
    }
    
    if (column.type === 'boolean') {
      return value ? 'COMMON.YES' : 'COMMON.NO';
    }
    if (column.field === 'isActive') {
      // Try to determine the module from the header translation key
      const headerKey = column.header || '';
      if (headerKey.includes('TEAMS')) {
        return value ? 'FIELD.TEAMS.ACTIVE' : 'FIELD.TEAMS.INACTIVE';
      } else if (headerKey.includes('WORKERS')) {
        return value ? 'FIELD.WORKERS.ACTIVE' : 'FIELD.WORKERS.INACTIVE';
      }
      // Default fallback
      return value ? 'COMMON.ACTIVE' : 'COMMON.INACTIVE';
    }
    if (column.field === 'isAvailable') {
      return value ? 'FIELD.WORKERS.AVAILABLE' : 'FIELD.WORKERS.NOT_AVAILABLE';
    }
    return String(value || '');
  }

  hasActiveFilters(): boolean {
    const hasFilterValues = Object.values(this.filterValues).some(v => v !== null && v !== undefined && v !== '');
    const hasDateRanges = Object.values(this.dateRangeValues).some(r => r?.from || r?.to);
    return hasFilterValues || hasDateRanges;
  }

  // Public method to reload data (useful after mutations)
  reload() {
    this.first = 0; // Reset to first page
    this.loadData();
  }

  // Public method to reset filters and reload
  reset() {
    this.clearFilters();
  }
}

