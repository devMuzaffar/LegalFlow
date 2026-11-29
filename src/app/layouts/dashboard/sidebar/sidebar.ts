/*
   Dashboard Sidebar

   Navigation panel. Renders header, groups, items and footer from `NAV_GROUPS`;
   active state comes from `routerLinkActive`, not the data.
*/

import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { ChevronDown } from '@primeicons/angular/chevron-down';
import { PIcon } from '@primeicons/angular/p-icon';
import { MenuItem } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { Menu } from 'primeng/menu';
import { SidebarModule } from 'primeng/sidebar';
import { AuditActorRole } from '../../../pages/dashboard/governance/audit-logs/models/audit.models';
import { AuditStore } from '../../../pages/dashboard/governance/audit-logs/store/audit-store';
import { NAV_GROUPS } from '../menu-list';

// Constants
const ROLES: readonly AuditActorRole[] = ['Matter Admin', 'Lead Reviewer', 'Compliance Auditor'];

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.html',
  imports: [AvatarModule, Menu, SidebarModule, ChevronDown, PIcon, RouterLink, RouterLinkActive],
  styles: `
    :host {
      display: contents;
    }
  `,
})
export class DashboardSidebar {
  // Vars
  readonly audit = inject(AuditStore);
  readonly router = inject(Router);
  protected readonly navGroups = NAV_GROUPS;
  readonly activeRole = this.audit.actorRole;

  // Derived
  readonly userMenuItems = computed<MenuItem[]>(() => {
    const current = this.activeRole();

    return [
      {
        label: 'Switch Role',
        items: ROLES.map((role) => ({
          label: role,
          icon: current === role ? 'pi pi-check' : 'pi pi-user',
          command: () => this.audit.setActorRole(role),
        })),
      },
      { separator: true },
      {
        label: 'Sign out',
        icon: 'pi pi-sign-out',
        command: () => void this.router.navigate(['/auth/login']),
      },
    ];
  });
}