/*
   Mock Audit Chain

   Ten deterministic seed events for the immutable audit trail, oldest first.
   Hashes are left empty so AuditStore seals the chain with real SHA-256 on
   init; timestamps are relative to load so the overview feed reads "12m ago".
*/

import { AuditEvent } from '@models/audit.models';

// Types
interface SeedEvent {
    action: AuditEvent['action'];
    actorRole: AuditEvent['actorRole'];
    docId: string;
    detail: string;
    /** Minutes before load time. */
    minutesAgo: number;
}

// Seeds
const SEEDS: readonly SeedEvent[] = [
    {
        action: 'BYOK_KEY_PURGED',
        actorRole: 'Matter Admin',
        docId: 'VAULT',
        detail: 'Ciphertext wiped for Mock AI Demo · •••• 71C2',
        minutesAgo: 495,
    },
    {
        action: 'BYOK_KEY_UPDATED',
        actorRole: 'Matter Admin',
        docId: 'VAULT',
        detail: 'AES-256-GCM key sealed for OpenAI · •••• 4F9A',
        minutesAgo: 428,
    },
    {
        action: 'PROCESSING_RETRIED',
        actorRole: 'Matter Admin',
        docId: 'JOB-9041',
        detail: 'Threading re-run for sarah_chen_mailbox_q3.pst after header repair',
        minutesAgo: 361,
    },
    {
        action: 'PRIVILEGE_CODED',
        actorRole: 'Lead Reviewer',
        docId: 'DOC-11810',
        detail: 'Work product privilege applied to litigation strategy memo',
        minutesAgo: 302,
    },
    {
        action: 'AI_CONFIRMED',
        actorRole: 'Lead Reviewer',
        docId: 'DOC-11842',
        detail: 'Finding f-3 confirmed — work product flag upheld at 0.91',
        minutesAgo: 246,
    },
    {
        action: 'LEGAL_HOLD_ISSUED',
        actorRole: 'Matter Admin',
        docId: 'c-2011',
        detail: 'Preservation notice re-issued for Apex Antitrust Inquiry source set',
        minutesAgo: 184,
    },
    {
        action: 'LEGAL_HOLD_ISSUED',
        actorRole: 'Matter Admin',
        docId: 'DOC-44790',
        detail: 'Hold notice issued to 8 custodians on MTR-2026-01',
        minutesAgo: 128,
    },
    {
        action: 'PRIVILEGE_CODED',
        actorRole: 'Lead Reviewer',
        docId: 'DOC-44688',
        detail: 'Attorney-client privilege applied to Q3 wire instruction memo',
        minutesAgo: 96,
    },
    {
        action: 'PROCESSING_RETRIED',
        actorRole: 'Matter Admin',
        docId: 'JOB-9044',
        detail: 'OCR retried for david_okafor_drive_dump.zip — 4 password-protected files recovered',
        minutesAgo: 72,
    },
    {
        action: 'PRIVILEGE_LOG_EXPORTED',
        actorRole: 'Compliance Auditor',
        docId: 'MTR-2026-01',
        detail: 'Withheld privilege log CSV exported (5 entries)',
        minutesAgo: 58,
    },
    {
        action: 'CODING_SAVED',
        actorRole: 'Lead Reviewer',
        docId: 'DOC-44862',
        detail: 'Coding saved · Responsive · attorney-client',
        minutesAgo: 41,
    },
    {
        action: 'LEGAL_HOLD_REMINDER',
        actorRole: 'Matter Admin',
        docId: 'c-1029',
        detail: 'Preservation reminder sent to Omar Haddad',
        minutesAgo: 33,
    },
    {
        action: 'AI_CONFIRMED',
        actorRole: 'Lead Reviewer',
        docId: 'DOC-44712',
        detail: 'Finding f-2 confirmed — PII match confidence 0.94',
        minutesAgo: 21,
    },
    {
        action: 'PRODUCTION_EXPORTED',
        actorRole: 'Matter Admin',
        docId: 'PROD-002',
        detail: 'Manifest exported for Supplemental Wire & Compliance Set',
        minutesAgo: 12,
    },
    {
        action: 'AI_REVERSED',
        actorRole: 'Lead Reviewer',
        docId: 'DOC-44871',
        detail: 'Finding f-1 reversed — communication was with outside counsel',
        minutesAgo: 6,
    },
    {
        action: 'LEGAL_HOLD_RELEASED',
        actorRole: 'Compliance Auditor',
        docId: 'c-1031',
        detail: 'Hold released for Tomás Rivera after closure review',
        minutesAgo: 2,
    },
];

// Helpers
export function buildSeedAuditEvents(now: number = Date.now()): AuditEvent[] {
    return SEEDS.map((seed, index) => ({
        id: `EVT-${String(index + 1).padStart(4, '0')}`,
        timestamp: new Date(now - seed.minutesAgo * 60_000).toISOString(),
        actorRole: seed.actorRole,
        action: seed.action,
        docId: seed.docId,
        detail: seed.detail,
        prevHash: '',
        hash: '',
    }));
}
