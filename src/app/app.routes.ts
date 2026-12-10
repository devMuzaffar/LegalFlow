/*
   Root Routes
*/

import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { permissionGuard } from './core/guards/permission.guard';

export const routes: Routes = [
    // Auth Pages
    {
        path: 'auth',
        canActivate: [guestGuard],
        loadComponent: () => import('@layouts/auth/auth-layout').then(m => m.AuthLayout),
        loadChildren: () => import('@pages/auth/auth.routes').then(m => m.authRoutes),
    },
    {
        path: 'forbidden',
        canActivate: [authGuard],
        loadComponent: () => import('@pages/forbidden/forbidden').then(m => m.Forbidden),
    },
    // Dashboard Pages
    { path: '', pathMatch: 'full', redirectTo: 'overview' },
    {
        path: '',
        canActivate: [authGuard],
        canActivateChild: [permissionGuard],
        loadComponent: () => import('@layouts/dashboard/dashboard-layout').then(m => m.DashboardLayout),
        loadChildren: () => import('@pages/dashboard/dashboard.routes').then(m => m.dashboardRoutes),
    },
    // Error Page
    {
        path: '**',
        loadComponent: () => import('@pages/not-found/not-found').then(m => m.NotFound),
    },
];
