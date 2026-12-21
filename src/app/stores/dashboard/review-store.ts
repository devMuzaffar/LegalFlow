/*
   Review Store

   Root-level adapter over LegalFlowStore.documents for the document review queue.
   Maps Supabase snake_case rows (including messages and findings jsonb) into
   ReviewDocument and persists every mutation with audit logging.
*/

// Imports
import { Injectable, computed, inject } from '@angular/core';
import { DbDocumentFinding, DocumentRow } from '@core/models/legal-flow.models';
import { LegalFlowStore } from '@core/stores/legal-flow.store';
import { AuditAction } from '@models/audit.models';
import {
    DocumentCoding,
    MockAIFinding,
    MockEmailMessage,
    ReviewDocument,
    ReviewerRole,
} from '@models/review.models';
import { AuditStore } from '@stores/dashboard/audit-store';
import { MessageService } from 'primeng/api';

@Injectable({ providedIn: 'root' })
export class ReviewStore {
    // Vars
    private readonly legalFlow = inject(LegalFlowStore);
    private readonly audit = inject(AuditStore);
    private readonly toast = inject(MessageService);

    // Read
    readonly documents = computed<ReviewDocument[]>(() =>
        this.legalFlow.documents().map((row) => this.mapRowToDocument(row)),
    );
    readonly auditEvents = this.audit.events;
    readonly activeMatterId = computed(() => this.legalFlow.activeMatter()?.code ?? '');
    readonly activeRole = this.audit.actorRole;

    readonly reversedCount = computed(() =>
        this.documents().reduce(
            (sum, doc) => sum + doc.findings.filter((f) => f.status === 'REVERSED').length,
            0,
        ),
    );

    readonly confirmedCount = computed(() =>
        this.documents().reduce(
            (sum, doc) => sum + doc.findings.filter((f) => f.status === 'CONFIRMED').length,
            0,
        ),
    );

    // Mutations
    confirmFinding(docId: string, findingId: string): void {
        const row = this.findRow(docId);
        if (!row) return;

        const nextFindings = this.patchFinding(row.findings ?? [], findingId, 'CONFIRMED', undefined);
        void this.legalFlow
            .updateDocument(
                row.id,
                { findings: nextFindings, review_status: 'CONFIRMED' },
                'AI_CONFIRMED',
                `Finding ${findingId} confirmed`,
            )
            .catch((err: Error) => {
                this.toast.add({
                    severity: 'error',
                    summary: 'Update Denied',
                    detail: err?.message || 'Unable to confirm AI finding.',
                });
            });
    }

    reverseFinding(docId: string, findingId: string, reason: string): boolean {
        const trimmed = reason.trim();
        if (!trimmed) {
            return false;
        }

        const row = this.findRow(docId);
        if (!row) return false;

        const nextFindings = this.patchFinding(row.findings ?? [], findingId, 'REVERSED', trimmed);
        void this.legalFlow
            .updateDocument(
                row.id,
                { findings: nextFindings, review_status: 'REVERSED' },
                'AI_REVERSED',
                `Finding ${findingId} reversed — ${trimmed}`,
            )
            .catch((err: Error) => {
                this.toast.add({
                    severity: 'error',
                    summary: 'Update Denied',
                    detail: err?.message || 'Unable to reverse AI finding.',
                });
            });

        return true;
    }

    saveCoding(docId: string, coding: DocumentCoding): void {
        const row = this.findRow(docId);
        if (!row) return;

        const action: AuditAction =
            coding.privilege !== 'NONE' ? 'PRIVILEGE_CODED' : 'CODING_SAVED';

        void this.legalFlow
            .updateDocument(
                row.id,
                {
                    responsiveness: coding.responsiveness,
                    privilege: coding.privilege,
                    coding_notes: coding.notes,
                    review_status:
                        coding.responsiveness === 'UNREVIEWED' ? 'PENDING' : 'CONFIRMED',
                },
                action,
                `Coding saved · ${coding.responsiveness}`,
            )
            .then(() => {
                this.toast.add({
                    severity: 'success',
                    summary: 'Coding Saved',
                    detail: `Document ${row.doc_code ?? row.id} updated in Supabase.`,
                });
            })
            .catch((err: Error) => {
                this.toast.add({
                    severity: 'error',
                    summary: 'Save Denied',
                    detail: err?.message || 'Unable to save document coding.',
                });
            });
    }

    setRole(role: ReviewerRole): void {
        this.audit.setActorRole(role);
    }

    setActiveMatter(matterCodeOrId: string): void {
        const match = this.legalFlow
            .matters()
            .find((m) => m.code === matterCodeOrId || m.id === matterCodeOrId);

        if (match) {
            void this.legalFlow.selectMatter(match.id);
        }
    }

    recordAuditEvent(action: AuditAction, docId: string, detail: string): void {
        this.audit.append(action, docId, detail);
    }

    // Helpers
    private findRow(docId: string): DocumentRow | undefined {
        return this.legalFlow
            .documents()
            .find((d) => d.doc_code === docId || d.id === docId);
    }

    private patchFinding(
        findings: readonly DbDocumentFinding[],
        findingId: string,
        status: 'CONFIRMED' | 'REVERSED',
        decisionReason: string | undefined,
    ): DbDocumentFinding[] {
        return findings.map((f) =>
            f.id === findingId
                ? {
                    ...f,
                    status,
                    decision_reason: decisionReason,
                    decisionReason,
                }
                : f,
        );
    }

    private mapRowToDocument(row: DocumentRow): ReviewDocument {
        const matterCode =
            this.legalFlow.matters().find((m) => m.id === row.matter_id)?.code ?? row.matter_id;

        const messages: MockEmailMessage[] = (row.messages ?? []).map((m) => ({
            id: m.id,
            sender: m.sender,
            recipients: m.recipients ?? (m.recipient ? [m.recipient] : []),
            body: m.body,
            sentAt: m.sent_at ?? m.sentAt ?? row.received_at ?? row.updated_at,
        }));

        const findings: MockAIFinding[] = (row.findings ?? []).map((f) => ({
            id: f.id,
            messageId: f.message_id ?? f.messageId ?? messages[0]?.id ?? '',
            start: f.start,
            end: f.end,
            type: f.type,
            confidence: f.confidence <= 1 ? Math.round(f.confidence * 100) : Math.round(f.confidence),
            status: f.status,
            decisionReason: f.decision_reason ?? f.decisionReason,
        }));

        return {
            id: row.doc_code ?? row.id,
            matterId: matterCode,
            custodianId: row.custodian_id ?? '',
            custodianName: row.custodian,
            sourceType: row.source_type ?? 'EMAIL',
            subject: row.title,
            receivedAt: row.received_at ?? row.updated_at,
            threadCount: row.thread_count ?? Math.max(1, messages.length),
            checksum: row.checksum ?? '',
            messages,
            findings,
            coding: {
                responsiveness: row.responsiveness ?? 'UNREVIEWED',
                privilege: row.privilege ?? 'NONE',
                notes: row.coding_notes ?? '',
            },
        };
    }
}
