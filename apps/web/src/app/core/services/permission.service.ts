import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { TrpcService } from '../trpc/trpc.service';
import { ScreenRegistryService, PermissionAction } from './screen-registry.service';

export interface UserPermission {
  module: string;
  action: string;
  code: string;
}

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  private trpc = inject(TrpcService);
  private screenRegistry = inject(ScreenRegistryService);
  
  private permissionsSubject = new BehaviorSubject<UserPermission[]>([]);
  public permissions$ = this.permissionsSubject.asObservable();

  private permissionsCache: UserPermission[] = [];
  private cacheExpiry: number = 0;
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  constructor() {
    // Only load permissions if user is authenticated
    const token = localStorage.getItem('access_token');
    if (token) {
      this.loadPermissions();
    }
  }

  /**
   * Load user permissions from API
   */
  async loadPermissions(): Promise<void> {
    // Check if user is authenticated before making the request
    const token = localStorage.getItem('access_token');
    if (!token) {
      this.permissionsCache = [];
      this.permissionsSubject.next([]);
      return;
    }

    try {
      const permissions = await this.trpc.client.auth.getMyPermissions.query();
      this.permissionsCache = permissions;
      this.permissionsSubject.next(permissions);
      this.cacheExpiry = Date.now() + this.CACHE_DURATION;
    } catch (error: any) {
      // Handle 401 errors gracefully (user not authenticated)
      if (error?.status === 401 || error?.data?.code === 'UNAUTHORIZED') {
        this.permissionsCache = [];
        this.permissionsSubject.next([]);
        return;
      }
      console.error('Error loading permissions:', error);
      this.permissionsCache = [];
      this.permissionsSubject.next([]);
    }
  }

  /**
   * Check if user has permission for a specific module and action
   */
  hasPermission(module: string, action: string): boolean {
    // Check if user is authenticated before checking permissions
    const token = localStorage.getItem('access_token');
    if (!token) {
      return false;
    }

    // Check cache first
    if (Date.now() > this.cacheExpiry) {
      this.loadPermissions();
    }

    const permissionCode = this.screenRegistry.generatePermissionCode(module, action);
    return this.permissionsCache.some(
      p => p.code === permissionCode || 
           (p.module === module && p.action === action)
    );
  }

  /**
   * Check if user has any of the specified permissions
   */
  hasAnyPermission(module: string, actions: PermissionAction[]): boolean {
    return actions.some(action => this.hasPermission(module, action));
  }

  /**
   * Check if user has all of the specified permissions
   */
  hasAllPermissions(module: string, actions: PermissionAction[]): boolean {
    return actions.every(action => this.hasPermission(module, action));
  }

  /**
   * Check if user can access a screen (has view permission)
   */
  canAccessScreen(route: string): boolean {
    const screenPermission = this.screenRegistry.getScreenPermission(route);
    if (!screenPermission) {
      // If screen is not registered, allow access (backward compatibility)
      return true;
    }
    return this.hasPermission(screenPermission.module, 'view');
  }

  /**
   * Check if user can perform an action on a screen
   */
  canPerformAction(route: string, action: PermissionAction): boolean {
    const screenPermission = this.screenRegistry.getScreenPermission(route);
    if (!screenPermission) {
      return false;
    }
    
    if (!screenPermission.actions.includes(action)) {
      return false;
    }

    return this.hasPermission(screenPermission.module, action);
  }

  /**
   * Get all permissions for a specific module
   */
  getModulePermissions(module: string): UserPermission[] {
    return this.permissionsCache.filter(p => p.module === module);
  }

  /**
   * Check if user has permission (Observable version)
   */
  hasPermission$(module: string, action: string): Observable<boolean> {
    return this.permissions$.pipe(
      map(permissions => {
        const permissionCode = this.screenRegistry.generatePermissionCode(module, action);
        return permissions.some(
          p => p.code === permissionCode || 
               (p.module === module && p.action === action)
        );
      }),
      catchError(() => of(false))
    );
  }

  /**
   * Clear permissions cache (useful after logout or role change)
   */
  clearCache(): void {
    this.permissionsCache = [];
    this.permissionsSubject.next([]);
    this.cacheExpiry = 0;
  }

  /**
   * Refresh permissions from server
   */
  async refresh(): Promise<void> {
    await this.loadPermissions();
  }
}

