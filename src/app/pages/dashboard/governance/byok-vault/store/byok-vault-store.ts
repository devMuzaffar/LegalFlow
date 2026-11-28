/*
   BYOK Vault Store

   Holds the active BYOK provider and the sealed key record. Plaintext keys are
   never retained: only the AES-GCM ciphertext, IV and fingerprint are stored.
*/

import { Injectable, computed, inject, signal } from '@angular/core';
import { AuditStore } from '../../audit-logs/store/audit-store';
import { ByokProvider, VaultEntry } from '../models/byok.models';
import { ByokCryptoService } from '../services/byok-crypto.service';

// Constants
const PROVIDER_LABEL: Record<ByokProvider, string> = {
    MOCK: 'Mock AI Demo',
    OPENAI: 'OpenAI',
    GEMINI: 'Google Gemini',
};

@Injectable({ providedIn: 'root' })
export class ByokVaultStore {
    // Vars
    private readonly crypto = inject(ByokCryptoService);
    private readonly audit = inject(AuditStore);
    private readonly _provider = signal<ByokProvider>('MOCK');
    private readonly _entry = signal<VaultEntry | null>(null);
    private readonly _busy = signal(false);

    // Read
    readonly provider = this._provider.asReadonly();
    readonly entry = this._entry.asReadonly();
    readonly busy = this._busy.asReadonly();

    readonly isEncrypted = computed(() => this._entry() !== null);

    readonly providerLabel = computed(() => PROVIDER_LABEL[this._provider()]);

    readonly encryptionStatus = computed(() =>
        this.isEncrypted() ? 'AES-256-GCM Active' : 'Demo Mode',
    );

    // Handlers
    async saveKey(provider: ByokProvider, plaintext: string): Promise<boolean> {
        const trimmed = plaintext.trim();

        if (provider === 'MOCK' || !trimmed) {
            return false;
        }

        this._busy.set(true);

        try {
            const encrypted = await this.crypto.encrypt(trimmed);

            this._provider.set(provider);
            this._entry.set({
                provider,
                algorithm: encrypted.algorithm,
                ciphertextB64: encrypted.ciphertextB64,
                ivB64: encrypted.ivB64,
                fingerprint: encrypted.fingerprint,
                updatedAt: new Date().toISOString(),
            });

            this.audit.append(
                'BYOK_KEY_UPDATED',
                'VAULT',
                `${encrypted.algorithm} key sealed for ${PROVIDER_LABEL[provider]} · ${encrypted.fingerprint}`,
            );

            return true;
        } finally {
            this._busy.set(false);
        }
    }

    purge(): void {
        const previous = this._provider();
        const fingerprint = this._entry()?.fingerprint ?? 'none';

        this._entry.set(null);
        this._provider.set('MOCK');

        this.audit.append(
            'BYOK_KEY_PURGED',
            'VAULT',
            `Ciphertext wiped for ${PROVIDER_LABEL[previous]} · ${fingerprint}`,
        );
    }

    selectProvider(provider: ByokProvider): void {
        this._provider.set(provider);
    }
}
