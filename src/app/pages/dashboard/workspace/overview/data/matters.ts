/*
   Matters

   View contracts for the ECA Overview panels.
*/

// Types
import type { AuditAction } from '@models/audit.models';

export type { AuditAction };

export interface PipelineStep {
    label: string;
    progress: number; // 0-100
    /** One-line stat shown on hover. */
    detail: string;
}

export interface FileType {
    label: string;
    pct: number;
}

export interface Custodian {
    id: string;
    name: string;
    totalDocs: number;
    piiCount: number;
    privilegeCount: number;
    reviewed: number;
}

export interface AuditEntry {
    id: string;
    action: AuditAction;
    actorRole: string;
    docId: string;
    minutesAgo: number;
    sha256: string;
}

export interface Matter {
    id: string;
    name: string;
    legalHold: boolean;
    uploaded: number;
    reviewReady: number;
    coded: number;
    pending: number;
    privilegeFlags: number;
    piiFlags: number;
    humanReversed: number;
    vaultGb: number;
    aiTokens: number;
    perDocFee: number;
    fileTypes: readonly FileType[];
    pipeline: readonly PipelineStep[];
    custodians: readonly Custodian[];
}
