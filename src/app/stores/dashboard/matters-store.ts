/*
   Matters Store

   Root-level adapter over LegalFlowStore for litigation matters and custodian legal
   holds. Computes active matter doc counts from loaded Supabase documents and
   surfaces RLS errors via PrimeNG Toast.
*/

// Imports
import { formatDate } from '@angular/common';
import { Injectable, computed, inject, linkedSignal } from '@angular/core';
import { CustodianRow, MatterRow } from '@core/models/legal-flow.models';
import { LegalFlowStore } from '@core/stores/legal-flow.store';
import { LegalHoldCustodian, MatterRecord } from '@pages/dashboard/workspace/matters/models/matters.models';
import { MessageService } from 'primeng/api';

@Injectable({ providedIn: 'root' })
export class MattersStore {
    // Vars
    private readonly legalFlow = inject(LegalFlowStore);
    private readonly toast = inject(MessageService);

    // Read
    readonly matters = computed<MatterRecord[]>(() =>
        this.legalFlow.matters().map((row) => this.mapMatter(row)),
    );

    readonly custodians = computed<LegalHoldCustodian[]>(() =>
        this.legalFlow.custodians().map((row) => this.mapCustodian(row)),
    );

    readonly activeMatterId = computed(() => this.legalFlow.activeMatter()?.code ?? '');

    readonly inspectedMatterId = linkedSignal<string>(() => this.activeMatterId());

    // Mutations
    selectInspectedMatter(matterId: string): void {
        this.inspectedMatterId.set(matterId);
    }

    switchActiveMatter(matterCodeOrId: string): void {
        const match = this.legalFlow
            .matters()
            .find((m) => m.code === matterCodeOrId || m.id === matterCodeOrId);

        if (!match) {
            return;
        }

        this.inspectedMatterId.set(match.code);
        void this.legalFlow.selectMatter(match.id).catch(() => {
            this.toast.add({
                severity: 'error',
                summary: 'Matter Load Failed',
                detail: `Could not load documents for ${match.code}.`,
            });
        });
    }

    sendReminder(custodianId: string): void {
        void this.legalFlow.sendCustodianReminder(custodianId).catch((err: Error) => {
            this.toast.add({
                severity: 'error',
                summary: 'Action Denied',
                detail: err?.message || 'Unable to send preservation reminder.',
            });
        });
    }

    toggleLegalHold(custodianId: string): void {
        void this.legalFlow.toggleCustodianLegalHold(custodianId).catch((err: Error) => {
            this.toast.add({
                severity: 'error',
                summary: 'Action Denied',
                detail: err?.message || 'Unable to update legal hold status.',
            });
        });
    }

    // Helpers
    private mapMatter(row: MatterRow): MatterRecord {
        const isActive = row.id === this.legalFlow.activeMatterId();
        const stats = row.eca_stats ?? {};
        const docCount = isActive
            ? this.legalFlow.docCount()
            : (stats.uploaded ?? stats.review_ready ?? stats.reviewReady ?? 0);

        return {
            id: row.code,
            name: row.name,
            status: row.status,
            leadCounsel: row.lead_counsel ?? '—',
            openedAt: row.opened_at ?? row.created_at.slice(0, 10),
            corpusSizeGb: Number(row.corpus_size_gb ?? stats.vault_gb ?? stats.vaultGb ?? 0),
            docCount,
        };
    }

    private mapCustodian(row: CustodianRow): LegalHoldCustodian {
        const matterCode =
            this.legalFlow.matters().find((m) => m.id === row.matter_id)?.code ?? row.matter_id;

        return {
            id: row.id,
            matterId: matterCode,
            name: row.name,
            department: row.department,
            sources: row.sources ?? [],
            issuedAt: row.issued_at,
            holdActive: row.hold_active,
            ackStatus: row.ack_status,
            noticeSnippet: row.notice_snippet,
            lastRemindedAt: row.last_reminded_at
                ? formatDate(row.last_reminded_at, 'dd MMM h:mm a', 'en-US')
                : undefined,
        };
    }
}
