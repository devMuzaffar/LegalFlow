/*
   RBAC Config

   Role-by-route access matrix. Each role maps every dashboard route to
   none, read or write access.

   Define Your Page-wise RBAC for each Role

   Access Types:
   Read - READ Only
   Write - CREATE + READ + UPDATE + DELETE
   none - None
*/

// Types
export type Role = 'MATTER_ADMIN' | 'LEAD_REVIEWER' | 'COMPLIANCE_AUDITOR';
export type Routes = 'matters' | 'review' | 'processing' | 'productions' | 'audit' | 'vault';
export type Access = 'none' | 'read' | 'write';
export type RequiredAccess = Exclude<Access, 'none'>;
export type PermissionRequirement = Routes | `${Routes}.${RequiredAccess}`;

// Constants
export const ROLE_LABELS: Record<Role, string> = {
    MATTER_ADMIN: 'Matter Admin',
    LEAD_REVIEWER: 'Lead Reviewer',
    COMPLIANCE_AUDITOR: 'Compliance Auditor',
};

export const ROLE_ACCESS: Record<Role, Record<Routes, Access>> = {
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
export function parseRequirement(req: PermissionRequirement): { route: Routes; level: RequiredAccess } {
    const [route, level] = req.split('.') as [Routes, RequiredAccess];
    return { route, level: level };
}