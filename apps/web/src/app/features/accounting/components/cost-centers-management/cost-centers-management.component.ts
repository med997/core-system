import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TreeModule } from 'primeng/tree';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { TabsModule } from 'primeng/tabs';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { OrganizationService } from '../../../../core/organization/organization.service';
import { ContextService } from '../../../../core/services/context.service';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { BaseTableComponent, BaseTableConfig } from '../../../../shared/components/base-table';

interface CostCenterNode {
  key: string;
  label: string;
  data: any;
  children?: CostCenterNode[];
  expanded?: boolean;
}

@Component({
  selector: 'app-cost-centers-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    DialogModule,
    TreeModule,
    ToastModule,
    CardModule,
    TabsModule,
    InputTextModule,
    TextareaModule,
    TranslateModule,
    ScreenInfoDialogComponent,
    BaseTableComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-6">
      <p-toast></p-toast>

      <p-tabs value="0">
        <p-tablist>
          <p-tab value="0">{{ 'ACCOUNTING.COST_CENTERS.TREE_VIEW' | translate }}</p-tab>
          <p-tab value="1">{{ 'ACCOUNTING.COST_CENTERS.LIST_VIEW' | translate }}</p-tab>
        </p-tablist>
        <p-tabpanels>
          <!-- Tree View -->
          <p-tabpanel value="0">
            <p-card>
            <div class="mb-4 flex justify-end">
              <p-button
                [label]="'ACCOUNTING.COST_CENTERS.EXPAND_ALL' | translate"
                icon="pi pi-chevron-down"
                (click)="expandAll()"
                [text]="true"
                styleClass="p-button-sm"
              ></p-button>
              <p-button
                [label]="'ACCOUNTING.COST_CENTERS.COLLAPSE_ALL' | translate"
                icon="pi pi-chevron-up"
                (click)="collapseAll()"
                [text]="true"
                styleClass="p-button-sm"
              ></p-button>
            </div>

            <p-tree
              [value]="treeNodes || []"
              selectionMode="single"
              [(selection)]="selectedNode"
              (onNodeSelect)="onNodeSelect($event)"
              [style]="{ width: '100%', height: '500px' }"
            >
              <ng-template let-node pTemplate="default">
                <div class="flex items-center justify-between w-full">
                  <div class="flex items-center gap-2">
                    <i [class]="node.children ? 'pi pi-folder' : 'pi pi-tag'" class="text-primary-600"></i>
                    <span class="font-semibold">{{ node.label }}</span>
                    <span class="text-xs text-gray-500 font-mono">({{ node.data.code }})</span>
                  </div>
                  <div class="flex gap-2">
                    <p-button
                      icon="pi pi-pencil"
                      styleClass="p-button-text p-button-sm"
                      (click)="editCostCenter(node.data)"
                      [title]="'ACCOUNTING.COST_CENTERS.EDIT' | translate"
                    ></p-button>
                    <p-button
                      icon="pi pi-plus"
                      styleClass="p-button-text p-button-sm"
                      (click)="addChild(node.data)"
                      [title]="'ACCOUNTING.COST_CENTERS.ADD_CHILD' | translate"
                    ></p-button>
                    <p-button
                      icon="pi pi-trash"
                      styleClass="p-button-text p-button-sm p-button-danger"
                      (click)="deleteCostCenter(node.data)"
                      [title]="'ACCOUNTING.COST_CENTERS.DELETE' | translate"
                    ></p-button>
                  </div>
                </div>
              </ng-template>
            </p-tree>
          </p-card>
          </p-tabpanel>

          <!-- List View -->
          <p-tabpanel value="1">
            <p-card>
            <app-base-table #baseTable [config]="tableConfig"></app-base-table>
          </p-card>
          </p-tabpanel>
        </p-tabpanels>
      </p-tabs>

      <!-- Cost Center Dialog -->
      <p-dialog
        [(visible)]="costCenterDialog"
        [header]="(editingCostCenter ? 'ACCOUNTING.COST_CENTERS.EDIT_COST_CENTER' : 'ACCOUNTING.COST_CENTERS.NEW_COST_CENTER') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '700px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }"
        [draggable]="false"
        [resizable]="false"
      >
        <div class="space-y-4">
          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'ACCOUNTING.COST_CENTERS.CODE' | translate }} *</label>
            <input pInputText [(ngModel)]="costCenterForm.code" class="w-full" required />
          </div>

          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'ACCOUNTING.COST_CENTERS.NAME' | translate }} *</label>
            <input pInputText [(ngModel)]="costCenterForm.name" class="w-full" required />
          </div>

          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'ACCOUNTING.COST_CENTERS.TYPE' | translate }}</label>
            <input pInputText [(ngModel)]="costCenterForm.type" class="w-full" placeholder="department, project, etc." />
          </div>

          <div class="flex flex-col">
            <label class="mb-2 text-sm font-medium">{{ 'ACCOUNTING.COST_CENTERS.PARENT' | translate }}</label>
            <select
              [(ngModel)]="costCenterForm.parentId"
              class="w-full p-inputtext p-component"
              [disabled]="editingCostCenter && editingCostCenter.id === costCenterForm.parentId"
            >
              <option [value]="null">{{ 'ACCOUNTING.COST_CENTERS.NO_PARENT' | translate }}</option>
              <option *ngFor="let cc of (costCenters || [])" [value]="cc.id" [disabled]="cc.id === editingCostCenter?.id">
                {{ cc.code }} - {{ cc.name }}
              </option>
            </select>
          </div>

          <div class="flex items-center">
            <input
              type="checkbox"
              [(ngModel)]="costCenterForm.isActive"
              id="isActive"
              class="w-4 h-4"
            />
            <label for="isActive" class="ml-2 text-sm">{{ 'ACCOUNTING.COST_CENTERS.ACTIVE' | translate }}</label>
          </div>
        </div>

        <ng-template pTemplate="footer">
          <p-button
            [label]="'COMMON.CANCEL' | translate"
            icon="pi pi-times"
            (click)="hideDialog()"
            [text]="true"
          ></p-button>
          <p-button
            [label]="'COMMON.SAVE' | translate"
            icon="pi pi-check"
            (click)="saveCostCenter()"
            [loading]="saving"
          ></p-button>
        </ng-template>
      </p-dialog>
    </div>
  `,
})
export class CostCentersManagementComponent implements OnInit {
  @ViewChild(BaseTableComponent) baseTable!: BaseTableComponent;

  screenInfo = SCREEN_INFO_DATA['accounting-cost-centers'];
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  costCenters: any[] | null = null;
  treeNodes: CostCenterNode[] | null = null;
  selectedNode: CostCenterNode | null = null;
  saving = false;

  tableConfig!: BaseTableConfig;
  businessId: string | null = null;
  branchId: string | null = null;
  private orgService = inject(OrganizationService);
  private contextService = inject(ContextService);

  costCenterDialog = false;
  editingCostCenter: any = null;

  costCenterForm = {
    code: '',
    name: '',
    type: '',
    parentId: null as string | null,
    isActive: true,
  };

  async ngOnInit() {
    // Get business ID from organization service
    this.orgService.getMyBusiness().subscribe({
      next: (business) => {
        if (business?.id) {
          this.businessId = business.id;
          this.branchId = this.contextService.getCurrentBranchId();
          this.loadCostCenters();
        } else {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ERROR'),
            detail: this.translate.instant('ORGANIZATION.NO_BUSINESS'),
          });
        }
      },
      error: (error: any) => {
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('ERROR'),
          detail: error.message || 'Failed to load business',
        });
      },
    });
    
    // Subscribe to context changes
    this.contextService.context$.subscribe(context => {
      this.branchId = context.branch?.id || null;
      if (this.businessId) {
        this.initializeTableConfig();
        this.loadCostCenters();
      }
    });
    
    if (this.businessId) {
      this.initializeTableConfig();
    }
  }

  initializeTableConfig() {
    this.tableConfig = {
      header: {
        icon: 'pi pi-sitemap',
        title: 'ACCOUNTING.COST_CENTERS.TITLE',
        subtitle: '',
        addButton: {
          label: 'ACCOUNTING.COST_CENTERS.NEW_COST_CENTER',
          handler: () => this.openNew(),
        },
        screenInfo: this.screenInfo,
      },
      columns: [
        {
          field: 'code',
          header: 'ACCOUNTING.COST_CENTERS.CODE',
          type: 'text',
          sortable: true,
        },
        {
          field: 'name',
          header: 'ACCOUNTING.COST_CENTERS.NAME',
          type: 'text',
          sortable: true,
        },
        {
          field: 'type',
          header: 'ACCOUNTING.COST_CENTERS.TYPE',
          type: 'text',
          sortable: false,
        },
        {
          field: 'parent',
          header: 'ACCOUNTING.COST_CENTERS.PARENT',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.parent?.name || '-',
        },
        {
          field: 'station',
          header: 'ACCOUNTING.COST_CENTERS.STATION',
          type: 'custom',
          sortable: false,
          template: (row: any) => row.station?.name || '-',
        },
      ],
      filters: [
        {
          field: 'search',
          type: 'text',
          label: 'ACCOUNTING.COST_CENTERS.SEARCH',
          placeholder: 'ACCOUNTING.COST_CENTERS.SEARCH_PLACEHOLDER',
        },
      ],
      actions: [
        {
          type: 'edit',
          icon: 'pi pi-pencil',
          severity: 'warn',
          tooltip: 'ACCOUNTING.COST_CENTERS.EDIT',
          handler: (row: any) => this.editCostCenter(row),
        },
        {
          type: 'delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          tooltip: 'ACCOUNTING.COST_CENTERS.DELETE',
          handler: (row: any) => this.deleteCostCenter(row),
        },
      ],
      apiQuery: async (params: any) => {
        try {
          const result: any = await this.trpc.client.accounting.costCenters.findAll.query({
            businessId: undefined,
            branchId: this.branchId || undefined,
          });
          this.costCenters = Array.isArray(result) ? result : (result?.items || result || []);
          await this.loadTree();
          this.cdr.detectChanges();
          return {
            items: this.costCenters || [],
            total: Array.isArray(result) ? result.length : (result?.total || (this.costCenters?.length || 0)),
          };
        } catch (error: any) {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('ERROR'),
            detail: error.message,
          });
          return { items: [], total: 0 };
        }
      },
      pagination: {
        rows: 20,
        rowsPerPageOptions: [10, 20, 50, 100],
      },
      emptyMessage: 'ACCOUNTING.COST_CENTERS.NO_COST_CENTERS',
    };
    this.cdr.detectChanges();
  }

  async loadCostCenters() {
    try {
      this.costCenters = await this.trpc.client.accounting.costCenters.findAll.query({
        ...(this.branchId ? { branchId: this.branchId } : {}),
      });
      await this.loadTree();
      this.cdr.detectChanges();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    }
  }

  async loadTree() {
    try {
      const tree = await this.trpc.client.accounting.costCenters.getTree.query({});
      this.treeNodes = this.buildTreeNodes(tree);
      this.cdr.detectChanges();
    } catch (error: any) {
      console.error('Failed to load tree:', error);
    }
  }

  buildTreeNodes(costCenters: any[]): CostCenterNode[] {
    return costCenters.map((cc) => ({
      key: cc.id,
      label: cc.name,
      data: cc,
      expanded: false,
      children: cc.children ? this.buildTreeNodes(cc.children) : undefined,
    }));
  }

  expandAll() {
    if (this.treeNodes) {
      this.expandNode(this.treeNodes, true);
    }
  }

  collapseAll() {
    if (this.treeNodes) {
      this.expandNode(this.treeNodes, false);
    }
  }

  expandNode(nodes: CostCenterNode[], expand: boolean) {
    nodes.forEach((node) => {
      node.expanded = expand;
      if (node.children) {
        this.expandNode(node.children, expand);
      }
    });
  }

  onNodeSelect(event: any) {
    // Handle node selection if needed
  }

  openNew() {
    this.editingCostCenter = null;
    this.costCenterForm = {
      code: '',
      name: '',
      type: '',
      parentId: null,
      isActive: true,
    };
    this.costCenterDialog = true;
  }

  addChild(parent: any) {
    this.editingCostCenter = null;
    this.costCenterForm = {
      code: '',
      name: '',
      type: parent.type || '',
      parentId: parent.id,
      isActive: true,
    };
    this.costCenterDialog = true;
  }

  editCostCenter(costCenter: any) {
    this.editingCostCenter = costCenter;
    this.costCenterForm = {
      code: costCenter.code,
      name: costCenter.name,
      type: costCenter.type || '',
      parentId: costCenter.parentId || undefined,
      isActive: costCenter.isActive !== false,
    };
    this.costCenterDialog = true;
  }

  async saveCostCenter() {
    if (!this.costCenterForm.code || !this.costCenterForm.name) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('ACCOUNTING.COST_CENTERS.REQUIRED_FIELDS'),
      });
      return;
    }

    if (!this.businessId) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: this.translate.instant('ORGANIZATION.NO_BUSINESS'),
      });
      return;
    }

    this.saving = true;
    try {
      if (this.editingCostCenter) {
        await this.trpc.client.accounting.costCenters.update.mutate({
          id: this.editingCostCenter.id,
          data: {
            code: this.costCenterForm.code,
            name: this.costCenterForm.name,
            type: this.costCenterForm.type,
            parentId: this.costCenterForm.parentId,
            isActive: this.costCenterForm.isActive,
          },
        });
      } else {
        await this.trpc.client.accounting.costCenters.create.mutate({
          businessId: this.businessId!,
          branchId: this.branchId || undefined,
          code: this.costCenterForm.code,
          name: this.costCenterForm.name,
          type: this.costCenterForm.type,
          parentId: this.costCenterForm.parentId || undefined,
        });
      }

      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('ACCOUNTING.COST_CENTERS.SAVED'),
      });

      this.hideDialog();
        this.baseTable?.reload();
        await this.loadTree();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    } finally {
      this.saving = false;
    }
  }

  async deleteCostCenter(costCenter: any) {
    if (!confirm(this.translate.instant('ACCOUNTING.COST_CENTERS.CONFIRM_DELETE'))) {
      return;
    }

    try {
      await this.trpc.client.accounting.costCenters.delete.mutate({ id: costCenter.id });
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('SUCCESS'),
        detail: this.translate.instant('ACCOUNTING.COST_CENTERS.DELETED'),
      });
        this.baseTable?.reload();
        await this.loadTree();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message,
      });
    }
  }

  hideDialog() {
    this.costCenterDialog = false;
    this.editingCostCenter = null;
    this.costCenterForm = {
      code: '',
      name: '',
      type: '',
      parentId: null,
      isActive: true,
    };
  }
}

