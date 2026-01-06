import { Directive, Input, TemplateRef, ViewContainerRef, OnInit, OnDestroy, inject } from '@angular/core';
import { Subscription } from 'rxjs';
import { PermissionService } from '../services/permission.service';

/**
 * Structural directive to conditionally show/hide elements based on permissions
 * 
 * Usage:
 * <div *hasPermission="'inventory_items'; action: 'create'">Create Button</div>
 * <div *hasPermission="'inventory_items'; actions: ['create', 'update']">Action Buttons</div>
 */
@Directive({
  selector: '[hasPermission]',
  standalone: true
})
export class HasPermissionDirective implements OnInit, OnDestroy {
  private templateRef = inject(TemplateRef<any>);
  private viewContainer = inject(ViewContainerRef);
  private permissionService = inject(PermissionService);
  
  private subscription?: Subscription;
  private currentModule?: string;
  private currentAction?: string;
  private currentActions?: string[];

  @Input() set hasPermission(module: string) {
    this.currentModule = module;
    this.updateView();
  }

  @Input() set hasPermissionAction(action: string) {
    this.currentAction = action;
    this.updateView();
  }

  @Input() set hasPermissionActions(actions: string[]) {
    this.currentActions = actions;
    this.updateView();
  }

  ngOnInit() {
    // Subscribe to permission changes
    this.subscription = this.permissionService.permissions$.subscribe(() => {
      this.updateView();
    });
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  private updateView() {
    if (!this.currentModule) {
      this.viewContainer.clear();
      return;
    }

    let hasPermission = false;

    if (this.currentAction) {
      // Check single action
      hasPermission = this.permissionService.hasPermission(this.currentModule, this.currentAction);
    } else if (this.currentActions && this.currentActions.length > 0) {
      // Check if user has any of the specified actions
      hasPermission = this.permissionService.hasAnyPermission(
        this.currentModule,
        this.currentActions as any
      );
    } else {
      // Default: check view permission
      hasPermission = this.permissionService.hasPermission(this.currentModule, 'view');
    }

    if (hasPermission) {
      this.viewContainer.createEmbeddedView(this.templateRef);
    } else {
      this.viewContainer.clear();
    }
  }
}

