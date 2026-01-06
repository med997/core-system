# Permissions System Guide

This guide explains how to use the screen-based permissions system in the application.

## Overview

The permissions system links screens (routes) to CRUD operations (Create, Read, Update, Delete) and other actions. Each screen is mapped to a permission module, and users can be granted specific actions on those modules through roles.

## Architecture

### Components

1. **ScreenRegistryService** - Maps routes to permission modules and actions
2. **PermissionService** - Checks if user has specific permissions
3. **PermissionGuard** - Protects routes based on permissions
4. **HasPermissionDirective** - Conditionally shows/hides UI elements

## Usage

### 1. Route Protection

Add the `PermissionGuard` to routes that need permission checks:

```typescript
// app.routes.ts
import { PermissionGuard } from './core/guards/permission.guard';

export const appRoutes: Route[] = [
  {
    path: 'inventory/items',
    component: ItemsListComponent,
    canActivate: [AuthGuard, PermissionGuard], // Add PermissionGuard
    data: { animation: 'ItemsList' }
  }
];
```

The guard automatically checks if the user has `view` permission for the screen's module.

### 2. UI Element Visibility

Use the `hasPermission` directive to conditionally show/hide elements:

```html
<!-- Check single action -->
<button *hasPermission="'inventory_items'; hasPermissionAction: 'create'">
  Create Item
</button>

<!-- Check multiple actions (shows if user has ANY) -->
<div *hasPermission="'inventory_items'; hasPermissionActions: ['create', 'update']">
  <button>Create</button>
  <button>Update</button>
</div>

<!-- Default: checks 'view' permission -->
<div *hasPermission="'inventory_items'">
  This content requires view permission
</div>
```

### 3. Programmatic Permission Checks

Use `PermissionService` in components:

```typescript
import { PermissionService } from '@core/services/permission.service';

export class MyComponent {
  private permissionService = inject(PermissionService);

  canCreate() {
    return this.permissionService.hasPermission('inventory_items', 'create');
  }

  canUpdate() {
    return this.permissionService.hasPermission('inventory_items', 'update');
  }

  canDelete() {
    return this.permissionService.hasPermission('inventory_items', 'delete');
  }

  // Check multiple actions
  canModify() {
    return this.permissionService.hasAnyPermission('inventory_items', ['create', 'update']);
  }

  // Check screen access
  canAccessScreen() {
    return this.permissionService.canAccessScreen('inventory/items');
  }
}
```

### 4. Registering New Screens

Add new screens to `ScreenRegistryService`:

```typescript
// screen-registry.service.ts
private screenPermissions: Map<string, ScreenPermission> = new Map([
  // ... existing screens
  ['my-new-screen', { 
    module: 'my_module', 
    actions: ['view', 'create', 'update', 'delete'] 
  }],
]);
```

## Permission Actions

Available actions:
- `view` - View/read access
- `create` - Create new records
- `update` - Edit existing records
- `delete` - Delete records
- `post` - Post/approve records (for journal entries, etc.)
- `approve` - Approve records
- `pay` - Process payments
- `void` - Void/cancel records
- `export` - Export data

## Permission Format

Permissions are stored in the format: `{module}.{action}`

Examples:
- `inventory_items.view`
- `inventory_items.create`
- `inventory_items.update`
- `inventory_items.delete`

## Setting Up Permissions

### 1. Create Permissions in Database

Permissions are created through the permissions management UI or API:

```typescript
// Example: Create permissions for inventory items
await prisma.corePermission.createMany({
  data: [
    { module: 'inventory_items', action: 'view', name: 'View Items', code: 'inventory_items.view' },
    { module: 'inventory_items', action: 'create', name: 'Create Items', code: 'inventory_items.create' },
    { module: 'inventory_items', action: 'update', name: 'Update Items', code: 'inventory_items.update' },
    { module: 'inventory_items', action: 'delete', name: 'Delete Items', code: 'inventory_items.delete' },
  ]
});
```

### 2. Assign Permissions to Roles

Assign permissions to roles through the role management UI:

```typescript
// Assign permissions to a role
await prisma.coreRolePermission.createMany({
  data: [
    { roleId: 'role-id', permissionId: 'permission-view-id' },
    { roleId: 'role-id', permissionId: 'permission-create-id' },
    // ...
  ]
});
```

### 3. Assign Roles to Users

Users get permissions through their assigned roles.

## Owner Users

Users with `isOwner: true` automatically have all permissions. The system returns all available permissions for owners.

## Best Practices

1. **Always check permissions before showing actions** - Use the directive or service
2. **Protect routes with PermissionGuard** - Don't rely only on UI hiding
3. **Use specific actions** - Don't use generic "admin" permissions
4. **Group related screens** - Use consistent module names
5. **Document new screens** - Add them to ScreenRegistryService

## Example: Complete Component

```typescript
import { Component, inject } from '@angular/core';
import { PermissionService } from '@core/services/permission.service';
import { HasPermissionDirective } from '@core/directives/has-permission.directive';

@Component({
  selector: 'app-items-list',
  standalone: true,
  imports: [HasPermissionDirective],
  template: `
    <div>
      <h1>Items</h1>
      
      <!-- Show create button only if user has create permission -->
      <button 
        *hasPermission="'inventory_items'; hasPermissionAction: 'create'"
        (click)="createItem()">
        Create Item
      </button>

      <table>
        <tr *ngFor="let item of items">
          <td>{{ item.name }}</td>
          <td>
            <!-- Show edit button only if user has update permission -->
            <button 
              *hasPermission="'inventory_items'; hasPermissionAction: 'update'"
              (click)="editItem(item)">
              Edit
            </button>
            
            <!-- Show delete button only if user has delete permission -->
            <button 
              *hasPermission="'inventory_items'; hasPermissionAction: 'delete'"
              (click)="deleteItem(item)">
              Delete
            </button>
          </td>
        </tr>
      </table>
    </div>
  `
})
export class ItemsListComponent {
  private permissionService = inject(PermissionService);
  items: any[] = [];

  canCreate() {
    return this.permissionService.hasPermission('inventory_items', 'create');
  }

  createItem() {
    if (!this.canCreate()) {
      alert('You do not have permission to create items');
      return;
    }
    // Create logic
  }

  editItem(item: any) {
    if (!this.permissionService.hasPermission('inventory_items', 'update')) {
      alert('You do not have permission to update items');
      return;
    }
    // Edit logic
  }

  deleteItem(item: any) {
    if (!this.permissionService.hasPermission('inventory_items', 'delete')) {
      alert('You do not have permission to delete items');
      return;
    }
    // Delete logic
  }
}
```

## API Endpoints

### Get Current User Permissions

```typescript
// Automatically called by PermissionService on login
const permissions = await trpc.client.auth.getMyPermissions.query();
// Returns: [{ module: 'inventory_items', action: 'view', code: 'inventory_items.view' }, ...]
```

## Troubleshooting

### Permissions not loading
- Check if user is logged in
- Verify JWT token is valid
- Check server logs for errors

### Permission checks always return false
- Verify permissions are assigned to user's roles
- Check if screen is registered in ScreenRegistryService
- Ensure permission codes match (module.action format)

### Route not protected
- Ensure PermissionGuard is added to route's canActivate array
- Check if route path matches registered screen path

