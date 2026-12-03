/*
   RBAC Config

   Role-by-feature access matrix. Each role maps every dashboard feature to
   none, read or write access.

   Access Types:
   Read - READ Only
   Write - CREATE + READ + UPDATE + DELETE
   none - None
*/

// Types
export type Role = 'MATTER_ADMIN' | 'LEAD_REVIEWER' | 'COMPLIANCE_AUDITOR';
export type Feature = 'matters' | 'review' | 'processing' | 'productions' | 'audit' | 'vault';
export type Access = 'none' | 'read' | 'write';
export type RequiredAccess = Exclude<Access, 'none'>;
export type PermissionRequirement = Feature | `${Feature}:${RequiredAccess}`;

// Constants
export const ROLE_LABELS: Record<Role, string> = {
    MATTER_ADMIN: 'Matter Admin',
    LEAD_REVIEWER: 'Lead Reviewer',
    COMPLIANCE_AUDITOR: 'Compliance Auditor',
};

export const ROLE_ACCESS: Record<Role, Record<Feature, Access>> = {
    MATTER_ADMIN: {
        matters: 'write',
        review: 'write',
        processing: 'write',
        productions: 'write',
        audit: 'write',
        vault: 'write'
    },
    LEAD_REVIEWER: {
        matters: 'read',
        review: 'write',
        processing: 'read',
        productions: 'write',
        audit: 'read',
        vault: 'read'
    },
    COMPLIANCE_AUDITOR: {
        matters: 'read',
        review: 'read',
        processing: 'read',
        productions: 'read',
        audit: 'read',
        vault: 'none'
    },
};

// Helpers
export function parseRequirement(req: PermissionRequirement): { feature: Feature; level: RequiredAccess } {
    const [feature, level] = req.split(':') as [Feature, RequiredAccess | undefined];
    return { feature, level: level ?? 'read' };
}