import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { TrpcService } from '../trpc/trpc.service';

export interface BusinessContext {
  id: string;
  name: string;
  email?: string;
  phone?: string;
}

export interface BranchContext {
  id: string;
  code: string;
  nameAr: string;
  nameEn?: string;
  businessId: string;
}

export interface ContextState {
  business: BusinessContext | null;
  branch: BranchContext | null;
  availableBranches: BranchContext[];
}

@Injectable({
  providedIn: 'root'
})
export class ContextService {
  private trpc = inject(TrpcService);
  
  private contextSubject = new BehaviorSubject<ContextState>({
    business: null,
    branch: null,
    availableBranches: []
  });
  
  public context$: Observable<ContextState> = this.contextSubject.asObservable();
  
  constructor() {
    this.loadInitialContext();
  }

  /**
   * Load initial context from user's business and authorized branches
   */
  async loadInitialContext() {
    try {
      // Get user's business (from user profile)
      const userProfile: any = await this.trpc.client.users.getMyProfile.query().catch(() => null);
      
      if (userProfile?.business) {
        const business: BusinessContext = {
          id: userProfile.business.id,
          name: userProfile.business.name,
          email: userProfile.business.email,
          phone: userProfile.business.phone
        };

        // Get user's authorized branches based on user scopes
        const branches = await this.trpc.client.organization.getUserAllowedBranches.query();

        const availableBranches: BranchContext[] = branches.map((branch: any) => ({
          id: branch.id,
          code: branch.code,
          nameAr: branch.nameAr,
          nameEn: branch.nameEn,
          businessId: branch.businessId || branch.business?.id || business.id
        }));

        // Try to restore saved branch from localStorage, otherwise use first branch
        let defaultBranch: BranchContext | null = null;
        const savedBranchId = localStorage.getItem('selectedBranchId');
        
        if (savedBranchId && availableBranches.length > 0) {
          // Try to find the saved branch in available branches
          const savedBranch = availableBranches.find(b => b.id === savedBranchId);
          if (savedBranch) {
            defaultBranch = savedBranch;
          }
        }
        
        // If no saved branch found or no saved branch ID, use first branch
        if (!defaultBranch && availableBranches.length > 0) {
          defaultBranch = availableBranches[0];
        }

        this.updateContext({
          business,
          branch: defaultBranch,
          availableBranches
        });
        
        // Save the default branch to localStorage if one was selected
        if (defaultBranch) {
          localStorage.setItem('selectedBranchId', defaultBranch.id);
        }
      }
    } catch (error) {
      console.error('Error loading initial context:', error);
    }
  }

  /**
   * Update business context
   */
  setBusiness(business: BusinessContext) {
    const current = this.contextSubject.value;
    this.updateContext({
      ...current,
      business
    });
  }

  /**
   * Update branch context
   */
  setBranch(branch: BranchContext | null) {
    const current = this.contextSubject.value;
    this.updateContext({
      ...current,
      branch
    });
    
    // Store in localStorage for persistence
    if (branch) {
      localStorage.setItem('selectedBranchId', branch.id);
    } else {
      localStorage.removeItem('selectedBranchId');
    }
  }

  /**
   * Get current business ID
   */
  getCurrentBusinessId(): string | null {
    return this.contextSubject.value.business?.id || null;
  }

  /**
   * Get current branch ID
   */
  getCurrentBranchId(): string | null {
    return this.contextSubject.value.branch?.id || null;
  }

  /**
   * Get current context
   */
  getCurrentContext(): ContextState {
    return this.contextSubject.value;
  }

  /**
   * Refresh branches list
   */
  async refreshBranches() {
    try {
      const branches = await this.trpc.client.organization.getUserAllowedBranches.query();

      const currentBusinessId = this.getCurrentBusinessId();
      const availableBranches: BranchContext[] = branches.map((branch: any) => ({
        id: branch.id,
        code: branch.code,
        nameAr: branch.nameAr,
        nameEn: branch.nameEn,
        businessId: branch.businessId || branch.business?.id || currentBusinessId || ''
      }));

      const current = this.contextSubject.value;
      this.updateContext({
        ...current,
        availableBranches
      });
    } catch (error) {
      console.error('Error refreshing branches:', error);
    }
  }

  private updateContext(context: ContextState) {
    this.contextSubject.next(context);
  }
}

