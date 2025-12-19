import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface FinancialEntity {
  id: string;
  name: string;
  type: string; // bank, cash, wallet
  currency: string;
  balance: number;
  description?: string;
  bankName?: string;
  accountNumber?: string;
  iban?: string;
  isActive: boolean;
  businessId?: string;
  createdAt: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class FinancialService {
  private apiUrl = `/financial/entities`;
  private http = inject(HttpClient);

  getEntities(): Observable<FinancialEntity[]> {
    // Ideally businessId is handled by interceptor, but if we need to pass it explicitly:
    // return this.http.get<FinancialEntity[]>(this.apiUrl, { headers: { 'x-business-id': businessId } });
    return this.http.get<FinancialEntity[]>(this.apiUrl);
  }

  getEntity(id: string): Observable<FinancialEntity> {
    return this.http.get<FinancialEntity>(`${this.apiUrl}/${id}`);
  }

  createEntity(entity: Partial<FinancialEntity>): Observable<FinancialEntity> {
    return this.http.post<FinancialEntity>(this.apiUrl, entity);
  }

  updateEntity(id: string, entity: Partial<FinancialEntity>): Observable<FinancialEntity> {
    return this.http.patch<FinancialEntity>(`${this.apiUrl}/${id}`, entity);
  }

  deleteEntity(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
