/*
   Audit Service

   Global Supabase client for the append-only audit_logs table. Seals entries
   with a SHA-256 hash chain using stable key ordering so jsonb round-trips
   verify consistently.
*/

// Imports
import { Injectable, inject } from '@angular/core';
import { AuthStore } from '../auth/auth.store';
import { AuditLogRow } from '../models/legal-flow.models';
import { SupabaseService } from './supabase.service';

// Constants
export const GENESIS_HASH = 'GENESIS';

@Injectable({ providedIn: 'root' })
export class AuditService {
    private readonly supabase = inject(SupabaseService).client;
    private readonly auth = inject(AuthStore);

    async fetchLogs(): Promise<AuditLogRow[]> {
        const { data, error } = await this.supabase
            .from('audit_logs')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            throw error;
        }

        return (data ?? []) as AuditLogRow[];
    }

    async appendLog(
        action: string,
        matterId: string | null,
        payload: Record<string, unknown>,
    ): Promise<AuditLogRow> {
        const user = this.auth.user();
        if (!user) {
            throw new Error('Not authenticated');
        }

        const { data: latest } = await this.supabase
            .from('audit_logs')
            .select('hash')
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();

        const prev_hash = latest?.hash ?? GENESIS_HASH;
        const hash = await this.computeHash(
            prev_hash,
            user.email,
            user.role,
            action,
            payload,
        );

        const { data, error } = await this.supabase
            .from('audit_logs')
            .insert({
                matter_id: matterId,
                actor_email: user.email,
                actor_role: user.role,
                action,
                payload,
                prev_hash,
                hash,
            })
            .select()
            .single();

        if (error) {
            throw error;
        }

        return data as AuditLogRow;
    }

    async verifyChain(
        logs: readonly AuditLogRow[],
    ): Promise<{ valid: boolean; brokenIds: string[]; firstBrokenIndex: number }> {
        const ordered = [...logs].sort(
            (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
        );

        const brokenIds: string[] = [];
        let firstBrokenIndex = -1;
        let expectedPrev = GENESIS_HASH;

        for (let index = 0; index < ordered.length; index++) {
            const log = ordered[index];
            const linkBroken = log.prev_hash !== expectedPrev;
            const recomputed = await this.computeHash(
                log.prev_hash,
                log.actor_email,
                log.actor_role,
                log.action,
                log.payload ?? {},
            );
            const hashBroken = recomputed !== log.hash;

            if (linkBroken || hashBroken) {
                brokenIds.push(log.id);
                if (firstBrokenIndex < 0) {
                    firstBrokenIndex = index;
                }
            }

            expectedPrev = log.hash;
        }

        return {
            valid: brokenIds.length === 0,
            brokenIds,
            firstBrokenIndex,
        };
    }

    private async computeHash(
        prevHash: string,
        email: string,
        role: string,
        action: string,
        payload: Record<string, unknown>,
    ): Promise<string> {
        const raw = `${prevHash}|${email}|${role}|${action}|${this.stableStringify(payload)}`;
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
        return Array.from(new Uint8Array(buf))
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('');
    }

    private stableStringify(obj: Record<string, unknown>): string {
        const sorted: Record<string, unknown> = {};
        for (const key of Object.keys(obj).sort()) {
            sorted[key] = obj[key];
        }
        return JSON.stringify(sorted);
    }
}
