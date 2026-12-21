/*
   Dashboard Layout

   Authenticated shell. Owns the sidebar open/collapse state and the scrollable
   12-column page grid; header and footer sit outside that grid.
*/

import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LegalFlowStore } from '@core/stores/legal-flow.store';
import { MessageService } from 'primeng/api';
import { SidebarModule } from 'primeng/sidebar';
import { Header } from './header/header';
import { DashboardSidebar } from './sidebar/sidebar';

@Component({
  selector: 'app-dashboard-layout',
  imports: [RouterOutlet, SidebarModule, Header, DashboardSidebar],
  templateUrl: './dashboard-layout.html',
})
export class DashboardLayout implements OnInit {
  // Vars
  readonly destroyRef = inject(DestroyRef);
  private readonly legalFlow = inject(LegalFlowStore);
  private readonly toast = inject(MessageService);
  protected readonly isMobile = signal(false);
  protected readonly open = signal(true);
  protected readonly year = new Date().getFullYear();

  // Mobile Logic
  ngOnInit(): void {
    void this.legalFlow.loadWorkspace().catch(() => {
      this.toast.add({
        severity: 'error',
        summary: 'Workspace Load Failed',
        detail: 'Could not load matters and audit logs from Supabase.',
      });
    });

    if (typeof window === 'undefined') return;

    const mql = window.matchMedia('(max-width: 1023px)');
    this.isMobile.set(mql.matches);
    this.open.set(!mql.matches);

    const listener = (e: MediaQueryListEvent) => {
      this.isMobile.set(e.matches);
      this.open.set(!e.matches);
    };
    mql.addEventListener('change', listener);
    this.destroyRef.onDestroy(() => mql.removeEventListener('change', listener));
  }

  // Handlers
  onNavSelected(): void {
    if (this.isMobile()) {
      this.open.set(false);
    }
  }
}