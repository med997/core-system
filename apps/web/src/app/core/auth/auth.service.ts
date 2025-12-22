

import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, from, tap } from 'rxjs';
import { TrpcService } from '../trpc/trpc.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private trpc = inject(TrpcService);
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    const token = localStorage.getItem('access_token');
    if (token) {
        // Optimistically set something, or decode token.
        // For now just valid.
        this.currentUserSubject.next({ token });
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
        }
      })
    );
  }

  logout() {
    localStorage.removeItem('access_token');
    this.currentUserSubject.next(null);
  }
}
