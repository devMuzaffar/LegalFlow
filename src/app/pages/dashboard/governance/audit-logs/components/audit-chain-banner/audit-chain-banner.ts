/*
   Audit Chain Banner

   Chain integrity summary card. Renders the last verification result as three
   counters plus a digest strip; the verify, tamper and reset controls live in
   the page header.
*/

import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Tag } from 'primeng/tag';
import { AppCard } from '@app/pages/dashboard/components/app-card/app-card';
import { ChainStatus } from '../../models/audit.models';

@Component({
    selector: 'app-audit-chain-banner',
    imports: [AppCard, Tag],
    templateUrl: './audit-chain-banner.html',
    host: { class: 'block' },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuditChainBanner {
    // Vars
    readonly status = input<ChainStatus>('UNVERIFIED');
    readonly verifiedCount = input<number>(0);
    readonly total = input<number>(0);
    readonly brokenCount = input<number>(0);
    readonly firstBrokenIndex = input<number>(-1);
    readonly headHash = input<string>('—');

    // Derived
    readonly statusLabel = computed(() => {
        switch (this.status()) {
            case 'VALID':
                return `Chain Valid — ${this.verifiedCount()} verified`;
            case 'BROKEN':
                return `Tamper Detected — Row #${this.firstBrokenIndex() + 1}`;
            case 'UNVERIFIED':
                return 'Unverified';
        }
    });

    readonly statusSeverity = computed<'success' | 'danger' | 'secondary'>(() => {
        switch (this.status()) {
            case 'VALID':
                return 'success';
            case 'BROKEN':
                return 'danger';
            case 'UNVERIFIED':
                return 'secondary';
        }
    });

    readonly summary = computed(() => {
        switch (this.status()) {
            case 'VALID':
                return 'Every event hash recomputed from genesis and matched.';
            case 'BROKEN':
                return 'One or more events no longer match their stored SHA-256 hash.';
            case 'UNVERIFIED':
                return 'Run a verification to confirm no event has been altered.';
        }
    });

    readonly verifiedIconClass = computed(() =>
        this.status() === 'VALID' ? 'text-emerald-700' : 'text-muted-color',
    );

    readonly verifiedValueClass = computed(() =>
        this.verifiedCount() > 0 ? 'text-emerald-700' : 'text-surface-900',
    );

    readonly brokenIconClass = computed(() =>
        this.brokenCount() > 0 ? 'text-rose-700' : 'text-muted-color',
    );

    readonly brokenValueClass = computed(() =>
        this.brokenCount() > 0 ? 'text-rose-700' : 'text-surface-900',
    );
}
