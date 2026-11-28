/*
   RBAC Matrix Data

   Ten deterministic permissions that enforce separation of duties between
   Matter Admin, Lead Reviewer and Compliance Auditor.
*/

import { PermissionRow } from '../models/rbac.models';

// Permission Matrix
export const PERMISSION_MATRIX: readonly PermissionRow[] = [
    {
        code: 'overview:view',
        capability: 'View ECA Command Center',
        category: 'Workspace',
        matterAdmin: true,
        leadReviewer: true,
        complianceAuditor: true,
    },
    {
        code: 'matters:manage_holds',
        capability: 'Issue / Release Legal Holds',
        category: 'Workspace',
        matterAdmin: true,
        leadReviewer: false,
        complianceAuditor: false,
    },
    {
        code: 'review:view',
        capability: 'Inspect Evidence & Threads',
        category: 'Workspace',
        matterAdmin: true,
        leadReviewer: true,
        complianceAuditor: true,
    },
    {
        code: 'review:code',
        capability: 'Save Responsiveness & Privilege Coding',
        category: 'Workspace',
        matterAdmin: true,
        leadReviewer: true,
        complianceAuditor: false,
    },
    {
        code: 'ai:reverse',
        capability: 'Confirm or Reverse AI Findings',
        category: 'Workspace',
        matterAdmin: true,
        leadReviewer: true,
        complianceAuditor: false,
    },
    {
        code: 'processing:retry',
        capability: 'Retry OCR / Ingestion Exceptions',
        category: 'Discovery',
        matterAdmin: true,
        leadReviewer: false,
        complianceAuditor: false,
    },
    {
        code: 'production:export',
        capability: 'Export Bates Manifests & Privilege Logs',
        category: 'Discovery',
        matterAdmin: true,
        leadReviewer: true,
        complianceAuditor: false,
    },
    {
        code: 'audit:view_verify',
        capability: 'View & Verify SHA-256 Audit Chain',
        category: 'Governance',
        matterAdmin: true,
        leadReviewer: true,
        complianceAuditor: true,
    },
    {
        code: 'vault:manage',
        capability: 'Encrypt / Rotate / Purge BYOK Keys',
        category: 'Governance',
        matterAdmin: true,
        leadReviewer: false,
        complianceAuditor: false,
    },
    {
        code: 'rbac:view',
        capability: 'Inspect Access Control Matrix',
        category: 'Governance',
        matterAdmin: true,
        leadReviewer: true,
        complianceAuditor: true,
    },
];
