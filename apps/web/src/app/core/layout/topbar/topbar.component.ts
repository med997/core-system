import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ThemeService } from '../../services/theme.service';


@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `
    <header class="h-16 glass-card border-b border-surface-200/50 bg-surface-0/80 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-30 ms-4 me-4 mt-2 rounded-xl">
      <!-- Left: Breadcrumbs / Title (Placeholder for now) -->
      <div class="flex items-center gap-4">
        <button class="text-surface-400 hover:text-primary-600 transition-colors md:hidden">
            <i class="pi pi-bars text-xl"></i>
        </button>
        <span class="text-surface-500 font-medium text-sm">{{ 'TOPBAR.DASHBOARD' | translate }}</span>
      </div>

      <!-- Right: Actions & Profile -->
      <div class="flex items-center gap-4">
        <!-- Search -->
        <div class="hidden md:flex items-center bg-surface-50/50 rounded-lg px-3 py-1.5 border border-surface-200 focus-within:border-primary-400 focus-within:ring-2 focus-within:ring-primary-100 transition-all">
            <i class="pi pi-search text-surface-400"></i>
            <input type="text" [placeholder]="'TOPBAR.SEARCH_PLACEHOLDER' | translate" class="bg-transparent border-none outline-none text-sm ms-2 w-48 text-surface-700 placeholder:text-surface-400">
        </div>
        
        <!-- Theme Toggle -->
        <button (click)="themeService.toggleTheme()" class="p-2 text-surface-400 hover:text-primary-600 transition-colors" [title]="(themeService.isDarkMode() ? 'TOPBAR.LIGHT_MODE' : 'TOPBAR.DARK_MODE') | translate">
            <i class="pi text-lg bg-surface-100 dark:bg-surface-800 p-2 rounded-full transition-all duration-300" 
               [ngClass]="themeService.isDarkMode() ? 'pi-moon text-indigo-500' : 'pi-sun text-amber-500'"></i>
        </button>


        <button class="relative p-2 text-surface-400 hover:text-primary-600 transition-colors">
            <i class="pi pi-bell text-lg"></i>
            <span class="absolute top-1.5 end-1.5 w-2 h-2 bg-danger-500 rounded-full border-2 border-white dark:border-surface-900"></span>
        </button>

        <div class="w-px h-6 bg-surface-200"></div>

        <!-- User Profile -->
        <div class="flex items-center gap-3 cursor-pointer hover:bg-surface-50 dark:hover:bg-surface-800 p-1.5 rounded-lg transition-colors">
            <div class="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-500 to-indigo-500 flex items-center justify-center text-white font-bold text-xs shadow-md shadow-primary-500/20">
                JD
            </div>
            <div class="hidden md:block">
                <p class="text-sm font-medium text-surface-700">John Doe</p>
                <p class="text-[10px] text-surface-400 uppercase tracking-wider">Admin</p>
            </div>
            <i class="pi pi-chevron-down text-xs text-surface-400"></i>
        </div>
      </div>
    </header>
  `
})
export class TopbarComponent {
  themeService = inject(ThemeService);
}
