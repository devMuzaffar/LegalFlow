/*
   Root Routes
*/

import { Routes } from '@angular/router';

export const routes: Routes = [
    // Auth Pages
    {
        path: 'auth',
        loadComponent: () => import('@layouts/auth/auth-layout').then(m => m.AuthLayout),
        loadChildren: () => import('@pages/auth/auth.routes').then(m => m.authRoutes),
    },
    // Dashboard Pages
    { path: '', pathMatch: 'full', redirectTo: 'overview' },
    {
        path: '',
        loadComponent: () => import('@layouts/dashboard/dashboard-layout').then(m => m.DashboardLayout),
        loadChildren: () => import('@pages/dashboard/dashboard.routes').then(m => m.dashboardRoutes),
    },
    // Error Page
    {
        path: '**',
        loadComponent: () => import('@pages/not-found/not-found').then(m => m.NotFound),
    },
];