/*
   BYOK Vault

   Zero-knowledge key vault screen. Provider and encryption status come from the
   ByokVaultStore; every save or purge lands in the hash-chained AuditStore.
*/

import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Tag } from 'primeng/tag';
import { DashboardPageHeader } from '@app/pages/dashboard/components/dashboard-page-header/dashboard-page-header';
import { FALLBACK_MATTER } from '@app/pages/dashboard/workspace/overview/data/matters';
import { ByokKeyPanel, ByokTelemetry } from './components';
import { GovernanceStatCard } from './components/governance-stat-card/governance-stat-card';
import { ByokVaultStore } from './store/byok-vault-store';

@Component({
    selector: 'app-byok-vault',
    imports: [Tag, DashboardPageHeader, GovernanceStatCard, ByokKeyPanel, ByokTelemetry],
    templateUrl: './byok-vault.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ByokVault {
    // Vars
    readonly store = inject(ByokVaultStore);
    readonly matter = FALLBACK_MATTER;

    readonly providerLabel = this.store.providerLabel;
    readonly encryptionStatus = this.store.encryptionStatus;
    readonly isEncrypted = this.store.isEncrypted;

    // Derived
    readonly tokensM = computed(() => (this.matter.aiTokens / 1_000_000).toFixed(1));
    readonly matterId = this.matter.id;
    readonly vaultGb = this.matter.vaultGb;
    readonly perDocFee = `$${this.matter.perDocFee.toFixed(2)} / doc`;
}
