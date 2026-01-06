# Business & Scope Integration Guide

## Overview
This document outlines how all features from backend to frontend are integrated with our business and scope strategy.

## Backend Integration

### 1. Business ID Filtering
All inventory APIs automatically filter by `businessId` from user context:

```typescript
// Helper function in inventory.router.ts
async function getBusinessId(prisma: any, userId?: string): Promise<string> {
  if (userId) {
    const user = await prisma.coreUser.findUnique({
      where: { id: userId },
      include: { business: true },
    });
    if (user?.businessId) return user.businessId;
  }
  // Fallback to first business
  const business = await prisma.coreBusiness.findFirst({
    orderBy: { createdAt: 'asc' },
  });
  if (business) return business.id;
  throw new Error('No business found');
}
```

### 2. API Pattern
All inventory APIs follow this pattern:

```typescript
.query(async ({ input, ctx }) => {
  const prisma = ctx.prisma as any;
  const businessId = input?.businessId || await getBusinessId(prisma, ctx.user?.id);
  
  const where: any = { businessId }; // Always filter by businessId
  // ... rest of query logic
})
```

### 3. Security Checks
All `findOne` operations include security checks:

```typescript
.findOne: publicProcedure
  .input(z.object({ id: z.string(), businessId: z.string().optional() }))
  .query(async ({ input, ctx }) => {
    const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
    
    const item = await prisma.inv_items.findUnique({
      where: { id: input.id },
    });
    
    // Security check: ensure item belongs to user's business
    if (item && item.businessId !== businessId) {
      throw new Error('Item not found or access denied');
    }
    
    return item;
  })
```

## Frontend Integration

### 1. Context Service
The `ContextService` manages current business and branch context:

```typescript
import { ContextService } from '../../core/services/context.service';

export class MyComponent {
  private contextService = inject(ContextService);
  
  ngOnInit() {
    // Subscribe to context changes
    this.contextService.context$.subscribe(context => {
      this.currentBusiness = context.business;
      this.currentBranch = context.branch;
    });
  }
  
  getBusinessId(): string | null {
    return this.contextService.getCurrentBusinessId();
  }
  
  getBranchId(): string | null {
    return this.contextService.getCurrentBranchId();
  }
}
```

### 2. API Calls Pattern
All frontend components should pass `businessId` (and optionally `branchId`) to API calls:

```typescript
async loadItems() {
  const businessId = this.contextService.getCurrentBusinessId();
  const branchId = this.contextService.getCurrentBranchId();
  
  const result = await this.trpc.client.inventory.items.findAll.query({
    businessId: businessId || undefined, // Backend will auto-fill if not provided
    // ... other filters
  });
  
  this.items = result.items;
}
```

### 3. Branch Filtering
When branch is selected, filter data by branch:

```typescript
async loadWarehouses() {
  const businessId = this.contextService.getCurrentBusinessId();
  const branchId = this.contextService.getCurrentBranchId();
  
  const where: any = {};
  if (businessId) where.businessId = businessId;
  if (branchId) where.branchId = branchId; // Filter by branch if selected
  
  const warehouses = await this.trpc.client.inventory.warehouses.findAll.query({
    businessId,
    branchId: branchId || undefined,
  });
}
```

## User Scopes & Permissions

### 1. Scope Types
User scopes are defined in `CoreUserScope`:
- `business`: Access to all branches in a business
- `branch`: Access to specific branch

**Note:** Stations are NOT part of the scope/permission system. Stations are used for operations management (e.g., power generation, distribution). Users get access to stations through their business or branch scopes.

### 2. Getting Authorized Branches
```typescript
// Backend: organization.router.ts
getUserAllowedBranches: publicProcedure.query(async ({ ctx }) => {
  // Returns only branches user has access to based on scopes
  // Scopes are: 'business' or 'branch' (NOT 'station')
  const branches = await prisma.coreBranch.findMany({
    where: {
      id: { in: branchIds }, // Filtered by user scopes
      isActive: true,
    },
    include: { business: true },
  });
  return branches;
})
```

### 2.1. Getting Stations (Operations Management)
```typescript
// Stations are derived from business/branch scopes, not direct station scopes
getUserAllowedStations: publicProcedure.query(async ({ input, ctx }) => {
  // Returns stations based on user's business/branch scopes
  // If user has 'business' scope → all stations in that business
  // If user has 'branch' scope → all stations in that branch
  // Note: No direct 'station' scope exists
})
```

### 3. Frontend Usage
```typescript
// ContextService automatically loads authorized branches
async loadInitialContext() {
  const branches = await this.trpc.client.organization.getUserAllowedBranches.query();
  // Only shows branches user has access to
}
```

## Checklist for New Features

### Backend
- [ ] All queries filter by `businessId` from user context
- [ ] All `findOne` operations include security check
- [ ] All mutations set `businessId` automatically
- [ ] Branch/station filtering is implemented where needed

### Frontend
- [ ] Component injects `ContextService`
- [ ] Component subscribes to `context$` observable
- [ ] API calls include `businessId` from context
- [ ] Branch filtering is applied when branch is selected
- [ ] UI shows current business/branch context

## Examples

### Example 1: Items List Component
```typescript
export class ItemsListComponent implements OnInit {
  private contextService = inject(ContextService);
  private trpc = inject(TrpcService);
  
  items: any[] = [];
  currentBusinessId: string | null = null;
  
  ngOnInit() {
    this.contextService.context$.subscribe(context => {
      this.currentBusinessId = context.business?.id || null;
      this.loadItems();
    });
  }
  
  async loadItems() {
    const result = await this.trpc.client.inventory.items.findAll.query({
      businessId: this.currentBusinessId || undefined,
    });
    this.items = result.items;
  }
}
```

### Example 2: Warehouse Component with Branch Filter
```typescript
export class WarehousesListComponent implements OnInit {
  private contextService = inject(ContextService);
  
  warehouses: any[] = [];
  currentBranchId: string | null = null;
  
  ngOnInit() {
    this.contextService.context$.subscribe(context => {
      this.currentBranchId = context.branch?.id || null;
      this.loadWarehouses();
    });
  }
  
  async loadWarehouses() {
    const businessId = this.contextService.getCurrentBusinessId();
    const branchId = this.contextService.getCurrentBranchId();
    
    const warehouses = await this.trpc.client.inventory.warehouses.findAll.query({
      businessId: businessId || undefined,
      branchId: branchId || undefined, // Filter by branch if selected
    });
    
    this.warehouses = warehouses;
  }
}
```

## Migration Notes

### From Company to Business
- `CoreCompany` has been merged into `CoreBusiness`
- All references to `companyId` should use `businessId`
- `CoreBranch` now links to `CoreBusiness` via `businessId`
- User scopes use `scopeType: 'business'` instead of `'company'`

