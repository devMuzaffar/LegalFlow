/*
   Workspace Routes
*/

import { Routes } from '@angular/router';

/** Workspace module routes. Paths are flat so sidebar links can stay short. */
export const workspaceRoutes: Routes = [
    {
        path: 'overview',
        loadComponent: () => import('./overview/overview').then((m) => m.Overview),
    },
    {
        path: 'matters',
        data: { permission: 'matters.read' },
        loadComponent: () => import('./matters/matters').then((m) => m.Matters),
    },
    {
        path: 'document-review',
        data: { permission: 'review.read' },
        loadComponent: () =>
            import('./document-review/document-review').then((m) => m.DocumentReview),
    },
];
