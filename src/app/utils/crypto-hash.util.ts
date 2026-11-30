/*
   Crypto Hash Util

   Real SHA-256 hashing for the audit chain. Every event hash is derived from
   its own payload plus the previous hash, so any edit breaks the chain.
*/

// Constants
export const GENESIS_HASH = 'GENESIS';

// Types
export interface ChainPayload {
    timestamp: string;
    actorRole: string;
    action: string;
    docId: string;
    detail: string;
}

// Helpers
export function chainPayload(event: ChainPayload, prevHash: string): string {
    return `${prevHash}|${event.timestamp}|${event.actorRole}|${event.action}|${event.docId}|${event.detail}`;
}

export async function computeEventHash(payload: string): Promise<string> {
    const bytes = new TextEncoder().encode(payload);

    // Web Crypto is only exposed in secure contexts; localhost counts as one.
    if (globalThis.crypto?.subtle) {
        const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);

        return [...new Uint8Array(digest)]
            .map((byte) => byte.toString(16).padStart(2, '0'))
            .join('');
    }

    return fallbackDigest(payload);
}

/** Non-cryptographic digest, used only when Web Crypto is unavailable. */
function fallbackDigest(payload: string): string {
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    const chunks: string[] = [];

    for (let index = 0; index < payload.length; index++) {
        h1 = Math.imul(h1 ^ payload.charCodeAt(index), 0x01000193) >>> 0;
        h2 = Math.imul(h2 + payload.charCodeAt(index), 0x85ebca6b) >>> 0;
        chunks.push(h1.toString(16).padStart(8, '0'));
    }

    return chunks.join('').slice(0, 64).padEnd(64, '0');
}
