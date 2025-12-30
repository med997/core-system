import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TreeModule } from 'primeng/tree';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { TreeNode } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-categories-tree',
  standalone: true,
  imports: [
    CommonModule,
    TreeModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    ToastModule,
    ConfirmDialogModule,
    TranslateModule,
    FormsModule,
    ScreenInfoDialogComponent,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="space-y-8 animate-fade-in">
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
              <i class="pi pi-sitemap text-xl"></i>
            </div>
            <h1 class="text-3xl font-bold text-surface-900 tracking-tight">{{ 'INVENTORY.CATEGORIES.TITLE' | translate }}</h1>
            <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
          </div>
          <p class="text-surface-500 text-lg ms-14">{{ 'INVENTORY.CATEGORIES.SUBTITLE' | translate }}</p>
        </div>
        <p-button 
          [label]="'INVENTORY.CATEGORIES.NEW_CATEGORY' | translate" 
          icon="pi pi-plus" 
          (onClick)="openNew()" 
          styleClass="p-button-primary shadow-lg shadow-primary-500/20">
        </p-button>
      </div>

      <div class="glass-panel rounded-2xl p-6 border border-surface-200/50">
        <p-tree 
          [value]="treeNodes" 
          [selectionMode]="'single'"
          [(selection)]="selectedNode"
          (onNodeSelect)="onNodeSelect($event)"
          [loading]="loading">
          <ng-template let-node pTemplate="default">
            <div class="flex items-center justify-between w-full group">
              <span class="flex-1">{{ node.label }}</span>
              <div class="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  (click)="editCategory(node)"
                  class="p-1.5 text-primary-600 hover:bg-primary-50 rounded transition-colors"
                  [title]="'INVENTORY.CATEGORIES.EDIT_CATEGORY' | translate">
                  <i class="pi pi-pencil text-sm"></i>
                </button>
                <button 
                  (click)="deleteCategory(node)"
                  class="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                  [title]="'INVENTORY.CATEGORIES.CONFIRM.HEADER' | translate">
                  <i class="pi pi-trash text-sm"></i>
                </button>
              </div>
            </div>
          </ng-template>
        </p-tree>
      </div>

      <p-dialog 
        [(visible)]="dialogVisible" 
        [header]="(currentCategory.id ? 'INVENTORY.CATEGORIES.EDIT_CATEGORY' : 'INVENTORY.CATEGORIES.NEW_CATEGORY') | translate"
        [modal]="true"
        [style]="{ width: '90vw', maxWidth: '600px', maxHeight: '90vh' }"
        [contentStyle]="{ overflow: 'auto' }">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.CATEGORIES.FORM.CODE' | translate }} *</label>
            <input type="text" pInputText [(ngModel)]="currentCategory.code" class="w-full" />
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.CATEGORIES.FORM.NAME' | translate }} *</label>
            <input type="text" pInputText [(ngModel)]="currentCategory.name" class="w-full" />
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.CATEGORIES.FORM.PARENT' | translate }}</label>
            <p-tree 
              [value]="parentTreeNodes" 
              [selectionMode]="'single'"
              [(selection)]="selectedParent"
              [loading]="loading">
            </p-tree>
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-2">{{ 'INVENTORY.CATEGORIES.FORM.DESCRIPTION' | translate }}</label>
            <textarea pInputTextarea [(ngModel)]="currentCategory.description" rows="3" class="w-full"></textarea>
          </div>
        </div>
        <ng-template pTemplate="footer">
          <p-button 
            [label]="'COMMON.CANCEL' | translate" 
            icon="pi pi-times" 
            (onClick)="dialogVisible = false" 
            [text]="true">
          </p-button>
          <p-button 
            [label]="'COMMON.SAVE' | translate" 
            icon="pi pi-check" 
            (onClick)="saveCategory()" 
            styleClass="p-button-primary">
          </p-button>
        </ng-template>
      </p-dialog>

      <p-toast></p-toast>
      <p-confirmDialog></p-confirmDialog>
    </div>
  `
})
export class CategoriesTreeComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['inventory-categories'];
  categories: any[] = [];
  treeNodes: TreeNode[] = [];
  parentTreeNodes: TreeNode[] = [];
  selectedNode: TreeNode | null = null;
  selectedParent: TreeNode | null = null;
  loading = false;
  dialogVisible = false;
  currentCategory: any = {};

  constructor(
    private trpc: TrpcService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await this.loadCategories();
  }

  async loadCategories() {
    try {
      this.loading = true;
      const result = await this.trpc.client.inventory.categories.findTree.query();
      this.categories = result || [];
      
      // Convert API response (which may already be a tree) to PrimeNG TreeNode format
      this.treeNodes = this.convertToTreeNodes(this.categories);
      this.parentTreeNodes = this.convertToTreeNodes(this.categories);
      
      // Force change detection to update the view
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading categories:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.CATEGORIES.ERROR.LOAD_TITLE'),
        detail: this.translate.instant('INVENTORY.CATEGORIES.ERROR.LOAD_MSG'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  /**
   * Convert API response to PrimeNG TreeNode format
   * Handles both flat arrays and nested tree structures from API
   */
  convertToTreeNodes(categories: any[]): TreeNode[] {
    if (!categories || categories.length === 0) {
      return [];
    }

    // Check if data is already in tree format (has nested children)
    const isTreeFormat = categories.some(cat => cat.children && Array.isArray(cat.children));
    
    if (isTreeFormat) {
      // Data is already a tree, just convert to TreeNode format
      return this.convertNestedTree(categories);
    } else {
      // Data is flat, build tree from flat array
      return this.buildTreeFromFlat(categories);
    }
  }

  /**
   * Convert nested tree structure (from API) to PrimeNG TreeNode
   */
  convertNestedTree(categories: any[]): TreeNode[] {
    return categories
      .filter(cat => !cat.parentId) // Only root categories
      .map(cat => this.convertCategoryToTreeNode(cat));
  }

  /**
   * Convert a single category (with nested children) to TreeNode
   */
  convertCategoryToTreeNode(category: any): TreeNode {
    const node: TreeNode = {
      label: category.name,
      data: category,
      children: [],
    };

    // Recursively convert children if they exist
    if (category.children && Array.isArray(category.children) && category.children.length > 0) {
      node.children = category.children.map((child: any) => this.convertCategoryToTreeNode(child));
    }

    return node;
  }

  /**
   * Build tree from flat array (fallback method)
   */
  buildTreeFromFlat(categories: any[]): TreeNode[] {
    const map = new Map<string, TreeNode>();
    const roots: TreeNode[] = [];

    // First pass: create all nodes
    categories.forEach(cat => {
      const node: TreeNode = {
        label: cat.name,
        data: cat,
        children: [],
      };
      map.set(cat.id, node);
    });

    // Second pass: build parent-child relationships
    categories.forEach(cat => {
      const node = map.get(cat.id);
      if (!node) return;

      if (cat.parentId && map.has(cat.parentId)) {
        const parentNode = map.get(cat.parentId);
        if (parentNode) {
          parentNode.children = parentNode.children || [];
          parentNode.children.push(node);
        }
      } else {
        roots.push(node);
      }
    });

    return roots;
  }

  onNodeSelect(event: any) {
    // Handle node selection if needed
  }

  openNew() {
    this.currentCategory = { isActive: true };
    this.selectedParent = null;
    this.dialogVisible = true;
  }

  editCategory(node: TreeNode) {
    if (!node.data) return;
    
    this.currentCategory = { ...node.data };
    
    // Set parent if exists
    if (this.currentCategory.parentId) {
      const findParentNode = (nodes: TreeNode[]): TreeNode | null => {
        for (const n of nodes) {
          if (n.data?.id === this.currentCategory.parentId) {
            return n;
          }
          if (n.children && n.children.length > 0) {
            const found = findParentNode(n.children);
            if (found) return found;
          }
        }
        return null;
      };
      this.selectedParent = findParentNode(this.parentTreeNodes);
    } else {
      this.selectedParent = null;
    }
    
    this.dialogVisible = true;
  }

  deleteCategory(node: TreeNode) {
    if (!node.data) return;

    this.confirmationService.confirm({
      message: this.translate.instant('INVENTORY.CATEGORIES.CONFIRM.MESSAGE'),
      header: this.translate.instant('INVENTORY.CATEGORIES.CONFIRM.HEADER'),
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-danger',
      accept: async () => {
        try {
          await this.trpc.client.inventory.categories.remove.mutate({ id: node.data.id });
          this.messageService.add({
            severity: 'success',
            summary: this.translate.instant('INVENTORY.CATEGORIES.SUCCESS.DELETED_TITLE'),
            detail: this.translate.instant('INVENTORY.CATEGORIES.SUCCESS.DELETED_MSG'),
          });
          await this.loadCategories();
        } catch (error: any) {
          console.error('Error deleting category:', error);
          this.messageService.add({
            severity: 'error',
            summary: this.translate.instant('INVENTORY.CATEGORIES.ERROR.DELETE_TITLE'),
            detail: error?.message || this.translate.instant('INVENTORY.CATEGORIES.ERROR.DELETE_MSG'),
          });
        }
      },
    });
  }

  async saveCategory() {
    try {
      if (this.selectedParent) {
        this.currentCategory.parentId = this.selectedParent.data.id;
      }

      if (this.currentCategory.id) {
        await this.trpc.client.inventory.categories.update.mutate({
          id: this.currentCategory.id,
          data: this.currentCategory,
        });
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('INVENTORY.CATEGORIES.SUCCESS.UPDATED_TITLE'),
          detail: this.translate.instant('INVENTORY.CATEGORIES.SUCCESS.UPDATED_MSG'),
        });
      } else {
        await this.trpc.client.inventory.categories.create.mutate(this.currentCategory);
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('INVENTORY.CATEGORIES.SUCCESS.CREATED_TITLE'),
          detail: this.translate.instant('INVENTORY.CATEGORIES.SUCCESS.CREATED_MSG'),
        });
      }
      this.dialogVisible = false;
      await this.loadCategories();
    } catch (error) {
      console.error('Error saving category:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('INVENTORY.CATEGORIES.ERROR.SAVE_TITLE'),
        detail: this.translate.instant('INVENTORY.CATEGORIES.ERROR.SAVE_MSG'),
      });
    }
  }
}

