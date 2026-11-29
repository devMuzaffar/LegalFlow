/*
   Audit Logs

   Immutable audit trail screen. Reads the root AuditStore, verifies the SHA-256
   chain, simulates tampering and exports the sealed trail as JSON. Chain
   verification results are announced with PrimeNG toasts.
*/

import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MessageService } from 'primeng/api';
import { ButtonDirective } from 'primeng/button';
import { Toast } from 'primeng/toast';
import { DashboardPageHeader } from '@app/pages/dashboard/components/dashboard-page-header/dashboard-page-header';
import { downloadTextFile } from '@app/pages/dashboard/discovery/utils/download';
import { AuditChainBanner, AuditFilters, AuditLogTable } from './components';
import {
    AuditAction,
    AuditActorRole,
    ChainVerification,
} from './models/audit.models';
import { AuditStore } from '@app/stores/audit-store';
import { actionLabel } from './utils/audit-label.util';

@Component({
    selector: 'app-audit-logs',
    imports: [ButtonDirective, Toast, DashboardPageHeader, AuditChainBanner, AuditFilters, AuditLogTable],
    templateUrl: './audit-logs.html',
    providers: [MessageService],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuditLogs {
    // Vars
    readonly store = inject(AuditStore);
    readonly messages = inject(MessageService);

    readonly query = signal('');
    readonly action = signal<'ALL' | AuditAction>('ALL');
    readonly role = signal<'ALL' | AuditActorRole>('ALL');
    readonly verification = signal<ChainVerification | null>(null);

    readonly events = this.store.events;

    // Derived
    readonly status = computed(() => this.verification()?.status ?? 'UNVERIFIED');
    readonly brokenIds = computed(() => this.verification()?.brokenIds ?? []);
    readonly verifiedCount = computed(() => this.verification()?.verifiedCount ?? 0);
    readonly total = computed(() => this.events().length);
    readonly firstBrokenIndex = computed(() => this.verification()?.firstBrokenIndex ?? -1);

    readonly headHash = computed(() => {
        const hash = this.store.latestHash();
        return hash === 'GENESIS' ? hash : `${hash.slice(0, 16)}…`;
    });

    readonly filteredEvents = computed(() => {
        const query = this.query().trim().toLowerCase();
        const action = this.action();
        const role = this.role();

        return this.events().filter((event) => {
            const matchesAction = action === 'ALL' || event.action === action;
            const matchesRole = role === 'ALL' || event.actorRole === role;
            const matchesQuery =
                !query ||
                event.docId.toLowerCase().includes(query) ||
                event.detail.toLowerCase().includes(query) ||
                actionLabel(event.action).toLowerCase().includes(query);

            return matchesAction && matchesRole && matchesQuery;
        });
    });

    // Handlers
    async onVerify(): Promise<void> {
        const result = await this.store.verify();

        this.verification.set(result);

        if (result.status === 'VALID') {
            this.messages.add({
                severity: 'success',
                summary: 'Chain Valid',
                detail: `${result.verifiedCount} events verified from genesis to latest.`,
                life: 4000,
            });
            return;
        }

        this.messages.add({
            severity: 'error',
            summary: 'Chain Broken',
            detail: `Tamper detected at row #${result.firstBrokenIndex + 1}. ${result.brokenIds.length} event(s) failed verification.`,
            life: 5000,
        });
    }

    async onTamper(): Promise<void> {
        const tamperedId = await this.store.tamper();

        this.verification.set(null);

        this.messages.add({
            severity: 'warn',
            summary: 'Tamper Simulated',
            detail: tamperedId
                ? `${tamperedId} was altered without re-signing. Run verification to detect it.`
                : 'No events available to alter.',
            life: 4000,
        });
    }

    async onReset(): Promise<void> {
        await this.store.reset();
        this.verification.set(null);

        this.messages.add({
            severity: 'info',
            summary: 'Chain Reset',
            detail: 'Trail restored to the sealed seed state.',
            life: 4000,
        });
    }

    onExport(): void {
        const payload = JSON.stringify(this.store.chronological(), null, 2);

        downloadTextFile(
            'legalflow-audit-trail.json',
            payload,
            'application/json;charset=utf-8',
        );
    }

    onQueryChange(query: string): void {
        this.query.set(query);
    }

    onActionChange(action: 'ALL' | AuditAction): void {
        this.action.set(action);
    }

    onRoleChange(role: 'ALL' | AuditActorRole): void {
        this.role.set(role);
    }

    onClearFilters(): void {
        this.query.set('');
        this.action.set('ALL');
        this.role.set('ALL');
    }
}
