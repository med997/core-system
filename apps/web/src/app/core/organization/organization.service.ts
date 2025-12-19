

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Business {
    id: string;
    name: string;
    taxNumber?: string;
    address?: string;
    phone?: string;
    email?: string;
}

export interface Station {
    id: string;
    name: string;
    type: 'generation_distribution' | 'solar' | 'distribution_only';
    location?: string;
    latitude?: number;
    longitude?: number;
    hasGenerators: boolean;
    hasSolar: boolean;
    isActive: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class OrganizationService {
  private apiUrl = '/api';

  constructor(private http: HttpClient) {}

  // Business
  getMyBusiness(): Observable<Business> {
    return this.http.get<Business>(`${this.apiUrl}/business/my-business`);
  }

  createMyBusiness(data: any): Observable<Business> {
    return this.http.post<Business>(`${this.apiUrl}/business/my-business`, data);
  }

  updateMyBusiness(data: any): Observable<Business> {
    return this.http.put<Business>(`${this.apiUrl}/business/my-business`, data);
  }

  // Stations
  getStations(): Observable<Station[]> {
    return this.http.get<Station[]>(`${this.apiUrl}/stations`);
  }

  createStation(data: any): Observable<Station> {
    return this.http.post<Station>(`${this.apiUrl}/stations`, data);
  }

  updateStation(id: string, data: any): Observable<Station> {
    return this.http.put<Station>(`${this.apiUrl}/stations/${id}`, data);
  }

  deleteStation(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/stations/${id}`);
  }
}
