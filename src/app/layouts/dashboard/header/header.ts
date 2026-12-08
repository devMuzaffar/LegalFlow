/*
   Header

   Dashboard top bar. Hosts the sidebar trigger, filterable active matter
   switcher and the active reviewer role badge.
*/

import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthStore } from '@app/core/auth/auth.store';
import { ROLE_LABELS } from '@app/core/auth/rbac.config';
import { MATTERS } from '@pages/dashboard/workspace/overview/data/matters';
import { ReviewStore } from '@stores/dashboard/review-store';
import { Sidebar } from '@primeicons/angular/sidebar';
import { ButtonModule } from 'primeng/button';
import { Select } from 'primeng/select';
import { SidebarModule } from 'primeng/sidebar';

@Component({
  selector: 'app-header',
  imports: [FormsModule, ButtonModule, SidebarModule, Sidebar, Select],
  templateUrl: './header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  // Vars
  readonly reviewStore = inject(ReviewStore);
  readonly auth = inject(AuthStore);

  readonly activeMatterId = this.reviewStore.activeMatterId;
  readonly role = computed(() => {
    const currentRole = this.auth.currentRole();

    return currentRole ? ROLE_LABELS[currentRole] : 'Signed out';
  });
  readonly matterOptions = MATTERS.map((m) => ({ label: `${m.id} — ${m.name}`, value: m.id }));

  // Handlers
  onMatterChange(matterId: string): void {
    this.reviewStore.setActiveMatter(matterId);
  }
}
