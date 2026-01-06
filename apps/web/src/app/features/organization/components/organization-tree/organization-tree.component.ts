import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TreeModule } from 'primeng/tree';
import { ButtonModule } from 'primeng/button';
import { TreeNode } from 'primeng/api';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TrpcService } from '../../../../core/trpc/trpc.service';
import { ScreenInfoDialogComponent } from '../../../../shared/components/screen-info-dialog/screen-info-dialog.component';
import { SCREEN_INFO_DATA } from '../../../../shared/data/screen-info.data';

@Component({
  selector: 'app-organization-tree',
  standalone: true,
  imports: [CommonModule, TreeModule, ButtonModule, ToastModule, TranslateModule, ScreenInfoDialogComponent],
  providers: [MessageService],
  template: `
    <div class="card p-4">
      <p-toast></p-toast>
      <div class="flex justify-between items-center mb-4">
        <div class="flex items-center gap-2">
          <h2 class="text-xl font-bold">{{ 'ORGANIZATION.TREE.TITLE' | translate }}</h2>
          <app-screen-info-dialog [info]="screenInfo"></app-screen-info-dialog>
        </div>
        <div class="flex gap-2">
            <p-button [label]="'ORGANIZATION.TREE.ADD_BUSINESS' | translate" icon="pi pi-plus" (click)="addNode('business')" severity="secondary"></p-button>
            <p-button [label]="'ORGANIZATION.TREE.REFRESH' | translate" icon="pi pi-refresh" (click)="loadTree()" styleClass="p-button-text"></p-button>
        </div>
      </div>

      <p-tree 
        [value]="files" 
        selectionMode="single" 
        [(selection)]="selectedFile"
        [filter]="true"
        filterMode="strict"
        [loading]="loading">
            <ng-template let-node pTemplate="default">
                <div class="flex justify-between items-center w-full">
                    <span>
                        <i [class]="getIcon(node.data.type)"></i>
                        <span class="font-bold ms-2">{{ node.label }}</span>
                        <span class="text-xs text-gray-500 ms-2">({{ 'ORGANIZATION.TREE.' + (node.data.type | uppercase) | translate }})</span>
                    </span>
                    <div class="flex gap-1 ms-4">
                        <p-button icon="pi pi-pencil" styleClass="p-button-text p-button-sm p-0 w-6 h-6" (click)="editNode(node)"></p-button>
                        <p-button icon="pi pi-plus" *ngIf="['business', 'branch'].includes(node.data.type)" styleClass="p-button-text p-button-sm p-0 w-6 h-6" (click)="addChild(node)"></p-button>
                    </div>
                </div>
            </ng-template>
      </p-tree>
    </div>
  `
})
export class OrganizationTreeComponent implements OnInit {
  screenInfo = SCREEN_INFO_DATA['organization-tree'];
  files: TreeNode[] = [];
  selectedFile: TreeNode | null = null;
  loading = false;

  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);

  ngOnInit() {
    this.loadTree();
  }

  async loadTree() {
    try {
      this.loading = true;
      const businesses = await this.trpc.client.organization.getTree.query({});
      this.files = this.transformToTreeNodes(businesses);
    } catch (error: any) {
      console.error('Error loading organization tree:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('ERROR'),
        detail: error.message || 'Failed to load organization tree',
      });
    } finally {
      this.loading = false;
    }
  }

  transformToTreeNodes(businesses: any[]): TreeNode[] {
    return businesses.map(business => {
      const businessNode: TreeNode = {
        label: business.nameAr || business.nameEn || business.name || business.code,
        data: { ...business, type: 'business' },
        expanded: true,
        children: [],
        type: 'default'
      };

      // Transform branches
      if (business.branches && business.branches.length > 0) {
        businessNode.children = business.branches.map((branch: any) => {
          const branchNode: TreeNode = {
            label: branch.nameAr || branch.nameEn || branch.name || branch.code,
            data: { ...branch, type: 'branch' },
            expanded: true,
            children: [],
            type: 'default'
          };

          // Transform stations
          if (branch.stations && branch.stations.length > 0) {
            branchNode.children = branch.stations.map((station: any) => ({
              label: station.name,
              data: { ...station, type: 'station' },
              expanded: false,
              children: [],
              type: 'default'
            }));
          }

          return branchNode;
        });
      }

      return businessNode;
    });
  }

  getIcon(type: string) {
    switch(type) {
      case 'business': return 'pi pi-building';
      case 'branch': return 'pi pi-sitemap';
      case 'station': return 'pi pi-box';
      default: return 'pi pi-folder';
    }
  }

  addNode(type: string) {
      console.log('Add', type);
      // Dialog Implementation would go here
  }

  addChild(node: TreeNode) {
      console.log('Add child to', node.label);
  }

  editNode(node: TreeNode) {
      console.log('Edit', node.label);
  }
}
