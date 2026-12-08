/*
   Menu List

   Sidebar navigation model: 
   icons, 
   labels, 
   routes
   badges grouped into
   permission
   sections. Active state is resolved at render time by `routerLinkActive`.

   Define Permissions from Core Here for each route
*/

import { PermissionRequirement } from '@app/core/auth/rbac.config';

// Types
export type NavPermission = PermissionRequirement | 'authenticated';

export interface NavItem {
    icon: string;
    label: string;
    route: string;
    permission: NavPermission;
    isActive?: boolean;
    badge?: string;
    subItems?: { label: string; route: string; isActive?: boolean }[];
}

export interface NavGroup {
    label: string;
    items: NavItem[];
}

// Menu List
export const NAV_GROUPS: NavGroup[] = [
    {
        label: 'Workspace',
        items: [
            {
                icon: 'chart-pie',
                label: 'ECA Overview',
                route: '/overview',
                permission: 'authenticated',
            },
            {
                icon: 'briefcase',
                label: 'Matters & Holds',
                route: '/matters',
                permission: 'matters.read',
            },
            {
                icon: 'file-check',
                label: 'Review & Search',
                route: '/document-review',
                permission: 'review.read',
                // badge: 'AI',
            },
        ],
    },
    {
        label: 'Discovery',
        items: [
            {
                icon: 'cog',
                label: 'Processing & Dedup',
                route: '/processing-jobs',
                permission: 'processing.read',
            },
            {
                icon: 'file-export',
                label: 'Productions',
                route: '/production-exports',
                permission: 'productions.read',
            },
        ],
    },
    {
        label: 'Governance',
        items: [
            {
                icon: 'history',
                label: 'Audit Logs',
                route: '/audit-logs',
                permission: 'audit.read',
            },
            {
                icon: 'key',
                label: 'BYOK AI Vault',
                route: '/byok-vault',
                permission: 'vault.read',
            },
            {
                icon: 'shield',
                label: 'Access Control',
                route: '/access-control',
                permission: 'authenticated',
            },
        ],
    },
];
