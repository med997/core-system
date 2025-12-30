

import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, from, tap, catchError } from 'rxjs';
import { TrpcService } from '../trpc/trpc.service';
import { PermissionService } from '../services/permission.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private trpc = inject(TrpcService);
  private permissionService = inject(PermissionService);
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    const token = localStorage.getItem('access_token');
    if (token) {
        // Optimistically set something, or decode token.
        // For now just valid.
        this.currentUserSubject.next({ token });
        // Load permissions if token exists
        this.permissionService.loadPermissions();
    }
  }

  login(username: string, password: string): Observable<any> {
    return from(
      this.trpc.client.auth.login.mutate({ username, password })
    ).pipe(
      tap(res => {
        if (res.access_token) {
            localStorage.setItem('access_token', res.access_token);
            this.currentUserSubject.next({ ...res });
            // Load permissions after successful login
            this.permissionService.loadPermissions();
        }
      }),
      catchError((error: any) => {
        console.error('Login error details:', error);
        // Re-throw with a more user-friendly message
        throw new Error(error?.message || 'Login failed. Please check your credentials.');
      })
    );
  }

  logout() {
    localStorage.removeItem('access_token');
    this.currentUserSubject.next(null);
    // Clear permissions cache on logout
    this.permissionService.clearCache();
  }
}
