import { Component, inject, OnInit, OnDestroy, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ThemeService } from '../../services/theme.service';
import { MessageService } from 'primeng/api';
import { ContextService, BusinessContext, BranchContext } from '../../services/context.service';
import { MenuModule } from 'primeng/menu';
import { ButtonModule } from 'primeng/button';
import { Subscription } from 'rxjs';
import { TrpcService } from '../../trpc/trpc.service';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [
    CommonModule, 
    TranslateModule, 
    MenuModule, 
    ButtonModule
  ],
  template: `
    <header class="h-16 glass-card border-b border-surface-200/50 bg-surface-0/80 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-30 ms-4 me-4 mt-2 rounded-xl">
      <!-- Left: Breadcrumbs / Title (Placeholder for now) -->
      <div class="flex items-center gap-4">
        <button class="text-surface-400 hover:text-primary-600 transition-colors md:hidden" (click)="toggleMobileMenu()">
            <i class="pi pi-bars text-xl"></i>
        </button>
        <span class="text-surface-500 font-medium text-sm">{{ 'TOPBAR.DASHBOARD' | translate }}</span>
      </div>

      <!-- Right: Actions & Profile -->
      <div class="flex items-center gap-4">
        <!-- Search -->
        <div class="hidden md:flex items-center bg-surface-50/50 rounded-lg px-3 py-1.5 border border-surface-200 focus-within:border-primary-400 focus-within:ring-2 focus-within:ring-primary-100 transition-all">
            <i class="pi pi-search text-surface-400"></i>
            <input type="text" [placeholder]="'TOPBAR.SEARCH_PLACEHOLDER' | translate" class="bg-transparent border-none outline-none text-sm ms-2 w-48 text-surface-700 placeholder:text-surface-400" (keyup.enter)="handleSearch($event)">
        </div>
        
        <!-- Theme Toggle -->
        <button (click)="themeService.toggleTheme()" class="p-2 text-surface-400 hover:text-primary-600 transition-colors" [title]="(themeService.isDarkMode() ? 'TOPBAR.LIGHT_MODE' : 'TOPBAR.DARK_MODE') | translate">
            <i class="pi text-lg bg-surface-100 dark:bg-surface-800 p-2 rounded-full transition-all duration-300" 
               [ngClass]="themeService.isDarkMode() ? 'pi-moon text-indigo-500' : 'pi-sun text-amber-500'"></i>
        </button>


        <button class="relative p-2 text-surface-400 hover:text-primary-600 transition-colors" (click)="openNotifications()" [title]="'TOPBAR.NOTIFICATIONS' | translate">
            <i class="pi pi-bell text-lg"></i>
            <span class="absolute top-1.5 end-1.5 w-2 h-2 bg-danger-500 rounded-full border-2 border-white dark:border-surface-900"></span>
        </button>

        <div class="w-px h-6 bg-surface-200"></div>

        <!-- Business & Branch Selector -->
        <div class="flex items-center gap-2 relative">
          <button
            type="button"
            (click)="toggleContextMenu($event)"
            class="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-surface-200 hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors">
            <i class="pi pi-building text-surface-600"></i>
            <div class="hidden md:block text-start">
              <p class="text-xs font-medium text-surface-700">{{ currentBusiness?.name || 'Business' }}</p>
              <p class="text-[10px] text-surface-500">{{ currentBranch?.nameAr || ('TOPBAR.CONTEXT.SELECT_BRANCH' | translate) }}</p>
            </div>
            <i class="pi pi-chevron-down text-xs text-surface-400"></i>
          </button>

          <!-- Context Menu -->
          <div 
            *ngIf="showContextMenu"
            class="absolute top-full end-0 mt-2 w-80 bg-white dark:bg-surface-800 rounded-lg shadow-lg border border-surface-200 z-50 max-h-96 overflow-y-auto">
            <div class="p-4 space-y-4">
              <!-- Business Section -->
              <div>
                <h3 class="text-sm font-semibold text-surface-700 mb-2">{{ 'TOPBAR.CONTEXT.BUSINESS' | translate }}</h3>
                <div class="p-3 bg-surface-50 rounded-lg border border-surface-200">
                  <p class="text-sm font-medium text-surface-900">{{ currentBusiness?.name || 'N/A' }}</p>
                  <p class="text-xs text-surface-500 mt-1">{{ currentBusiness?.email || '' }}</p>
                </div>
              </div>

              <!-- Branch Section -->
              <div>
                <h3 class="text-sm font-semibold text-surface-700 mb-2">{{ 'TOPBAR.CONTEXT.BRANCH' | translate }}</h3>
                <div class="space-y-2">
                  <!-- Individual Branches -->
                  <button
                    type="button"
                    *ngFor="let branch of availableBranches"
                    (click)="selectBranch(branch)"
                    [class.bg-primary-50]="currentBranch?.id === branch.id"
                    [class.border-primary-300]="currentBranch?.id === branch.id"
                    class="w-full p-3 text-start rounded-lg border border-surface-200 hover:bg-surface-50 transition-colors">
                    <p class="text-sm font-medium text-surface-900">{{ branch.nameAr }}</p>
                    <p class="text-xs text-surface-500">{{ branch.code }}</p>
                  </button>
                  
                  <div *ngIf="availableBranches.length === 0" class="p-3 text-center text-sm text-surface-500">
                    {{ 'TOPBAR.CONTEXT.NO_BRANCHES' | translate }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="w-px h-6 bg-surface-200"></div>

        <!-- User Profile -->
        <div class="flex items-center gap-3 cursor-pointer hover:bg-surface-50 dark:hover:bg-surface-800 p-1.5 rounded-lg transition-colors" (click)="openUserMenu()">
            <div class="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-500 to-indigo-500 flex items-center justify-center text-white font-bold text-xs shadow-md shadow-primary-500/20">
                {{ userInitials }}
            </div>
            <div class="hidden md:block">
                <p class="text-sm font-medium text-surface-700">{{ userName }}</p>
                <p class="text-[10px] text-surface-400 uppercase tracking-wider">{{ userRole }}</p>
            </div>
            <i class="pi pi-chevron-down text-xs text-surface-400"></i>
        </div>
      </div>
    </header>
  `
})
export class TopbarComponent implements OnInit, OnDestroy {
  themeService = inject(ThemeService);
  private messageService = inject(MessageService);
  private contextService = inject(ContextService);
  private trpc = inject(TrpcService);
  private authService = inject(AuthService);
  private translate = inject(TranslateService);
  private elementRef = inject(ElementRef);
  
  private subscriptions = new Subscription();
  
  currentBusiness: BusinessContext | null = null;
  currentBranch: BranchContext | null = null;
  availableBranches: BranchContext[] = [];
  userName = 'User';
  userRole = 'User';
  userInitials = 'U';
  showContextMenu = false;

  async ngOnInit() {
    // Subscribe to context changes
    this.subscriptions.add(
      this.contextService.context$.subscribe(context => {
        this.currentBusiness = context.business;
        this.currentBranch = context.branch;
        this.availableBranches = context.availableBranches;
      })
    );

    // Load user profile
    try {
      const userProfile: any = await this.trpc.client.users.getMyProfile.query().catch(() => null);
      if (userProfile) {
        this.userName = userProfile.name || userProfile.username || 'User';
        this.userInitials = this.getInitials(this.userName);
        
        // Get user roles
        if (userProfile.userRoles && userProfile.userRoles.length > 0) {
          this.userRole = userProfile.userRoles[0].role?.name || 'User';
        }
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  toggleContextMenu(event: Event) {
    event.stopPropagation();
    this.showContextMenu = !this.showContextMenu;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (this.showContextMenu && !this.elementRef.nativeElement.contains(event.target)) {
      this.showContextMenu = false;
    }
  }

  async selectBranch(branch: BranchContext) {
    this.contextService.setBranch(branch);
    this.showContextMenu = false;
    this.messageService.add({
      severity: 'success',
      summary: this.translate.instant('TOPBAR.CONTEXT.BRANCH_SELECTED'),
      detail: `${branch.nameAr} (${branch.code})`,
      life: 3000
    });
  }

  toggleMobileMenu() {
    // TODO: Implement mobile menu toggle (likely needs to communicate with sidebar component)
    console.log('Toggling mobile menu...');
  }

  handleSearch(event: Event) {
    const target = event.target as HTMLInputElement;
    const query = target.value;
    if (query.trim()) {
      // TODO: Implement global search functionality
      this.messageService.add({ severity: 'info', summary: 'Search', detail: `Searching for: ${query}` });
      console.log('Searching for:', query);
    }
  }

  openNotifications() {
    // TODO: Implement notifications panel/dialog
    this.messageService.add({ severity: 'info', summary: 'Notifications', detail: 'Notifications panel will open here' });
    console.log('Opening notifications panel...');
  }

  openUserMenu() {
    // TODO: Implement user menu dropdown (profile, settings, logout)
    this.messageService.add({ severity: 'info', summary: 'User Menu', detail: 'User menu will open here' });
    console.log('Opening user menu...');
  }
}
