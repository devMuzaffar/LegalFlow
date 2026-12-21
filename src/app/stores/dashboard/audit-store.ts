/*
   Audit Store

   Root-level adapter over LegalFlowStore.auditLogs and AuditService. Maps Supabase
   audit_logs rows into AuditEvent for existing dashboard views, verifies the
   SHA-256 chain, simulates tampering in memory only, and resets from DB.
*/

// Imports
import { computed, inject, Injectable } from '@angular/core';
import { AuthStore } from '@app/core/auth/auth.store';
import { Role } from '@app/core/auth/rbac.config';
import { AuditLogRow } from '@core/models/legal-flow.models';
import { AuditService } from '@core/services/audit.service';
import { LegalFlowStore } from '@core/stores/legal-flow.store';
import {
    AuditAction,
    AuditActorRole,
    AuditEvent,
    ChainVerification,
} from '@models/audit.models';
import { GENESIS_HASH } from '@utils/crypto-hash.util';

// Constants
const VALID_ACTIONS = new Set<AuditAction>([
    'AI_CONFIRMED',
    'AI_REVERSED',
    'CODING_SAVED',
    'PRIVILEGE_CODED',
    'LEGAL_HOLD_REMINDER',
    'LEGAL_HOLD_ISSUED',
    'LEGAL_HOLD_RELEASED',
    'PROCESSING_RETRIED',
    'PRODUCTION_EXPORTED',
    'PRIVILEGE_LOG_EXPORTED',
    'BYOK_KEY_UPDATED',
    'BYOK_KEY_PURGED',
]);

@Injectable({ providedIn: 'root' })
export class AuditStore {
    // Vars
    private readonly auth = inject(AuthStore);
    private readonly legalFlow = inject(LegalFlowStore);
    private readonly auditService = inject(AuditService);

    // Read
    /** Newest first, which is the order every feed renders. */
    readonly events = computed<AuditEvent[]>(() =>
        this.legalFlow.auditLogs().map((row) => this.mapRowToEvent(row)),
    );

    readonly actorRole = computed(() => this.toAuditRole(this.auth.role()));
    readonly eventCount = computed(() => this.events().length);
    readonly latestHash = computed(() => this.events()[0]?.hash ?? GENESIS_HASH);

    // Mutations
    setActorRole(role: AuditActorRole): void {
        void this.auth.switchDemoRole(this.toAuthRole(role));
    }

    append(action: AuditAction, docId: string, detail: string): void {
        const matterId = this.legalFlow.activeMatterId();
        void this.legalFlow.appendAuditLog(action, matterId, {
            doc_id: docId,
            detail,
        }).catch(() => undefined);
    }

    /** Alters one detail string in local memory only (RLS blocks DB updates). */
    async tamper(): Promise<string | null> {
        return this.legalFlow.tamperAuditLogInMemory();
    }

    /** Re-fetches clean, unmodified rows from Supabase. */
    async reset(): Promise<void> {
        await this.legalFlow.refreshAuditLogs();
    }

    // Verification
    async verify(): Promise<ChainVerification> {
        const logs = this.legalFlow.auditLogs();
        const result = await this.auditService.verifyChain(logs);

        return {
            status: result.valid ? 'VALID' : 'BROKEN',
            verifiedCount: logs.length - result.brokenIds.length,
            total: logs.length,
            brokenIds: result.brokenIds,
            firstBrokenIndex: result.firstBrokenIndex,
        };
    }

    /** Chronological snapshot, oldest first. */
    chronological(): AuditEvent[] {
        return [...this.events()].reverse();
    }

    // Helpers
    private mapRowToEvent(row: AuditLogRow): AuditEvent {
        const payload = row.payload ?? {};
        const rawAction = row.action as AuditAction;
        const action: AuditAction = VALID_ACTIONS.has(rawAction)
            ? rawAction
            : 'CODING_SAVED';
        const docId = String(payload['doc_id'] ?? row.matter_id ?? 'SYSTEM');
        const detail = String(payload['detail'] ?? row.action);

        return {
            id: row.id,
            timestamp: row.created_at,
            actorRole: this.toAuditRole(row.actor_role as Role),
            action,
            docId,
            detail,
            prevHash: row.prev_hash,
            hash: row.hash,
        };
    }

    private toAuthRole(role: AuditActorRole): Role {
        switch (role) {
            case 'Matter Admin':
                return 'MATTER_ADMIN';
            case 'Compliance Auditor':
                return 'COMPLIANCE_AUDITOR';
            case 'Lead Reviewer':
            default:
                return 'LEAD_REVIEWER';
        }
    }

    private toAuditRole(role: Role | string | null): AuditActorRole {
        switch (role) {
            case 'MATTER_ADMIN':
            case 'Matter Admin':
                return 'Matter Admin';
            case 'COMPLIANCE_AUDITOR':
            case 'Compliance Auditor':
                return 'Compliance Auditor';
            case 'LEAD_REVIEWER':
            case 'Lead Reviewer':
            default:
                return 'Lead Reviewer';
        }
    }
}
