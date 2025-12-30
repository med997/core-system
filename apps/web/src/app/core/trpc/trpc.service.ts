import { Injectable } from '@angular/core';
import { createTRPCProxyClient, httpBatchLink, httpLink } from '@trpc/client';
import superjson from 'superjson';
import type { AppRouter } from './types';

@Injectable({
  providedIn: 'root',
})
export class TrpcService {
  private getAuthToken(): string | null {
    return localStorage.getItem('access_token');
  }

  // Create tRPC client - using httpLink instead of httpBatchLink to avoid batch format issues
  public readonly client = createTRPCProxyClient<AppRouter>({
    links: [
      httpLink({
        url: '/api/trpc',
        transformer: superjson,
        headers: () => {
          const token = this.getAuthToken();
          return token
            ? {
                Authorization: `Bearer ${token}`,
              }
            : {};
        },
      }),
    ],
  });
}

