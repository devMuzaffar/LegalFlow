/*
   RBAC Models

   Contracts for the access control matrix: the three governed roles, the
   capability categories and one permission row per capability.
*/

import { AuditActorRole } from '@app/pages/dashboard/governance/audit-logs/models/audit.models';

// Types
export type AppRole = AuditActorRole;
export type PermissionCategory = 'Workspace' | 'Discovery' | 'Governance';

export interface PermissionRow {
    code: string;
    capability: string;
    category: PermissionCategory;
    matterAdmin: boolean;
    leadReviewer: boolean;
    complianceAuditor: boolean;
}
