/*
   Header

   Dashboard top bar. Hosts the sidebar trigger and the active reviewer role
   badge.
*/

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Sidebar } from '@primeicons/angular/sidebar';
import { ButtonModule } from 'primeng/button';
import { SidebarModule } from 'primeng/sidebar';
import { ReviewStore } from '../../../pages/dashboard/workspace/document-review/store/review-store';

@Component({
  selector: 'app-header',
  imports: [ButtonModule, SidebarModule, Sidebar],
  templateUrl: './header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  // Vars
  private readonly reviewStore = inject(ReviewStore);

  readonly role = this.reviewStore.activeRole;
}
