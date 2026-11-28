/*
   Audit Label Util

   Display labels and tag severities for audit actions and actor roles, shared
   by the chain filters and the write-once event table.
*/

import { AuditAction, AuditActorRole } from '../models/audit.models';

// Constants
export const ACTION_LABEL: Record<AuditAction, string> = {
    AI_CONFIRMED: 'AI confirmed',
    AI_REVERSED: 'AI reversed',
    CODING_SAVED: 'Coding saved',
    PRIVILEGE_CODED: 'Privilege coded',
    LEGAL_HOLD_REMINDER: 'Hold reminder',
    LEGAL_HOLD_ISSUED: 'Hold issued',
    LEGAL_HOLD_RELEASED: 'Hold released',
    PROCESSING_RETRIED: 'OCR retried',
    PRODUCTION_EXPORTED: 'Manifest exported',
    PRIVILEGE_LOG_EXPORTED: 'Privilege log CSV',
    BYOK_KEY_UPDATED: 'BYOK key sealed',
    BYOK_KEY_PURGED: 'BYOK key purged',
};

export const ACTION_OPTIONS: readonly { label: string; value: AuditAction }[] = Object.entries(
    ACTION_LABEL,
).map(([value, label]) => ({ label, value: value as AuditAction }));

export const ROLE_OPTIONS: readonly { label: string; value: AuditActorRole }[] = [
    { label: 'Matter Admin', value: 'Matter Admin' },
    { label: 'Lead Reviewer', value: 'Lead Reviewer' },
    { label: 'Compliance Auditor', value: 'Compliance Auditor' },
];

// Helpers
export function actionLabel(action: AuditAction): string {
    return ACTION_LABEL[action];
}

export function actionSeverity(
    action: AuditAction,
): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
    switch (action) {
        case 'AI_CONFIRMED':
        case 'BYOK_KEY_UPDATED':
            return 'success';
        case 'AI_REVERSED':
        case 'BYOK_KEY_PURGED':
            return 'danger';
        case 'LEGAL_HOLD_ISSUED':
        case 'LEGAL_HOLD_RELEASED':
        case 'LEGAL_HOLD_REMINDER':
            return 'warn';
        case 'CODING_SAVED':
        case 'PRIVILEGE_CODED':
        case 'PROCESSING_RETRIED':
        case 'PRODUCTION_EXPORTED':
        case 'PRIVILEGE_LOG_EXPORTED':
            return 'info';
    }
}

export function roleSeverity(role: AuditActorRole): 'info' | 'warn' | 'secondary' {
    switch (role) {
        case 'Matter Admin':
            return 'info';
        case 'Lead Reviewer':
            return 'warn';
        case 'Compliance Auditor':
            return 'secondary';
    }
}
