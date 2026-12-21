/*
   BYOK Vault

   Zero-knowledge key vault screen. Loads, saves and purges the `'default'` row
   in Supabase `vault_keys` through ByokVaultStore; active matter telemetry
   comes from LegalFlowStore.
*/

// Imports
import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { DashboardPageHeader } from '@components/dashboard/dashboard-page-header/dashboard-page-header';
import { LegalFlowStore } from '@core/stores/legal-flow.store';
import { Tag } from 'primeng/tag';
import { ByokKeyPanel, ByokTelemetry } from './components';
import { GovernanceStatCard } from './components/governance-stat-card/governance-stat-card';
import { ByokVaultStore } from './store/byok-vault-store';

@Component({
    selector: 'app-byok-vault',
    imports: [Tag, DashboardPageHeader, GovernanceStatCard, ByokKeyPanel, ByokTelemetry],
    templateUrl: './byok-vault.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ByokVault implements OnInit {
    // Vars
    readonly store = inject(ByokVaultStore);
    readonly legalFlow = inject(LegalFlowStore);

    readonly providerLabel = this.store.providerLabel;
    readonly encryptionStatus = this.store.encryptionStatus;
    readonly isEncrypted = this.store.isEncrypted;

    // Derived
    readonly activeMatter = this.legalFlow.activeMatter;

    readonly matterId = computed(() => this.activeMatter()?.code ?? '—');

    readonly vaultGb = computed(() => {
        const active = this.activeMatter();
        const stats = active?.eca_stats ?? {};
        return Number(active?.corpus_size_gb ?? stats.vault_gb ?? stats.vaultGb ?? 0);
    });

    readonly tokensM = computed(() => {
        const stats = this.activeMatter()?.eca_stats ?? {};
        const tokens = stats.ai_tokens ?? stats.aiTokens ?? 0;
        return (tokens / 1_000_000).toFixed(1);
    });

    readonly perDocFee = computed(() => {
        const stats = this.activeMatter()?.eca_stats ?? {};
        const fee = stats.per_doc_fee ?? stats.perDocFee ?? 0;
        return `$${fee.toFixed(2)} / doc`;
    });

    // Lifecycle
    ngOnInit(): void {
        void this.store.load();
    }
}
