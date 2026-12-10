/*
   Dashboard Layout

   Authenticated shell. Owns the sidebar open/collapse state and the scrollable
   12-column page grid; header and footer sit outside that grid.
*/

import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { SidebarModule } from 'primeng/sidebar';
import { SkeletonModule } from 'primeng/skeleton';
import { Header } from './header/header';
import { DashboardSidebar } from './sidebar/sidebar';

@Component({
  selector: 'app-dashboard-layout',
  imports: [RouterOutlet, SidebarModule, Header, DashboardSidebar, SkeletonModule],
  templateUrl: './dashboard-layout.html',
})
export class DashboardLayout implements OnInit {
  // Vars
  readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  protected readonly isMobile = signal(false);
  protected readonly open = signal(true);
  protected readonly year = new Date().getFullYear();
  protected readonly isNavigating = computed(() => this.router.currentNavigation() !== null);

  // Mobile Logic
  ngOnInit(): void {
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
}