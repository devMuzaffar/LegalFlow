/* 
   Main RBAC File

   Add / Remove Role
   Add / Remove Role's Permissions
   Add / Remove Role's Name
*/

// Roles
export type Role = 'MATTER_ADMIN' | 'LEAD_REVIEWER' | 'COMPLIANCE_AUDITOR';

// Permissions
export type Permission =
    | 'doc:code'
    | 'doc:reverse_ai'
    | 'hold:remind'
    | 'hold:release'
    | 'production:create'
    | 'audit:verify'
    | 'vault:read'
    | 'vault:write';

// Role Names
export const ROLE_LABELS: Record<Role, string> = {
    MATTER_ADMIN: 'Matter Admin',
    LEAD_REVIEWER: 'Lead Reviewer',
    COMPLIANCE_AUDITOR: 'Compliance Auditor',
};

// Role's Permissions
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
    MATTER_ADMIN: [
        'doc:code',
        'doc:reverse_ai',
        'hold:remind',
        'hold:release',
        'production:create',
        'audit:verify',
        'vault:read',
        'vault:write',
    ],
    LEAD_REVIEWER: [
        'doc:code',
        'doc:reverse_ai',
        'hold:remind',
        'production:create',
        'audit:verify',
        'vault:read',
    ],
    COMPLIANCE_AUDITOR: ['audit:verify'],
};