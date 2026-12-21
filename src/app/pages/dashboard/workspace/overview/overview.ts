/*
   Overview

   ECA Command Center. Derives the active matter view, custodian risk metrics
   and review counts live from LegalFlowStore and the root AuditStore.
*/

// Imports
import { Component, computed, inject } from '@angular/core';
import { DashboardPageHeader } from '@components/dashboard/dashboard-page-header/dashboard-page-header';
import { LegalFlowStore } from '@core/stores/legal-flow.store';
import { ReviewStore } from '@stores/dashboard/review-store';
import {
    AuditFeed,
    CustodianRisk,
    FileTypeMix,
    KpiByok,
    KpiIngestion,
    KpiReviewVelocity,
    KpiRiskFlags,
    MatterContextStrip,
    PipelineStrip,
} from './components';
import { Custodian, FileType, Matter, PipelineStep } from './data/matters';
import { DbEcaFileType, DbEcaPipeline } from '@core/models/legal-flow.models';

// Helpers
const PIPELINE_LABELS: Record<string, string> = {
    ingested: 'Ingested',
    deduped: 'SHA-256 Dedup',
    indexed: 'OCR & Indexed',
};

function normalizePipeline(raw: DbEcaPipeline | undefined): PipelineStep[] {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;

    return Object.entries(raw).map(([key, value]) => ({
        label: PIPELINE_LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1),
        progress: Number(value) || 0,
        detail: `${Number(value) || 0}% complete`,
    }));
}

function normalizeFileTypes(raw: readonly DbEcaFileType[] | undefined): FileType[] {
    if (!raw?.length) return [];

    const total = raw.reduce((sum, item) => sum + (item.count ?? 0), 0);

    return raw.map((item) => ({
        label: item.label,
        pct:
            item.pct !== undefined
                ? item.pct
                : total > 0
                    ? Math.round(((item.count ?? 0) / total) * 100)
                    : 0,
    }));
}

@Component({
    selector: 'app-overview',
    imports: [
        DashboardPageHeader,
        MatterContextStrip,
        KpiIngestion,
        KpiReviewVelocity,
        KpiRiskFlags,
        KpiByok,
        PipelineStrip,
        CustodianRisk,
        AuditFeed,
        FileTypeMix,
    ],
    templateUrl: './overview.html',
})
export class Overview {
    // Vars
    readonly legalFlow = inject(LegalFlowStore);
    readonly reviewStore = inject(ReviewStore);

    readonly activeMatterId = this.reviewStore.activeMatterId;

    // Derived
    readonly matter = computed<Matter>(() => {
        const active = this.legalFlow.activeMatter();
        const stats = active?.eca_stats ?? {};
        const docs = this.legalFlow.documents();
        const custodians: Custodian[] = active
            ? this.legalFlow
                .custodians()
                .filter((c) => c.matter_id === active.id)
                .map((c) => ({
                    id: c.id,
                    name: c.name,
                    totalDocs: c.total_docs,
                    piiCount: c.pii_count,
                    privilegeCount: c.privilege_count,
                    reviewed: c.reviewed,
                }))
            : [];

        const coded = this.legalFlow.codedDocsCount();
        const pending = this.legalFlow.pendingDocsCount();
        const reviewReady = docs.length || (stats.review_ready ?? stats.reviewReady ?? 0);
        const uploaded = stats.uploaded ?? reviewReady;
        const privilegeFlags = docs.reduce(
            (sum, d) =>
                sum +
                (d.findings ?? []).filter((f) => f.type === 'PRIVILEGE').length +
                (d.privilege && d.privilege !== 'NONE' && !(d.findings ?? []).some((f) => f.type === 'PRIVILEGE') ? 1 : 0),
            0,
        );
        const piiFlags = docs.reduce(
            (sum, d) =>
                sum + (d.findings ?? []).filter((f) => f.type === 'PII' || f.type === 'PHI').length,
            0,
        );

        return {
            id: active?.code ?? '—',
            name: active?.name ?? 'Loading matter…',
            legalHold: active?.legal_hold_active ?? false,
            uploaded,
            reviewReady,
            coded,
            pending,
            privilegeFlags: privilegeFlags || custodians.reduce((s, c) => s + c.privilegeCount, 0),
            piiFlags: piiFlags || custodians.reduce((s, c) => s + c.piiCount, 0),
            humanReversed: stats.human_reversed ?? stats.humanReversed ?? 0,
            vaultGb: Number(active?.corpus_size_gb ?? stats.vault_gb ?? stats.vaultGb ?? 0),
            aiTokens: stats.ai_tokens ?? stats.aiTokens ?? 0,
            perDocFee: stats.per_doc_fee ?? stats.perDocFee ?? 0,
            fileTypes: normalizeFileTypes(stats.file_types ?? stats.fileTypes),
            pipeline: normalizePipeline(stats.pipeline),
            custodians,
        };
    });

    /** Dedup yield. */
    readonly dedupPct = computed(() => {
        const m = this.matter();
        return m.uploaded ? Math.round((1 - m.reviewReady / m.uploaded) * 100) : 0;
    });

    /** Share of review-ready docs already coded. */
    readonly codedPct = computed(() => {
        const m = this.matter();
        const total = m.coded + m.pending;
        return total ? Math.round((m.coded / total) * 100) : 0;
    });

    /** Tokens used, in millions. */
    readonly tokensM = computed(() => (this.matter().aiTokens / 1_000_000).toFixed(1));

    /** Seed metric plus reversals made in the review workspace. */
    readonly humanReversed = computed(
        () => this.matter().humanReversed + this.reviewStore.reversedCount(),
    );

    /** Immutable trail from the root AuditStore, newest first. */
    readonly auditEntries = computed(() =>
        this.reviewStore.auditEvents().map((event) => ({
            id: event.id,
            action: event.action,
            actorRole: event.actorRole,
            docId: event.docId,
            minutesAgo: Math.max(
                0,
                Math.round((Date.now() - new Date(event.timestamp).getTime()) / 60000),
            ),
            sha256: event.hash,
        })),
    );
}
