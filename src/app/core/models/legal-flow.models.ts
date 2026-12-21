/*
   LegalFlow Models

   Database row contracts mirroring the upgraded Supabase SQL schema 1-to-1 for
   matters, custodians, documents, audit logs and BYOK vault keys.
*/

// Imports
import { FindingStatus, FindingType, PrivilegeTag, Responsiveness, SourceType } from '@models/review.models';
import { HoldAckStatus, PreservationSource } from '@pages/dashboard/workspace/matters/models/matters.models';

// Types
export type DbMatterStatus = 'ACTIVE' | 'HOLD_ACTIVE' | 'CLOSED';
export type AiFlag = 'NONE' | 'PII' | 'PHI' | 'PRIVILEGE';
export type ReviewStatus = 'PENDING' | 'CONFIRMED' | 'REVERSED';

export interface DbEcaFileType {
    label: string;
    pct?: number;
    count?: number;
}

export interface DbEcaPipelineStep {
    label: string;
    progress: number;
    detail: string;
}

export type DbEcaPipeline = DbEcaPipelineStep[] | Record<string, number>;

export interface DbEcaStats {
    uploaded?: number;
    review_ready?: number;
    reviewReady?: number;
    vault_gb?: number;
    vaultGb?: number;
    ai_tokens?: number;
    aiTokens?: number;
    per_doc_fee?: number;
    perDocFee?: number;
    human_reversed?: number;
    humanReversed?: number;
    file_types?: DbEcaFileType[];
    fileTypes?: DbEcaFileType[];
    pipeline?: DbEcaPipeline;
}

export interface MatterRow {
    id: string;
    code: string;
    name: string;
    status: DbMatterStatus;
    legal_hold_active: boolean;
    lead_counsel: string | null;
    opened_at: string | null;
    corpus_size_gb: number | null;
    eca_stats: DbEcaStats | null;
    created_at: string;
}

export interface CustodianRow {
    id: string;
    matter_id: string;
    name: string;
    department: string;
    sources: PreservationSource[];
    issued_at: string;
    hold_active: boolean;
    ack_status: HoldAckStatus;
    notice_snippet: string;
    last_reminded_at: string | null;
    total_docs: number;
    pii_count: number;
    privilege_count: number;
    reviewed: number;
}

export interface DbDocumentMessage {
    id: string;
    sender: string;
    recipients?: string[];
    recipient?: string;
    body: string;
    sent_at?: string;
    sentAt?: string;
}

export interface DbDocumentFinding {
    id: string;
    message_id?: string;
    messageId?: string;
    start: number;
    end: number;
    type: FindingType;
    confidence: number;
    status: FindingStatus;
    decision_reason?: string;
    decisionReason?: string;
}

export interface DocumentRow {
    id: string;
    matter_id: string;
    doc_code: string | null;
    title: string;
    custodian: string;
    custodian_id: string | null;
    source_type: SourceType | null;
    received_at: string | null;
    thread_count: number | null;
    checksum: string | null;
    ai_flag: AiFlag;
    review_status: ReviewStatus;
    responsiveness: Responsiveness | null;
    privilege: PrivilegeTag | null;
    coding_notes: string;
    messages: DbDocumentMessage[] | null;
    findings: DbDocumentFinding[] | null;
    updated_at: string;
}

export interface AuditLogRow {
    id: string;
    matter_id: string | null;
    actor_email: string;
    actor_role: string;
    action: string;
    payload: Record<string, unknown>;
    prev_hash: string;
    hash: string;
    created_at: string;
}

export interface VaultKeyRow {
    id: string;
    org_id: string;
    provider: 'MOCK' | 'OPENAI' | 'GEMINI';
    algorithm: string;
    ciphertext_b64: string;
    iv_b64: string;
    fingerprint: string;
    updated_by: string | null;
    updated_at: string;
}
