/*
   Audit Models

   Contracts for the immutable audit trail: actor roles, the append-only action
   union, chained events and the chain verification result.
*/

// Types
export type AuditActorRole = 'Matter Admin' | 'Lead Reviewer' | 'Compliance Auditor';

export type AuditAction =
    | 'AI_CONFIRMED'
    | 'AI_REVERSED'
    | 'CODING_SAVED'
    | 'PRIVILEGE_CODED'
    | 'LEGAL_HOLD_REMINDER'
    | 'LEGAL_HOLD_ISSUED'
    | 'LEGAL_HOLD_RELEASED'
    | 'PROCESSING_RETRIED'
    | 'PRODUCTION_EXPORTED'
    | 'PRIVILEGE_LOG_EXPORTED'
    | 'BYOK_KEY_UPDATED'
    | 'BYOK_KEY_PURGED';

export type ChainStatus = 'UNVERIFIED' | 'VALID' | 'BROKEN';

export interface AuditEvent {
    id: string;
    timestamp: string;
    actorRole: AuditActorRole;
    action: AuditAction;
    /** Document ID, matter ID, custodian ID, batch ID or `VAULT`. */
    docId: string;
    detail: string;
    /** `GENESIS` for the first event, otherwise the previous event hash. */
    prevHash: string;
    /** SHA-256 hex of the chain payload. Empty until sealed. */
    hash: string;
}

export interface ChainVerification {
    status: ChainStatus;
    verifiedCount: number;
    total: number;
    brokenIds: readonly string[];
    /** Zero-based position in chronological order, or -1 when intact. */
    firstBrokenIndex: number;
}
