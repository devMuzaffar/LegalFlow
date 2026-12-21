/*
   LegalFlow Store

   Global signal store for Supabase matters, custodians, active matter documents
   and append-only audit logs. All mutations chain `.select().single()` so RLS
   denials throw real errors.
*/

// Imports
import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthStore } from '../auth/auth.store';
import {
    AuditLogRow,
    CustodianRow,
    DbDocumentFinding,
    DocumentRow,
    MatterRow,
    ReviewStatus,
} from '../models/legal-flow.models';
import { PrivilegeTag, Responsiveness } from '@models/review.models';
import { AuditService } from '../services/audit.service';
import { SupabaseService } from '../services/supabase.service';

// Types
export interface DocumentUpdatePatch {
    responsiveness?: Responsiveness;
    privilege?: PrivilegeTag;
    review_status?: ReviewStatus;
    coding_notes?: string;
    findings?: DbDocumentFinding[];
}

@Injectable({ providedIn: 'root' })
export class LegalFlowStore {
    private readonly supabase = inject(SupabaseService).client;
    private readonly auth = inject(AuthStore);
    private readonly audit = inject(AuditService);

    private readonly _matters = signal<MatterRow[]>([]);
    private readonly _activeMatterId = signal<string | null>(null);
    private readonly _custodians = signal<CustodianRow[]>([]);
    private readonly _documents = signal<DocumentRow[]>([]);
    private readonly _auditLogs = signal<AuditLogRow[]>([]);
    private readonly _loading = signal(false);

    // Read
    readonly matters = this._matters.asReadonly();
    readonly activeMatterId = this._activeMatterId.asReadonly();
    readonly custodians = this._custodians.asReadonly();
    readonly documents = this._documents.asReadonly();
    readonly auditLogs = this._auditLogs.asReadonly();
    readonly loading = this._loading.asReadonly();

    readonly activeMatter = computed(
        () => this._matters().find((m) => m.id === this._activeMatterId()) ?? null,
    );

    readonly docCount = computed(() => this._documents().length);

    readonly codedDocsCount = computed(
        () =>
            this._documents().filter(
                (d) =>
                    (d.responsiveness && d.responsiveness !== 'UNREVIEWED') ||
                    d.review_status !== 'PENDING',
            ).length,
    );

    readonly pendingDocsCount = computed(
        () => this._documents().length - this.codedDocsCount(),
    );

    readonly flaggedDocsCount = computed(
        () => this._documents().filter((d) => d.ai_flag !== 'NONE').length,
    );

    readonly privilegedDocuments = computed(() =>
        this._documents().filter((d) => (d.privilege ?? 'NONE') !== 'NONE'),
    );

    // Load
    async loadWorkspace(): Promise<void> {
        this._loading.set(true);
        try {
            const [
                { data: matters, error: mErr },
                { data: custodians, error: cErr },
                logs,
            ] = await Promise.all([
                this.supabase.from('matters').select('*').order('code'),
                this.supabase.from('custodians').select('*').order('name'),
                this.audit.fetchLogs(),
            ]);

            if (mErr) throw mErr;
            if (cErr) throw cErr;

            const matterList = (matters ?? []) as MatterRow[];
            this._matters.set(matterList);
            this._custodians.set((custodians ?? []) as CustodianRow[]);
            this._auditLogs.set(logs);

            const targetId = this._activeMatterId() ?? matterList[0]?.id ?? null;
            if (targetId) {
                await this.selectMatter(targetId);
            }
        } finally {
            this._loading.set(false);
        }
    }

    async selectMatter(matterId: string): Promise<void> {
        this._activeMatterId.set(matterId);
        const { data, error } = await this.supabase
            .from('documents')
            .select('*')
            .eq('matter_id', matterId)
            .order('doc_code', { ascending: true, nullsFirst: false });

        if (error) {
            throw error;
        }

        this._documents.set((data ?? []) as DocumentRow[]);
    }

    async refreshAuditLogs(): Promise<void> {
        const logs = await this.audit.fetchLogs();
        this._auditLogs.set(logs);
    }

    // Mutations
    async toggleMatterLegalHold(matterId: string, active: boolean): Promise<void> {
        if (!this.auth.canWrite('matters')) {
            throw new Error('Current role lacks write access to matters.');
        }

        const { data, error } = await this.supabase
            .from('matters')
            .update({ legal_hold_active: active })
            .eq('id', matterId)
            .select()
            .single();

        if (error) {
            throw error;
        }

        const updated = data as MatterRow;
        this._matters.update((list) =>
            list.map((m) => (m.id === matterId ? updated : m)),
        );

        await this.appendAuditLog(
            active ? 'LEGAL_HOLD_ISSUED' : 'LEGAL_HOLD_RELEASED',
            matterId,
            {
                doc_id: updated.code,
                detail: `${active ? 'Legal hold issued for' : 'Legal hold released for'} ${updated.name}`,
                legal_hold_active: active,
            },
        );
    }

    async sendCustodianReminder(custodianId: string): Promise<void> {
        if (!this.auth.canWrite('matters')) {
            throw new Error('Current role lacks write access to matters.');
        }

        const target = this._custodians().find((c) => c.id === custodianId);
        if (!target || target.ack_status === 'ACKNOWLEDGED' || !target.hold_active) {
            return;
        }

        const now = new Date().toISOString();
        const nextAck = target.ack_status === 'OVERDUE' ? 'PENDING' : target.ack_status;

        const { data, error } = await this.supabase
            .from('custodians')
            .update({ last_reminded_at: now, ack_status: nextAck })
            .eq('id', custodianId)
            .select()
            .single();

        if (error) {
            throw error;
        }

        const updated = data as CustodianRow;
        this._custodians.update((list) =>
            list.map((c) => (c.id === custodianId ? updated : c)),
        );

        await this.appendAuditLog('LEGAL_HOLD_REMINDER', updated.matter_id, {
            doc_id: updated.id,
            detail: `Preservation reminder sent to ${updated.name}`,
            last_reminded_at: now,
        });
    }

    async toggleCustodianLegalHold(custodianId: string): Promise<void> {
        if (!this.auth.canWrite('matters')) {
            throw new Error('Current role lacks write access to matters.');
        }

        const target = this._custodians().find((c) => c.id === custodianId);
        if (!target) {
            return;
        }

        const nextHoldActive = !target.hold_active;
        const { data, error } = await this.supabase
            .from('custodians')
            .update({ hold_active: nextHoldActive })
            .eq('id', custodianId)
            .select()
            .single();

        if (error) {
            throw error;
        }

        const updated = data as CustodianRow;
        this._custodians.update((list) =>
            list.map((c) => (c.id === custodianId ? updated : c)),
        );

        await this.appendAuditLog(
            nextHoldActive ? 'LEGAL_HOLD_ISSUED' : 'LEGAL_HOLD_RELEASED',
            updated.matter_id,
            {
                doc_id: updated.id,
                detail: `${nextHoldActive ? 'Legal hold issued for' : 'Legal hold released for'} ${updated.name}`,
                hold_active: nextHoldActive,
            },
        );
    }

    async updateDocument(
        docId: string,
        patch: DocumentUpdatePatch,
        action: string,
        detail: string,
    ): Promise<DocumentRow> {
        if (!this.auth.canWrite('review')) {
            throw new Error('Current role lacks write access to review.');
        }

        const { data, error } = await this.supabase
            .from('documents')
            .update({
                ...patch,
                updated_at: new Date().toISOString(),
            })
            .eq('id', docId)
            .select()
            .single();

        if (error) {
            throw error;
        }

        const updated = data as DocumentRow;
        this._documents.update((docs) =>
            docs.map((d) => (d.id === docId ? updated : d)),
        );

        await this.appendAuditLog(action, updated.matter_id, {
            doc_id: updated.doc_code ?? updated.id,
            detail,
            review_status: updated.review_status,
            responsiveness: updated.responsiveness ?? 'UNREVIEWED',
            privilege: updated.privilege ?? 'NONE',
        });

        return updated;
    }

    async appendAuditLog(
        action: string,
        matterId: string | null,
        payload: Record<string, unknown>,
    ): Promise<AuditLogRow> {
        const log = await this.audit.appendLog(action, matterId, payload);
        this._auditLogs.update((logs) => [log, ...logs]);
        return log;
    }

    /** Alters one event in local memory only — Postgres RLS blocks DB updates. */
    tamperAuditLogInMemory(): string | null {
        const logs = this._auditLogs();
        if (logs.length === 0) {
            return null;
        }

        const ordered = [...logs].sort(
            (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
        );
        const targetIndex = Math.floor(ordered.length / 2);
        const target = ordered[targetIndex];
        const prevDetail = String(target.payload?.['detail'] ?? '');

        ordered[targetIndex] = {
            ...target,
            payload: {
                ...(target.payload ?? {}),
                detail: `${prevDetail} · [record altered in memory after signing]`,
            },
        };

        this._auditLogs.set([...ordered].reverse());
        return target.id;
    }
}
