import { Injectable, inject } from '@angular/core';
import { Observable, from } from 'rxjs';
import { TrpcService } from '../trpc/trpc.service';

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
  private trpc = inject(TrpcService);

  getEntities(businessId: string): Observable<FinancialEntity[]> {
    return from(this.trpc.client.financialEntity.findAll.query({ businessId })) as unknown as Observable<FinancialEntity[]>;
  }

  getEntity(id: string): Observable<FinancialEntity | null> {
    return from(this.trpc.client.financialEntity.findOne.query({ id })) as unknown as Observable<FinancialEntity | null>;
  }

  createEntity(entity: Partial<FinancialEntity>): Observable<FinancialEntity> {
    return from(this.trpc.client.financialEntity.create.mutate(entity as any)) as unknown as Observable<FinancialEntity>;
  }

  updateEntity(id: string, entity: Partial<FinancialEntity>): Observable<FinancialEntity> {
    return from(this.trpc.client.financialEntity.update.mutate({ id, data: entity as any })) as unknown as Observable<FinancialEntity>;
  }

  deleteEntity(id: string): Observable<void> {
    return from(this.trpc.client.financialEntity.remove.mutate({ id }).then(() => undefined)) as Observable<void>;
  }
}
