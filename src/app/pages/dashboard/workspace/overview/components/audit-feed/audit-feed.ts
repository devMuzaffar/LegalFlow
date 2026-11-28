/*
   Audit Feed

   Compact list of the most recent immutable audit events. Each row pairs a
   tone-coded action icon with the target, actor and relative time; the full
   SHA-256 hash sits in a tooltip on the target.
*/

import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Tooltip } from 'primeng/tooltip';
import { AppCard } from '../../../../components/app-card/app-card';
import { AuditEntry } from '../../data/matters';

// Constants
const VISIBLE_EVENTS = 6;

@Component({
    selector: 'app-audit-feed',
    imports: [AppCard, RouterLink, Tooltip],
    templateUrl: './audit-feed.html',
    host: { class: 'block' },
})
export class AuditFeed {
    // Vars
    readonly entries = input.required<readonly AuditEntry[]>();

    // Derived
    readonly events = computed(() => [...this.entries()]);

    readonly recent = computed(() => this.events().slice(0, VISIBLE_EVENTS));

    readonly remaining = computed(() => Math.max(0, this.events().length - VISIBLE_EVENTS));

    // Helpers
    shortHash(sha256: string): string {
        return `${sha256.slice(0, 10)}…${sha256.slice(-4)}`;
    }

    ago(minutes: number): string {
        if (minutes < 60) return `${minutes}m ago`;
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        return m ? `${h}h ${m}m ago` : `${h}h ago`;
    }

    icon(action: AuditEntry['action']): string {
        switch (action) {
            case 'AI_CONFIRMED':
                return 'pi-check-circle';
            case 'AI_REVERSED':
                return 'pi-undo';
            case 'PRIVILEGE_CODED':
                return 'pi-lock';
            case 'CODING_SAVED':
                return 'pi-save';
            case 'LEGAL_HOLD_ISSUED':
                return 'pi-shield';
            case 'LEGAL_HOLD_RELEASED':
                return 'pi-unlock';
            case 'LEGAL_HOLD_REMINDER':
                return 'pi-bell';
            case 'PROCESSING_RETRIED':
                return 'pi-refresh';
            case 'PRODUCTION_EXPORTED':
            case 'PRIVILEGE_LOG_EXPORTED':
                return 'pi-download';
            case 'BYOK_KEY_UPDATED':
                return 'pi-key';
            case 'BYOK_KEY_PURGED':
                return 'pi-trash';
        }
    }

    tone(action: AuditEntry['action']): string {
        switch (action) {
            case 'AI_CONFIRMED':
            case 'BYOK_KEY_UPDATED':
                return 'bg-emerald-50 text-emerald-700';
            case 'AI_REVERSED':
            case 'BYOK_KEY_PURGED':
            case 'LEGAL_HOLD_RELEASED':
                return 'bg-rose-50 text-rose-700';
            case 'LEGAL_HOLD_ISSUED':
            case 'LEGAL_HOLD_REMINDER':
                return 'bg-amber-50 text-amber-700';
            default:
                return 'bg-sky-50 text-sky-700';
        }
    }

    label(action: AuditEntry['action']): string {
        switch (action) {
            case 'AI_REVERSED':
                return 'Reviewer reversed';
            case 'AI_CONFIRMED':
                return 'AI confirmed';
            case 'PRIVILEGE_CODED':
                return 'Privilege coded';
            case 'CODING_SAVED':
                return 'Coding saved';
            case 'LEGAL_HOLD_ISSUED':
                return 'Legal hold issued';
            case 'LEGAL_HOLD_RELEASED':
                return 'Legal hold released';
            case 'LEGAL_HOLD_REMINDER':
                return 'Hold reminder sent';
            case 'PROCESSING_RETRIED':
                return 'OCR retried';
            case 'PRODUCTION_EXPORTED':
                return 'Manifest exported';
            case 'PRIVILEGE_LOG_EXPORTED':
                return 'Privilege log CSV';
            case 'BYOK_KEY_UPDATED':
                return 'BYOK key sealed';
            case 'BYOK_KEY_PURGED':
                return 'BYOK key purged';
        }
    }

    severity(action: AuditEntry['action']): 'danger' | 'info' | 'warn' {
        switch (action) {
            case 'AI_REVERSED':
            case 'LEGAL_HOLD_RELEASED':
                return 'danger';
            case 'AI_CONFIRMED':
            case 'CODING_SAVED':
            case 'PRIVILEGE_CODED':
            case 'PROCESSING_RETRIED':
            case 'PRODUCTION_EXPORTED':
            case 'PRIVILEGE_LOG_EXPORTED':
            case 'BYOK_KEY_UPDATED':
                return 'info';
            case 'LEGAL_HOLD_ISSUED':
            case 'LEGAL_HOLD_REMINDER':
            case 'BYOK_KEY_PURGED':
                return 'warn';
        }
    }
}