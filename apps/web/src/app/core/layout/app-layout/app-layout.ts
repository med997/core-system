import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ChildrenOutletContexts } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar';
import { TopbarComponent } from '../topbar/topbar.component';
import { GlobalLoaderComponent } from '../../../shared/ui/global-loader/global-loader.component';
import { fadeAnimation } from '../../animations/route-animations';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent, TopbarComponent, GlobalLoaderComponent, ToastModule],
  providers: [MessageService],
  animations: [fadeAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-global-loader></app-global-loader>
    <p-toast></p-toast>
    <div class="flex h-screen w-full bg-surface-50 overflow-hidden font-sans text-surface-900 selection:bg-primary-500 selection:text-white">
        <!-- Sidebar -->
        <app-sidebar></app-sidebar>
        
        <!-- Main Content Area -->
        <div class="flex-1 flex flex-col h-full overflow-hidden relative">
            <!-- Background Decoration (Optional subtle blob) -->
            <div class="absolute top-0 end-0 -mr-20 -mt-20 w-96 h-96 bg-primary-500/10 blur-3xl rounded-full pointer-events-none"></div>

            <!-- Topbar (Now floating/glass) -->
            <app-topbar></app-topbar>

            <main class="flex-1 overflow-auto p-6 scroll-smooth" [@routeAnimations]="getRouteAnimationData()">
                <router-outlet></router-outlet>
            </main>
        </div>
    </div>
  `
})
export class AppLayoutComponent {
  private contexts = inject(ChildrenOutletContexts);

  getRouteAnimationData() {
    return this.contexts.getContext('primary')?.route?.snapshot?.data?.['animation'];
  }
}
