/*
   Header

   Dashboard top bar. Hosts the sidebar trigger, filterable active matter
   switcher and the active reviewer role badge.
*/

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Sidebar } from '@primeicons/angular/sidebar';
import { ButtonModule } from 'primeng/button';
import { Select } from 'primeng/select';
import { SidebarModule } from 'primeng/sidebar';
import { MATTERS } from '@app/pages/dashboard/workspace/overview/data/matters';
import { ReviewStore } from '@app/stores/review-store';

@Component({
  selector: 'app-header',
  imports: [FormsModule, ButtonModule, SidebarModule, Sidebar, Select],
  templateUrl: './header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  // Vars
  readonly reviewStore = inject(ReviewStore);

  readonly activeMatterId = this.reviewStore.activeMatterId;
  readonly role = this.reviewStore.activeRole;
  readonly matterOptions = MATTERS.map((m) => ({ label: `${m.id} — ${m.name}`, value: m.id }));

  // Handlers
  onMatterChange(matterId: string): void {
    this.reviewStore.setActiveMatter(matterId);
  }
}
