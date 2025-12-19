import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TreeModule } from 'primeng/tree';
import { ButtonModule } from 'primeng/button';
import { HttpClient } from '@angular/common/http';
import { TreeNode } from 'primeng/api';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-organization-tree',
  standalone: true,
  imports: [CommonModule, TreeModule, ButtonModule, ToastModule, TranslateModule],
  providers: [MessageService],
  template: `
    <div class="card p-4">
      <p-toast></p-toast>
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-xl font-bold">{{ 'ORGANIZATION.TREE.TITLE' | translate }}</h2>
        <div class="flex gap-2">
            <p-button [label]="'ORGANIZATION.TREE.ADD_COMPANY' | translate" icon="pi pi-plus" (click)="addNode('company')" severity="secondary"></p-button>
            <p-button [label]="'ORGANIZATION.TREE.REFRESH' | translate" icon="pi pi-refresh" (click)="loadTree()" styleClass="p-button-text"></p-button>
        </div>
      </div>

      <p-tree 
        [value]="files" 
        selectionMode="single" 
        [(selection)]="selectedFile"
        [filter]="true"
        filterMode="strict">
            <ng-template let-node pTemplate="default">
                <div class="flex justify-between items-center w-full">
                    <span>
                        <i [class]="getIcon(node.data.type)"></i>
                        <span class="font-bold ms-2">{{ node.label }}</span>
                        <span class="text-xs text-gray-500 ms-2">({{ 'ORGANIZATION.TREE.' + (node.data.type | uppercase) | translate }})</span>
                    </span>
                    <div class="flex gap-1 ms-4">
                        <p-button icon="pi pi-pencil" styleClass="p-button-text p-button-sm p-0 w-6 h-6" (click)="editNode(node)"></p-button>
                        <p-button icon="pi pi-plus" *ngIf="['company', 'branch'].includes(node.data.type)" styleClass="p-button-text p-button-sm p-0 w-6 h-6" (click)="addChild(node)"></p-button>
                    </div>
                </div>
            </ng-template>
      </p-tree>
    </div>
  `
})
export class OrganizationTreeComponent implements OnInit {
  files: TreeNode[] = [];
  selectedFile: TreeNode | null = null;

  constructor(private http: HttpClient, private messageService: MessageService, private translate: TranslateService) {}

  ngOnInit() {
    this.loadTree();
  }

  loadTree() {
    this.http.get<any[]>('/api/organizations/tree').subscribe(data => {
        this.files = this.transformToTreeNodes(data);
    });
  }

  transformToTreeNodes(data: any[]): TreeNode[] {
      return data.map(org => ({
          label: org.name,
          data: org,
          expanded: true,
          children: org.children ? this.transformToTreeNodes(org.children) : [],
          type: 'default'
      }));
  }

  getIcon(type: string) {
      switch(type) {
          case 'company': return 'pi pi-building';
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
