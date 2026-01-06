import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

export interface ScreenInfo {
  title: string;
  description: string;
  usage: string[];
  relatedScreens: Array<{ name: string; path: string; description: string }>;
  businessProcess?: string;
  tips: string[];
}

@Component({
  selector: 'app-screen-info-dialog',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    DialogModule,
    ButtonModule,
    TooltipModule,
    TranslateModule,
  ],
  template: `
    <p-button
      icon="pi pi-info-circle"
      [text]="true"
      [rounded]="true"
      [severity]="'info'"
      (onClick)="showDialog = true"
      [pTooltip]="'COMMON.SCREEN_INFO' | translate"
      styleClass="p-button-sm">
    </p-button>

    <p-dialog
      [(visible)]="showDialog"
      [header]="(info?.title | translate) || ('COMMON.SCREEN_INFO' | translate)"
      [modal]="true"
      [style]="{ width: '90vw', maxWidth: '800px', maxHeight: '90vh' }"
      [contentStyle]="{ overflow: 'auto' }">
      
      <div class="space-y-6" *ngIf="info">
        <!-- Description -->
        <div>
          <h3 class="text-lg font-semibold text-surface-900 mb-2">
            {{ 'SCREEN_INFO.DESCRIPTION' | translate }}
          </h3>
          <p class="text-surface-700">{{ info.description | translate }}</p>
        </div>

        <!-- Usage Instructions -->
        <div>
          <h3 class="text-lg font-semibold text-surface-900 mb-3">
            {{ 'SCREEN_INFO.HOW_TO_USE' | translate }}
          </h3>
          <ol class="list-decimal list-inside space-y-2 text-surface-700">
            <li *ngFor="let step of info.usage">{{ step | translate }}</li>
          </ol>
        </div>

        <!-- Related Screens -->
        <div *ngIf="info.relatedScreens && info.relatedScreens.length > 0">
          <h3 class="text-lg font-semibold text-surface-900 mb-3">
            {{ 'SCREEN_INFO.RELATED_SCREENS' | translate }}
          </h3>
          <div class="space-y-3">
            <div
              *ngFor="let screen of info.relatedScreens"
              class="p-4 border border-surface-200 rounded-lg hover:border-primary-300 transition-colors">
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <h4 class="font-semibold text-surface-900 mb-1">{{ screen.name | translate }}</h4>
                  <p class="text-sm text-surface-600 mb-2">{{ screen.description | translate }}</p>
                  <a
                    [routerLink]="screen.path"
                    class="text-primary-600 hover:text-primary-700 text-sm font-medium">
                    {{ 'SCREEN_INFO.GO_TO_SCREEN' | translate }} →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Business Process -->
        <div *ngIf="info.businessProcess">
          <h3 class="text-lg font-semibold text-surface-900 mb-2">
            {{ 'SCREEN_INFO.BUSINESS_PROCESS' | translate }}
          </h3>
          <div class="p-4 bg-primary-50 border border-primary-200 rounded-lg">
            <p class="text-surface-800 whitespace-pre-line">{{ info.businessProcess | translate }}</p>
          </div>
        </div>

        <!-- Tips -->
        <div *ngIf="info.tips && info.tips.length > 0">
          <h3 class="text-lg font-semibold text-surface-900 mb-3">
            {{ 'SCREEN_INFO.TIPS' | translate }}
          </h3>
          <div class="space-y-2">
            <div
              *ngFor="let tip of info.tips"
              class="flex items-start gap-3 p-3 bg-success-50 border border-success-200 rounded-lg">
              <i class="pi pi-lightbulb text-success-600 mt-1"></i>
              <p class="text-surface-800 flex-1">{{ tip | translate }}</p>
            </div>
          </div>
        </div>
      </div>

      <ng-template pTemplate="footer">
        <p-button
          [label]="'COMMON.CLOSE' | translate"
          icon="pi pi-times"
          (onClick)="showDialog = false"
          styleClass="p-button-text">
        </p-button>
      </ng-template>
    </p-dialog>
  `,
  styles: [`
    :host {
      display: inline-block;
    }
  `]
})
export class ScreenInfoDialogComponent {
  @Input() info?: ScreenInfo;
  showDialog = false;
  private translate = inject(TranslateService);
}

