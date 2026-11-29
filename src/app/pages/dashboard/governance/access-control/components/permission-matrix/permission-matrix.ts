/*
   Permission Matrix

   Ten-row RBAC matrix. Grants render as green checks, denials as muted dashes,
   so separation of duties is readable without colour-only cues.
*/

import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { AppCard } from '@app/pages/dashboard/components/app-card/app-card';
import { PermissionCategory, PermissionRow } from '../../models/rbac.models';

@Component({
    selector: 'app-permission-matrix',
    imports: [AppCard, TableModule, Tag],
    templateUrl: './permission-matrix.html',
    host: { class: 'block' },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermissionMatrix {
    // Vars
    readonly rows = input.required<readonly PermissionRow[]>();

    // Derived
    readonly tableRows = computed(() => [...this.rows()]);

    readonly grants = computed(() =>
        this.rows().reduce(
            (total, row) =>
                total +
                Number(row.matterAdmin) +
                Number(row.leadReviewer) +
                Number(row.complianceAuditor),
            0,
        ),
    );

    // Helpers
    categorySeverity(category: PermissionCategory): 'info' | 'warn' | 'secondary' {
        switch (category) {
            case 'Workspace':
                return 'info';
            case 'Discovery':
                return 'warn';
            case 'Governance':
                return 'secondary';
        }
    }
}
