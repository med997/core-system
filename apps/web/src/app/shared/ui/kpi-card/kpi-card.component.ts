import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="glass-card hover:bg-white/90 p-6 rounded-2xl transition-all duration-300 group cursor-pointer border border-white/60">
      <div class="flex justify-between items-start">
        <div class="space-y-4">
          <div class="flex items-center space-x-2">
            <span class="p-2 rounded-lg bg-primary-50 text-primary-600 group-hover:bg-primary-100 group-hover:scale-110 transition-transform duration-300">
              <i [class]="icon" class="text-xl"></i>
            </span>
            <span class="text-surface-500 font-medium text-sm tracking-wide uppercase">{{ title }}</span>
          </div>
          
          <div class="flex items-baseline space-x-2">
             <h3 class="text-3xl font-bold text-surface-900 group-hover:text-primary-700 transition-colors">
               {{ isLoading ? '-' : value }}
             </h3>
             <span *ngIf="!isLoading && trend" 
               class="text-xs font-semibold px-2 py-0.5 rounded-full"
               [ngClass]="{
                 'bg-success/10 text-success': trend > 0,
                 'bg-danger/10 text-danger': trend < 0,
                 'bg-surface-200 text-surface-600': trend === 0
               }">
               {{ trend > 0 ? '+' : ''}}{{ trend }}%
             </span>
          </div>
        </div>

        <!-- Optional Sparkline Placeholder or Background Icon -->
        <div class="opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-125 duration-500">
           <i [class]="icon" class="text-6xl text-primary-900"></i>
        </div>
      </div>
      
      <div *ngIf="isLoading" class="animate-pulse mt-4 space-y-2">
        <div class="h-2 bg-surface-200 rounded w-3/4"></div>
      </div>
       <div *ngIf="!isLoading && description" class="mt-4 text-xs text-surface-400">
          {{ description }}
       </div>
    </div>
  `
})
export class KpiCardComponent {
  @Input() title: string = '';
  @Input() value: string | number = 0;
  @Input() icon: string = 'pi pi-chart-bar'; // Default PrimeIcons
  @Input() trend: number | null = null;
  @Input() description: string = '';
  @Input() isLoading: boolean = false;
}
