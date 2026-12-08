/*
   Governance Routes
*/

import { Routes } from '@angular/router';

/** Governance module routes. Paths match sidebar links directly. */
export const governanceRoutes: Routes = [
    {
        path: 'audit-logs',
        data: { permission: 'audit.read' },
        loadComponent: () => import('./audit-logs/audit-logs').then((m) => m.AuditLogs),
    },
    {
        path: 'byok-vault',
        data: { permission: 'vault.read' },
        loadComponent: () => import('./byok-vault/byok-vault').then((m) => m.ByokVault),
    },
    {
        path: 'access-control',
        loadComponent: () =>
            import('./access-control/access-control').then((m) => m.AccessControl),
    },
];
