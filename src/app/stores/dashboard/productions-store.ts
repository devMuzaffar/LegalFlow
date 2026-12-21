/*
   Productions Store

   Root-level signal store for Bates-numbered production batches (mocked) and
   the withheld privilege log derived live from Supabase documents where
   privilege !== 'NONE'.
*/

// Imports
import { Injectable, computed, inject, signal } from '@angular/core';
import { LegalFlowStore } from '@core/stores/legal-flow.store';
import { MOCK_PRODUCTION_BATCHES } from '@data/mock-productions.data';
import { PrivilegeLogEntry, ProductionBatch } from '@models/productions.models';
import { ReviewStore } from '@stores/dashboard/review-store';
import { downloadTextFile } from '@utils/download';

// Helpers
function cloneBatches(): ProductionBatch[] {
    return MOCK_PRODUCTION_BATCHES.map((b) => ({ ...b }));
}

function escapeCsvCell(value: string): string {
    return `"${value.replace(/"/g, '""')}"`;
}

@Injectable({ providedIn: 'root' })
export class ProductionsStore {
    // Vars
    private readonly legalFlow = inject(LegalFlowStore);
    private readonly reviewStore = inject(ReviewStore);
    private readonly _batches = signal<ProductionBatch[]>(cloneBatches());

    // Read
    readonly batches = this._batches.asReadonly();
    readonly activeMatterId = this.reviewStore.activeMatterId;

    /** Derived live from loaded documents marked privileged. */
    readonly privilegeLog = computed<PrivilegeLogEntry[]>(() =>
        this.legalFlow.privilegedDocuments().map((doc, index) => ({
            docId: doc.doc_code ?? doc.id,
            batesControl: `PRIV-${String(index + 1).padStart(3, '0')}`,
            date: (doc.received_at ?? doc.updated_at).slice(0, 10),
            custodian: doc.custodian,
            privilegeType:
                doc.privilege === 'ATTORNEY_CLIENT' ? 'Attorney-Client' : 'Work Product',
            basis:
                doc.coding_notes.trim() ||
                `Withheld under ${doc.privilege === 'ATTORNEY_CLIENT' ? 'Attorney-Client Privilege' : 'Work Product Doctrine'}.`,
        })),
    );

    // Helpers
    buildManifestPayload(batch: ProductionBatch): Record<string, unknown> {
        return {
            batchId: batch.id,
            matterId: batch.matterId,
            name: batch.name,
            status: batch.status,
            format: batch.format,
            batesRange: {
                start: batch.batesStart,
                end: batch.batesEnd,
            },
            counts: {
                producedDocs: batch.docCount,
                redactedDocs: batch.redactedCount,
                withheldPrivileged: batch.withheldPrivileged,
            },
            createdAt: batch.createdAt,
            exportedAt: new Date().toISOString(),
        };
    }

    // Mutations
    exportManifest(batchId: string): void {
        const batch = this._batches().find((b) => b.id === batchId);

        if (!batch || batch.status === 'DRAFT') {
            return;
        }

        const payload = JSON.stringify(this.buildManifestPayload(batch), null, 2);
        downloadTextFile(`${batch.id}-manifest.json`, payload, 'application/json;charset=utf-8');

        this.reviewStore.recordAuditEvent(
            'PRODUCTION_EXPORTED',
            batch.id,
            `Exported production manifest for ${batch.name} (${batch.batesStart}–${batch.batesEnd})`,
        );
    }

    downloadPrivilegeCsv(): void {
        const matterCode = this.activeMatterId() || 'matter';
        const header = ['Doc ID', 'Control #', 'Date', 'Custodian', 'Privilege Type', 'Withholding Basis'];
        const rows = this.privilegeLog().map((entry) =>
            [
                entry.docId,
                entry.batesControl,
                entry.date,
                entry.custodian,
                entry.privilegeType,
                entry.basis,
            ]
                .map(escapeCsvCell)
                .join(','),
        );

        const csv = [header.map(escapeCsvCell).join(','), ...rows].join('\r\n');
        downloadTextFile(`${matterCode}-privilege-log.csv`, csv, 'text/csv;charset=utf-8');

        this.reviewStore.recordAuditEvent(
            'PRIVILEGE_LOG_EXPORTED',
            matterCode,
            `Downloaded withheld privilege log CSV (${this.privilegeLog().length} entries)`,
        );
    }
}
