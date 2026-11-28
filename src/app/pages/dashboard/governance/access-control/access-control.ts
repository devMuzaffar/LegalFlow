/*
   Access Control

   RBAC matrix screen. Reads the permission matrix data and the active session
   role from the root AuditStore, which every route shares.
*/

import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SelectButton } from 'primeng/selectbutton';
import { DashboardPageHeader } from '../../components/dashboard-page-header/dashboard-page-header';
import { AuditStore } from '../audit-logs/store/audit-store';
import { AccessRoleCard, PermissionMatrix } from './components';
import { PERMISSION_MATRIX } from './data/rbac-matrix.data';
import { ROLE_CARDS } from './data/role-cards.data';
import { AppRole } from './models/rbac.models';

@Component({
    selector: 'app-access-control',
    imports: [FormsModule, SelectButton, DashboardPageHeader, AccessRoleCard, PermissionMatrix],
    templateUrl: './access-control.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccessControl {
    // Vars
    private readonly audit = inject(AuditStore);

    readonly roleCards = ROLE_CARDS;
    readonly permissions = PERMISSION_MATRIX;
    readonly activeRole = this.audit.actorRole;

    readonly roleOptions: { label: string; value: AppRole }[] = ROLE_CARDS.map((card) => ({
        label: card.role,
        value: card.role,
    }));

    // Derived
    readonly activePermissions = computed(() => {
        const role = this.activeRole();

        return this.permissions.filter((row) => {
            switch (role) {
                case 'Matter Admin':
                    return row.matterAdmin;
                case 'Lead Reviewer':
                    return row.leadReviewer;
                case 'Compliance Auditor':
                    return row.complianceAuditor;
            }
        }).length;
    });

    // Handlers
    onRoleChange(role: AppRole): void {
        this.audit.setActorRole(role);
    }
}
