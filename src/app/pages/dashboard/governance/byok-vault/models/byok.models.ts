/*
   BYOK Models

   Contracts for the zero-knowledge key vault: the supported providers and the
   sealed ciphertext record. No plaintext key field exists by design.
*/

// Types
export type ByokProvider = 'MOCK' | 'OPENAI' | 'GEMINI';

export interface VaultEntry {
    provider: ByokProvider;
    algorithm: string;
    ciphertextB64: string;
    ivB64: string;
    /** Last four characters of the plaintext key, prefixed with dots. */
    fingerprint: string;
    updatedAt: string;
}
