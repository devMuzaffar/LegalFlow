/*
   BYOK Crypto Service

   Real AES-256-GCM encryption for Bring-Your-Own-Key AI credentials. The key
   lives only in memory; callers persist the ciphertext, IV and fingerprint.
*/

import { Injectable } from '@angular/core';

// Types
export interface EncryptedKey {
    algorithm: string;
    ciphertextB64: string;
    ivB64: string;
    fingerprint: string;
}

// Constants
const ALGORITHM = 'AES-256-GCM';

@Injectable({ providedIn: 'root' })
export class ByokCryptoService {
    // Vars
    private key: CryptoKey | null = null;

    // Handlers
    async encrypt(plaintext: string): Promise<EncryptedKey> {
        const key = await this.ensureKey();
        const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
        const encoded = new TextEncoder().encode(plaintext);
        const cipher = await globalThis.crypto.subtle.encrypt(
            { name: 'AES-GCM', iv },
            key,
            encoded,
        );

        return {
            algorithm: ALGORITHM,
            ciphertextB64: toBase64(new Uint8Array(cipher)),
            ivB64: toBase64(iv),
            fingerprint: `•••• ${plaintext.slice(-4).toUpperCase()}`,
        };
    }

    // Helpers
    private async ensureKey(): Promise<CryptoKey> {
        if (!this.key) {
            this.key = await globalThis.crypto.subtle.generateKey(
                { name: 'AES-GCM', length: 256 },
                false,
                ['encrypt', 'decrypt'],
            );
        }

        return this.key;
    }
}

// Helpers
function toBase64(bytes: Uint8Array): string {
    let binary = '';

    for (const byte of bytes) {
        binary += String.fromCharCode(byte);
    }

    return btoa(binary);
}
