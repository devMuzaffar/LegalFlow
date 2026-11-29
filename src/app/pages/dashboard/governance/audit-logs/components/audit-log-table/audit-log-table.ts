/*
   Audit Log Table

   Write-once rendering of the hash-chained trail. No edit or delete actions
   exist; rows flagged by verification get a red tint and a TAMPERED badge.
*/

import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ButtonDirective } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { Tooltip } from 'primeng/tooltip';
import { AppCard } from '@app/pages/dashboard/components/app-card/app-card';
import { AuditEvent } from '../../models/audit.models';
import { actionLabel, actionSeverity, roleSeverity } from '../../utils/audit-label.util';

@Component({
    selector: 'app-audit-log-table',
    imports: [DatePipe, AppCard, ButtonDirective, TableModule, Tag, Tooltip],
    templateUrl: './audit-log-table.html',
    host: { class: 'block' },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuditLogTable {
    // Vars
    readonly events = input.required<readonly AuditEvent[]>();
    readonly brokenIds = input<readonly string[]>([]);
    readonly pageSize = input<number>(10);

    readonly exportJson = output<void>();

    // Derived
    readonly rows = computed(() => [...this.events()]);

    readonly countLabel = computed(() => {
        const count = this.rows().length;
        return `${count} ${count === 1 ? 'event' : 'events'}`;
    });

    // Helpers
    isBroken(id: string): boolean {
        return this.brokenIds().includes(id);
    }

    shortHash(hash: string): string {
        return hash ? `${hash.slice(0, 10)}…${hash.slice(-6)}` : 'sealing…';
    }

    hashTooltip(entry: AuditEvent): string {
        return `hash ${entry.hash || 'pending'} · prev ${entry.prevHash || 'pending'}`;
    }

    label(action: AuditEvent['action']): string {
        return actionLabel(action);
    }

    severity(action: AuditEvent['action']): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
        return actionSeverity(action);
    }

    roleTag(role: AuditEvent['actorRole']): 'info' | 'warn' | 'secondary' {
        return roleSeverity(role);
    }
}
