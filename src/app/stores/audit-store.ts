/*
   Audit Store

   Root-level owner of the immutable audit trail. Seals every event with a real
   SHA-256 hash chained to its predecessor, verifies the chain on demand, and
   offers a tamper simulation that leaves the stored hash untouched.
*/

import { Injectable, computed, signal } from '@angular/core';
import { buildSeedAuditEvents } from '../pages/dashboard/governance/audit-logs/data/mock-audit-chain.data';
import {
    AuditAction,
    AuditActorRole,
    AuditEvent,
    ChainVerification,
} from '../pages/dashboard/governance/audit-logs/models/audit.models';
import { GENESIS_HASH, chainPayload, computeEventHash } from '../pages/dashboard/governance/audit-logs/utils/crypto-hash.util';

@Injectable({ providedIn: 'root' })
export class AuditStore {
    // Vars
    private readonly seeds = buildSeedAuditEvents();
    private readonly _events = signal<AuditEvent[]>(this.newestFirst(this.seeds));
    private readonly _actorRole = signal<AuditActorRole>('Lead Reviewer');
    private sequence = this.seeds.length;
    private queue: Promise<void> = Promise.resolve();

    // Read
    /** Newest first, which is the order every feed renders. */
    readonly events = this._events.asReadonly();
    readonly actorRole = this._actorRole.asReadonly();

    readonly eventCount = computed(() => this._events().length);

    readonly latestHash = computed(() => this._events()[0]?.hash ?? GENESIS_HASH);

    constructor() {
        this.scheduleSeal();
    }

    // Mutations
    append(action: AuditAction, docId: string, detail: string): void {
        const event: AuditEvent = {
            id: `EVT-${String(++this.sequence).padStart(4, '0')}`,
            timestamp: new Date().toISOString(),
            actorRole: this._actorRole(),
            action,
            docId,
            detail,
            prevHash: '',
            hash: '',
        };

        this._events.update((events) => [event, ...events]);
        this.scheduleSeal();
    }

    setActorRole(role: AuditActorRole): void {
        this._actorRole.set(role);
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
    private newestFirst(events: readonly AuditEvent[]): AuditEvent[] {
        return [...events].reverse();
    }

    private scheduleSeal(): void {
        this.queue = this.queue.then(() => this.sealPending()).catch(() => undefined);
    }

    /** Seals unhashed events onto the tail of the existing chain. */
    private async sealPending(): Promise<void> {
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
