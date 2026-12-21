/*
   Audit Store

   Root-level owner of the immutable audit trail. Seals every event with a real
   SHA-256 hash chained to its predecessor, verifies the chain on demand, and
   offers a tamper simulation that leaves the stored hash untouched.
*/

// Imports
import { computed, inject, Injectable, signal } from '@angular/core';
import { AuthStore } from '@app/core/auth/auth.store';
import { Role } from '@app/core/auth/rbac.config';
import { buildSeedAuditEvents } from '@data/mock-audit-chain.data';
import {
    AuditAction,
    AuditActorRole,
    AuditEvent,
    ChainVerification,
} from '@models/audit.models';
import { chainPayload, computeEventHash, GENESIS_HASH } from '@utils/crypto-hash.util';

@Injectable({ providedIn: 'root' })
export class AuditStore {
    // Vars
    private readonly auth = inject(AuthStore);
    readonly seeds = buildSeedAuditEvents();
    readonly _events = signal<AuditEvent[]>(this.newestFirst(this.seeds));
    sequence = this.seeds.length;
    queue: Promise<void> = Promise.resolve();

    // Read
    /** Newest first, which is the order every feed renders. */
    readonly events = this._events.asReadonly();
    readonly actorRole = computed(() => this.toAuditRole(this.auth.role()));

    readonly eventCount = computed(() => this._events().length);

    readonly latestHash = computed(() => this._events()[0]?.hash ?? GENESIS_HASH);

    constructor() {
        this.scheduleSeal();
    }

    // Mutations
    setActorRole(role: AuditActorRole): void {
        void this.auth.switchDemoRole(this.toAuthRole(role));
    }

    append(action: AuditAction, docId: string, detail: string): void {
        const event: AuditEvent = {
            id: `EVT-${String(++this.sequence).padStart(4, '0')}`,
            timestamp: new Date().toISOString(),
            actorRole: this.actorRole(),
            action,
            docId,
            detail,
            prevHash: '',
            hash: '',
        };

        this._events.update((events) => [event, ...events]);
        this.scheduleSeal();
    }

    /** Alters one detail string in place, leaving the stored hash stale. */
    async tamper(): Promise<string | null> {
        await this.queue;

        const chronological = this.chronological();

        if (chronological.length === 0) {
            return null;
        }

        const targetIndex = Math.floor(chronological.length / 2);
        const target = chronological[targetIndex];

        chronological[targetIndex] = {
            ...target,
            detail: `${target.detail} · [record altered after signing]`,
        };

        this._events.set(this.newestFirst(chronological));

        return target.id;
    }

    async reset(): Promise<void> {
        await this.queue;
        this.sequence = this.seeds.length;
        this._events.set(this.newestFirst(this.seeds));
        this.scheduleSeal();
    }

    // Verification
    async verify(): Promise<ChainVerification> {
        await this.queue;

        const chronological = this.chronological();
        const brokenIds: string[] = [];
        let firstBrokenIndex = -1;
        let prevHash = GENESIS_HASH;

        for (let index = 0; index < chronological.length; index++) {
            const event = chronological[index];
            const expectedHash = await computeEventHash(chainPayload(event, event.prevHash));
            const linkBroken = event.prevHash !== prevHash;
            const hashBroken = event.hash !== expectedHash;

            if (linkBroken || hashBroken) {
                brokenIds.push(event.id);

                if (firstBrokenIndex < 0) {
                    firstBrokenIndex = index;
                }
            }

            prevHash = event.hash;
        }

        return {
            status: brokenIds.length ? 'BROKEN' : 'VALID',
            verifiedCount: chronological.length - brokenIds.length,
            total: chronological.length,
            brokenIds,
            firstBrokenIndex,
        };
    }

    /** Chronological snapshot, oldest first. */
    chronological(): AuditEvent[] {
        return this.newestFirst(this._events());
    }

    // Helpers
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

    private toAuditRole(role: Role | null): AuditActorRole {
        switch (role) {
            case 'MATTER_ADMIN':
                return 'Matter Admin';
            case 'COMPLIANCE_AUDITOR':
                return 'Compliance Auditor';
            case 'LEAD_REVIEWER':
            default:
                return 'Lead Reviewer';
        }
    }

    newestFirst(events: readonly AuditEvent[]): AuditEvent[] {
        return [...events].reverse();
    }

    scheduleSeal(): void {
        this.queue = this.queue.then(() => this.sealPending()).catch(() => undefined);
    }

    /** Seals unhashed events onto the tail of the existing chain. */
    async sealPending(): Promise<void> {
        const chronological = this.chronological();

        if (!chronological.some((event) => !event.hash)) {
            return;
        }

        let prevHash = GENESIS_HASH;
        const sealed: AuditEvent[] = [];

        for (const event of chronological) {
            if (event.hash) {
                prevHash = event.hash;
                sealed.push(event);
                continue;
            }

            const hash = await computeEventHash(chainPayload(event, prevHash));

            sealed.push({ ...event, prevHash, hash });
            prevHash = hash;
        }

        this._events.set(this.newestFirst(sealed));
    }
}
