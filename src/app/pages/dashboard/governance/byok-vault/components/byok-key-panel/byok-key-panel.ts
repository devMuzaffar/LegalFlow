/*
   BYOK Key Panel

   Provider selection, key entry and the live cryptographic inspector. The
   plaintext key is cleared once encryption resolves, and every outcome is
   reported through a PrimeNG toast.
*/

import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HasPermissionDirective } from '@app/core/directives/has-permission.directive';
import { AppCard } from '@components/dashboard/app-card/app-card';
import { MessageService } from 'primeng/api';
import { ButtonDirective } from 'primeng/button';
import { Password } from 'primeng/password';
import { Select } from 'primeng/select';
import { Tag } from 'primeng/tag';
import { Tooltip } from 'primeng/tooltip';
import { ByokProvider } from '../../models/byok.models';
import { ByokVaultStore } from '../../store/byok-vault-store';

// Types
interface InspectorRow {
    label: string;
    value: string;
}

// Constants
const PROVIDER_LABEL: Record<ByokProvider, string> = {
    MOCK: 'Mock AI Demo',
    OPENAI: 'OpenAI',
    GEMINI: 'Google Gemini',
};

@Component({
    selector: 'app-byok-key-panel',
    imports: [FormsModule, HasPermissionDirective, AppCard, ButtonDirective, Password, Select, Tag, Tooltip],
    templateUrl: './byok-key-panel.html',
    host: { class: 'block h-full' },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ByokKeyPanel {
    // Vars
    readonly store = inject(ByokVaultStore);
    readonly messages = inject(MessageService);

    readonly provider = this.store.provider;
    readonly entry = this.store.entry;
    readonly busy = this.store.busy;

    readonly apiKey = signal('');

    readonly providerOptions: { label: string; value: ByokProvider }[] = [
        { label: 'Mock AI Demo', value: 'MOCK' },
        { label: 'OpenAI', value: 'OPENAI' },
        { label: 'Google Gemini', value: 'GEMINI' },
    ];

    // Derived
    readonly isDemo = computed(() => this.provider() === 'MOCK');
    readonly isEncrypted = this.store.isEncrypted;

    readonly placeholder = computed(() => (this.provider() === 'GEMINI' ? 'AIza…' : 'sk-…'));

    readonly ciphertextPreview = computed(() => {
        const entry = this.entry();
        return entry ? `${entry.ciphertextB64.slice(0, 32)}…` : '—';
    });

    /** Inspector status header. */
    readonly statusTitle = computed(() => (this.isEncrypted() ? 'Key sealed' : 'Demo mode'));

    readonly statusHint = computed(() => {
        const entry = this.entry();

        if (!entry) {
            return 'Mock provider in use · no ciphertext stored';
        }

        const sealedAt = new Date(entry.updatedAt).toLocaleString('en-GB', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
        });

        return `${PROVIDER_LABEL[entry.provider]} · sealed ${sealedAt}`;
    });

    readonly statusIcon = computed(() => (this.isEncrypted() ? 'pi-lock' : 'pi-lock-open'));

    readonly statusIconClass = computed(() =>
        this.isEncrypted()
            ? 'bg-emerald-50 text-emerald-700'
            : 'bg-surface-100 text-muted-color',
    );

    readonly statusSeverity = computed<'success' | 'secondary'>(() =>
        this.isEncrypted() ? 'success' : 'secondary',
    );

    /** Read-only crypto receipt for the sealed entry. */
    readonly rows = computed<InspectorRow[]>(() => {
        const entry = this.entry();

        return [
            { label: 'Provider', value: entry ? PROVIDER_LABEL[entry.provider] : '—' },
            { label: 'Algorithm', value: entry?.algorithm ?? 'AES-256-GCM' },
            { label: 'IV (Base64)', value: entry?.ivB64 ?? '—' },
            { label: 'Ciphertext', value: this.ciphertextPreview() },
            { label: 'Key Fingerprint', value: entry?.fingerprint ?? '—' },
            {
                label: 'Sealed At',
                value: entry
                    ? new Date(entry.updatedAt).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                    })
                    : '—',
            },
        ];
    });

    // Handlers
    onProviderChange(provider: ByokProvider): void {
        this.store.selectProvider(provider);
    }

    onKeyChange(value: string): void {
        this.apiKey.set(value);
    }

    async onSave(): Promise<void> {
        const saved = await this.store.saveKey(this.provider(), this.apiKey());

        this.apiKey.set('');

        if (saved) {
            this.messages.add({
                severity: 'success',
                summary: 'Key Sealed',
                detail: 'Key encrypted with AES-256-GCM and sealed in the vault.',
                life: 4000,
            });
            return;
        }

        this.messages.add({
            severity: 'warn',
            summary: 'No API Key',
            detail: 'Select OpenAI or Google Gemini and enter an API key first.',
            life: 4000,
        });
    }

    onPurge(): void {
        this.store.purge();
        this.apiKey.set('');

        this.messages.add({
            severity: 'info',
            summary: 'Vault Purged',
            detail: 'Ciphertext wiped. Vault reverted to demo mode.',
            life: 4000,
        });
    }
}
