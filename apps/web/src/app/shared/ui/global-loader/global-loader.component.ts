import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProgressBarModule } from 'primeng/progressbar';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-global-loader',
  standalone: true,
  imports: [CommonModule, ProgressBarModule],
  template: `
    <div *ngIf="loadingService.loading$ | async" class="fixed top-0 start-0 w-full z-50">
      <p-progressBar mode="indeterminate" [style]="{ height: '4px' }" color="var(--primary-500)"></p-progressBar>
    </div>
  `
})
export class GlobalLoaderComponent {
  constructor(public loadingService: LoadingService) {}
}
