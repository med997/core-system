
import { Injectable, inject } from '@angular/core';
import { Observable, from } from 'rxjs';
import { TrpcService } from '../trpc/trpc.service';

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
    type: 'generation_distribution' | 'solar' | 'distribution_only' | 'generation_only';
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
  private trpc = inject(TrpcService);

  // Business
  getMyBusiness(): Observable<Business | null> {
    return from(this.trpc.client.organizations.findMyBusiness.query()) as unknown as Observable<Business | null>;
  }

  createMyBusiness(data: any): Observable<Business> {
    return from(this.trpc.client.organizations.createMyBusiness.mutate(data)) as unknown as Observable<Business>;
  }

  updateMyBusiness(data: any): Observable<Business> {
    return from(this.trpc.client.organizations.updateMyBusiness.mutate(data)) as unknown as Observable<Business>;
  }

  // Stations
  getStations(): Observable<Station[]> {
    return from(this.trpc.client.organizations.getStations.query()) as unknown as Observable<Station[]>;
  }

  getStation(id: string): Observable<Station | null> {
    return from(this.trpc.client.organizations.getStation.query({ id })) as unknown as Observable<Station | null>;
  }

  createStation(data: any): Observable<Station> {
    return from(this.trpc.client.organizations.createStation.mutate(data)) as unknown as Observable<Station>;
  }

  updateStation(id: string, data: any): Observable<Station> {
    return from(this.trpc.client.organizations.updateStation.mutate({ id, data })) as unknown as Observable<Station>;
  }

  deleteStation(id: string): Observable<void> {
    return from(this.trpc.client.organizations.deleteStation.mutate({ id }).then(() => undefined)) as Observable<void>;
  }
}
