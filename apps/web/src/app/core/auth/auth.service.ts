

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = '/api';
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    const token = localStorage.getItem('access_token');
    if (token) {
        // Optimistically set something, or decode token.
        // For now just valid.
        this.currentUserSubject.next({ token });
    }
  }

  login(email: string, pass: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/login`, { email, password: pass })
      .pipe(tap(res => {
        if (res.access_token) {
            localStorage.setItem('access_token', res.access_token);
            this.currentUserSubject.next({ ...res });
        }
      }));
  }

  logout() {
    localStorage.removeItem('access_token');
    this.currentUserSubject.next(null);
  }
}
