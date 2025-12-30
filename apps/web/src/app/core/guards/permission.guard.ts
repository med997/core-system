import { Injectable, inject } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot } from '@angular/router';
import { PermissionService } from '../services/permission.service';

@Injectable({
  providedIn: 'root'
})
export class PermissionGuard implements CanActivate {
  private permissionService = inject(PermissionService);
  private router = inject(Router);

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const routePath = this.getRoutePath(route);
    
    // Check if user can access this screen
    const canAccess = this.permissionService.canAccessScreen(routePath);
    
    if (!canAccess) {
      // Redirect to unauthorized page or home
      this.router.navigate(['/']);
      return false;
    }

    return true;
  }

  /**
   * Get the full route path from ActivatedRouteSnapshot
   */
  private getRoutePath(route: ActivatedRouteSnapshot): string {
    const pathSegments: string[] = [];
    
    let currentRoute: ActivatedRouteSnapshot | null = route;
    while (currentRoute) {
      if (currentRoute.url.length > 0) {
        pathSegments.unshift(...currentRoute.url.map(segment => segment.path));
      }
      currentRoute = currentRoute.parent;
    }
    
    return pathSegments.join('/');
  }
}

