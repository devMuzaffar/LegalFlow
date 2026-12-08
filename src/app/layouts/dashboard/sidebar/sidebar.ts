/*
   Dashboard Sidebar

   Navigation panel. Renders header, groups, items and footer from `NAV_GROUPS`;
   active state comes from `routerLinkActive`, not the data.
*/

import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthStore } from '@app/core/auth/auth.store';
import { ROLE_LABELS, Role } from '@app/core/auth/rbac.config';
import { ChevronDown } from '@primeicons/angular/chevron-down';
import { PIcon } from '@primeicons/angular/p-icon';
import { MenuItem } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { Menu } from 'primeng/menu';
import { SidebarModule } from 'primeng/sidebar';
import { NAV_GROUPS } from '../menu-list';

// Constants
const ROLES: readonly Role[] = ['MATTER_ADMIN', 'LEAD_REVIEWER', 'COMPLIANCE_AUDITOR'];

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
  readonly auth = inject(AuthStore);

  // Derived
  readonly activeRole = computed(() => {
    const role = this.auth.currentRole();

    return role ? ROLE_LABELS[role] : 'Signed out';
  });

  readonly navGroups = computed(() =>
    NAV_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          item.permission === 'authenticated' || this.auth.can(item.permission),
      ),
    })).filter((group) => group.items.length > 0),
  );

  readonly userMenuItems = computed<MenuItem[]>(() => {
    const current = this.auth.currentRole();

    return [
      {
        label: 'Switch Role',
        items: ROLES.map((role) => ({
          label: ROLE_LABELS[role],
          icon: current === role ? 'pi pi-check' : 'pi pi-user',
          command: () => this.onSwitchRole(role),
        })),
      },
      { separator: true },
      {
        label: 'Sign out',
        icon: 'pi pi-sign-out',
        command: () => this.onLogout(),
      },
    ];
  });

  // Handlers
  onSwitchRole(role: Role): void {
    this.auth.switchRole(role);
  }

  onLogout(): void {
    this.auth.logout();
  }
}
