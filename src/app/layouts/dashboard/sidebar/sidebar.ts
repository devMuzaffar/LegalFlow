/*
   Dashboard Sidebar

   Navigation panel. Renders header, groups, items and footer from `NAV_GROUPS`;
   active state comes from `routerLinkActive`, not the data.
*/

import { Component, computed, inject, output } from '@angular/core';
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
  readonly navSelected = output<void>();

  // Derived
  readonly userName = computed(() => {
    const user = this.auth.user();
    return user?.full_name?.trim() || user?.email || 'Signed out';
  });

  readonly userInitials = computed(() => {
    const name = this.userName();
    if (name === 'Signed out') return '?';

    const parts = name.split(/\s+/).filter(Boolean);
    return parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : name.slice(0, 2).toUpperCase();
  });

  readonly activeRole = computed(() => {
    const role = this.auth.role();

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
    const current = this.auth.role();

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
  onNavSelect(hasSubItems = false): void {
    if (!hasSubItems) {
      this.navSelected.emit();
    }
  }

  onSwitchRole(role: Role): void {
    void this.auth.switchDemoRole(role);
  }

  onLogout(): void {
    void this.auth.logout();
  }
}
