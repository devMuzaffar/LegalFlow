/*
   Review Store

   Root-level signal store for the review queue. Holds documents and forwards
   every mutation to the root AuditStore, which owns the hash-chained trail and
   the active session role. Overview reads both so the screens stay in sync.
*/

import { Injectable, computed, inject, signal } from '@angular/core';
import { AuditAction } from '../pages/dashboard/governance/audit-logs/models/audit.models';
import { AuditStore } from '@app/stores/audit-store';
import { MOCK_DOCUMENTS } from '../pages/dashboard/workspace/document-review/data/mock-documents.data';
import {
    DocumentCoding,
    ReviewDocument,
    ReviewerRole,
} from '../pages/dashboard/workspace/document-review/models/review.models';

// Helpers
function cloneDocuments(): ReviewDocument[] {
    return MOCK_DOCUMENTS.map((doc) => ({
        ...doc,
        messages: doc.messages.map((m) => ({ ...m, recipients: [...m.recipients] })),
        findings: doc.findings.map((f) => ({ ...f })),
        coding: { ...doc.coding },
    }));
}

@Injectable({ providedIn: 'root' })
export class ReviewStore {
    // Vars
    private readonly audit = inject(AuditStore);
    private readonly _documents = signal<ReviewDocument[]>(cloneDocuments());
    private readonly _activeMatterId = signal('MTR-2026-01');

    // Read
    readonly documents = this._documents.asReadonly();
    readonly auditEvents = this.audit.events;
    readonly activeMatterId = this._activeMatterId.asReadonly();
    readonly activeRole = this.audit.actorRole;

    readonly reversedCount = computed(() =>
        this._documents().reduce(
            (sum, doc) => sum + doc.findings.filter((f) => f.status === 'REVERSED').length,
            0,
        ),
    );

    readonly confirmedCount = computed(() =>
        this._documents().reduce(
            (sum, doc) => sum + doc.findings.filter((f) => f.status === 'CONFIRMED').length,
            0,
        ),
    );

    // Mutations
    confirmFinding(docId: string, findingId: string): void {
        this.updateFinding(docId, findingId, 'CONFIRMED', undefined);
        this.appendAudit('AI_CONFIRMED', docId, `Finding ${findingId} confirmed`);
    }

    reverseFinding(docId: string, findingId: string, reason: string): boolean {
        const trimmed = reason.trim();

        if (!trimmed) {
            return false;
        }

        this.updateFinding(docId, findingId, 'REVERSED', trimmed);
        this.appendAudit('AI_REVERSED', docId, `Finding ${findingId} reversed — ${trimmed}`);

        return true;
    }

    saveCoding(docId: string, coding: DocumentCoding): void {
        const documents = this._documents().map((doc) =>
            doc.id === docId ? { ...doc, coding: { ...coding } } : doc,
        );

        this._documents.set(documents);

        const action: AuditAction =
            coding.privilege !== 'NONE' ? 'PRIVILEGE_CODED' : 'CODING_SAVED';

        this.appendAudit(action, docId, `Coding saved · ${coding.responsiveness}`);
    }

    setRole(role: ReviewerRole): void {
        this.audit.setActorRole(role);
    }

    setActiveMatter(matterId: string): void {
        this._activeMatterId.set(matterId);
    }

    recordAuditEvent(action: AuditAction, docId: string, detail: string): void {
        this.appendAudit(action, docId, detail);
    }

    // Helpers
    private updateFinding(
        docId: string,
        findingId: string,
        status: 'CONFIRMED' | 'REVERSED',
        decisionReason: string | undefined,
    ): void {
        const documents = this._documents().map((doc) => {
            if (doc.id !== docId) {
                return doc;
            }

            return {
                ...doc,
                findings: doc.findings.map((finding) =>
                    finding.id === findingId ? { ...finding, status, decisionReason } : finding,
                ),
            };
        });

        this._documents.set(documents);
    }

    private appendAudit(action: AuditAction, docId: string, detail: string): void {
        this.audit.append(action, docId, detail);
    }
}
