/*
   BYOK Vault Store

   Persists the active BYOK provider and sealed AES-256-GCM ciphertext in the
   Supabase `vault_keys` table (`org_id = 'default'`). Plaintext keys are never
   retained or sent to the database.
*/

// Imports
import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthStore } from '@core/auth/auth.store';
import { VaultKeyRow } from '@core/models/legal-flow.models';
import { SupabaseService } from '@core/services/supabase.service';
import { AuditStore } from '@stores/dashboard/audit-store';
import { MessageService } from 'primeng/api';
import { ByokProvider, VaultEntry } from '../models/byok.models';
import { ByokCryptoService } from '../services/byok-crypto.service';

// Constants
const ORG_ID = 'default';

const PROVIDER_LABEL: Record<ByokProvider, string> = {
    MOCK: 'Mock AI Demo',
    OPENAI: 'OpenAI',
    GEMINI: 'Google Gemini',
};

@Injectable({ providedIn: 'root' })
export class ByokVaultStore {
    // Vars
    private readonly supabase = inject(SupabaseService).client;
    private readonly auth = inject(AuthStore);
    private readonly crypto = inject(ByokCryptoService);
    private readonly audit = inject(AuditStore);
    private readonly toast = inject(MessageService);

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

    // Load
    async load(): Promise<void> {
        this._busy.set(true);
        try {
            const { data, error } = await this.supabase
                .from('vault_keys')
                .select('*')
                .eq('org_id', ORG_ID)
                .maybeSingle();

            if (error) {
                throw error;
            }

            if (!data) {
                this._entry.set(null);
                this._provider.set('MOCK');
                return;
            }

            const row = data as VaultKeyRow;
            if (row.provider === 'MOCK' || !row.ciphertext_b64) {
                this._entry.set(null);
                this._provider.set('MOCK');
                return;
            }

            this._provider.set(row.provider);
            this._entry.set({
                provider: row.provider,
                algorithm: row.algorithm,
                ciphertextB64: row.ciphertext_b64,
                ivB64: row.iv_b64,
                fingerprint: row.fingerprint,
                updatedAt: row.updated_at,
            });
        } catch (err) {
            this._entry.set(null);
            this._provider.set('MOCK');
            this.toast.add({
                severity: 'error',
                summary: 'Vault Access Denied',
                detail: (err as Error)?.message || 'Unable to read BYOK vault key.',
            });
        } finally {
            this._busy.set(false);
        }
    }

    // Handlers
    async saveKey(provider: ByokProvider, plaintext: string): Promise<boolean> {
        const trimmed = plaintext.trim();
        if (provider === 'MOCK' || !trimmed) {
            return false;
        }

        this._busy.set(true);
        try {
            const encrypted = await this.crypto.encrypt(trimmed);
            const updatedAt = new Date().toISOString();
            const payload = {
                org_id: ORG_ID,
                provider,
                algorithm: encrypted.algorithm,
                ciphertext_b64: encrypted.ciphertextB64,
                iv_b64: encrypted.ivB64,
                fingerprint: encrypted.fingerprint,
                updated_by: this.auth.user()?.id ?? null,
                updated_at: updatedAt,
            };

            const { data, error } = await this.supabase
                .from('vault_keys')
                .upsert(payload, { onConflict: 'org_id' })
                .select()
                .single();

            if (error) {
                throw error;
            }

            const row = data as VaultKeyRow;
            this._provider.set(row.provider);
            this._entry.set({
                provider: row.provider,
                algorithm: row.algorithm,
                ciphertextB64: row.ciphertext_b64,
                ivB64: row.iv_b64,
                fingerprint: row.fingerprint,
                updatedAt: row.updated_at,
            });

            this.audit.append(
                'BYOK_KEY_UPDATED',
                'VAULT',
                `${row.algorithm} key sealed for ${PROVIDER_LABEL[row.provider]} · ${row.fingerprint}`,
            );

            return true;
        } catch (err) {
            this.toast.add({
                severity: 'error',
                summary: 'Vault Save Denied',
                detail: (err as Error)?.message || 'Unable to save key to vault_keys.',
            });
            return false;
        } finally {
            this._busy.set(false);
        }
    }

    async purge(): Promise<boolean> {
        const previous = this._provider();
        const fingerprint = this._entry()?.fingerprint ?? 'none';

        this._busy.set(true);
        try {
            const { error } = await this.supabase
                .from('vault_keys')
                .update({
                    provider: 'MOCK',
                    ciphertext_b64: '',
                    iv_b64: '',
                    fingerprint: '',
                    updated_by: this.auth.user()?.id ?? null,
                    updated_at: new Date().toISOString(),
                })
                .eq('org_id', ORG_ID)
                .select()
                .single();

            if (error) {
                throw error;
            }

            this._entry.set(null);
            this._provider.set('MOCK');

            this.audit.append(
                'BYOK_KEY_PURGED',
                'VAULT',
                `Ciphertext wiped for ${PROVIDER_LABEL[previous]} · ${fingerprint}`,
            );
            return true;
        } catch (err) {
            this.toast.add({
                severity: 'error',
                summary: 'Vault Purge Denied',
                detail: (err as Error)?.message || 'Unable to purge key from vault_keys.',
            });
            return false;
        } finally {
            this._busy.set(false);
        }
    }

    selectProvider(provider: ByokProvider): void {
        this._provider.set(provider);
    }
}
