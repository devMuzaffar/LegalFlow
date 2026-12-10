/*
   Matters

   Types and seed data for the ECA Overview. Numbers are internally consistent:
   custodian docs sum to reviewReady and the custodian PII / privilege sums
   match the AI risk flag totals.
*/

// Types
import type { AuditAction } from '@models/audit.models';
import { MOCK_MATTERS } from '@data/mock-matters.data';

export type { AuditAction };

export interface PipelineStep {
    label: string;
    progress: number; // 0-100
    /** One-line stat shown on hover. */
    detail: string;
}

export interface FileType {
    label: string;
    pct: number;
}

export interface Custodian {
    id: string;
    name: string;
    totalDocs: number;
    piiCount: number;
    privilegeCount: number;
    reviewed: number;
}

export interface AuditEntry {
    id: string;
    action: AuditAction;
    actorRole: string;
    docId: string;
    minutesAgo: number;
    sha256: string;
}

export interface Matter {
    id: string;
    name: string;
    legalHold: boolean;
    uploaded: number;
    reviewReady: number;
    coded: number;
    pending: number;
    privilegeFlags: number;
    piiFlags: number;
    humanReversed: number;
    vaultGb: number;
    aiTokens: number;
    perDocFee: number;
    fileTypes: readonly FileType[];
    pipeline: readonly PipelineStep[];
    custodians: readonly Custodian[];
}

// Matters
const FINCORP: Omit<Matter, 'id' | 'name'> = {
    legalHold: true,
    uploaded: 12480,
    reviewReady: 7610,
    coded: 4870,
    pending: 2740,
    privilegeFlags: 142,
    piiFlags: 318,
    humanReversed: 19,
    vaultGb: 42.6,
    aiTokens: 1_412_000,
    perDocFee: 0,
    fileTypes: [
        { label: 'Email', pct: 68 },
        { label: 'PDF', pct: 22 },
        { label: 'Chat', pct: 10 },
    ],
    pipeline: [
        { label: 'Container Extract', progress: 100, detail: '12,480 containers unpacked' },
        { label: 'SHA-256 Dedup', progress: 100, detail: '4,870 duplicates removed (39%)' },
        { label: 'OCR & Text', progress: 100, detail: '7,610 documents text-extracted' },
        { label: 'Email Threading', progress: 100, detail: '5,182 emails grouped into 1,204 threads' },
        { label: 'AI Pre-Scan', progress: 92, detail: '7,000 of 7,610 scanned' },
    ],
    custodians: [
        { id: 'c-1024', name: 'Sarah Chen', totalDocs: 1480, piiCount: 68, privilegeCount: 30, reviewed: 1240 },
        { id: 'c-1025', name: 'Marcus Webb', totalDocs: 1265, piiCount: 52, privilegeCount: 22, reviewed: 1010 },
        { id: 'c-1026', name: 'Priya Nair', totalDocs: 1120, piiCount: 47, privilegeCount: 24, reviewed: 903 },
        { id: 'c-1027', name: 'David Okafor', totalDocs: 985, piiCount: 43, privilegeCount: 18, reviewed: 745 },
        { id: 'c-1028', name: 'Lena Fischer', totalDocs: 870, piiCount: 34, privilegeCount: 15, reviewed: 512 },
        { id: 'c-1029', name: 'Omar Haddad', totalDocs: 720, piiCount: 29, privilegeCount: 13, reviewed: 288 },
        { id: 'c-1030', name: 'Grace Lim', totalDocs: 640, piiCount: 25, privilegeCount: 11, reviewed: 112 },
        { id: 'c-1031', name: 'Tomás Rivera', totalDocs: 530, piiCount: 20, privilegeCount: 9, reviewed: 60 },
    ],
};

const APEX: Omit<Matter, 'id' | 'name'> = {
    legalHold: true,
    uploaded: 3240,
    reviewReady: 2180,
    coded: 1320,
    pending: 860,
    privilegeFlags: 38,
    piiFlags: 74,
    humanReversed: 6,
    vaultGb: 11.2,
    aiTokens: 412_000,
    perDocFee: 0,
    fileTypes: [
        { label: 'Email', pct: 54 },
        { label: 'PDF', pct: 31 },
        { label: 'Chat', pct: 15 },
    ],
    pipeline: [
        { label: 'Container Extract', progress: 100, detail: '3,240 containers unpacked' },
        { label: 'SHA-256 Dedup', progress: 100, detail: '1,060 duplicates removed (33%)' },
        { label: 'OCR & Text', progress: 100, detail: '2,180 documents text-extracted' },
        { label: 'Email Threading', progress: 100, detail: '1,450 emails grouped into 402 threads' },
        { label: 'AI Pre-Scan', progress: 64, detail: '1,395 of 2,180 scanned' },
    ],
    custodians: [
        { id: 'c-2011', name: 'Alan Reyes', totalDocs: 420, piiCount: 15, privilegeCount: 8, reviewed: 300 },
        { id: 'c-2012', name: 'Mona Sato', totalDocs: 360, piiCount: 12, privilegeCount: 7, reviewed: 245 },
        { id: 'c-2013', name: 'Tom Bauer', totalDocs: 310, piiCount: 11, privilegeCount: 6, reviewed: 200 },
        { id: 'c-2014', name: 'Ivy Nakamura', totalDocs: 275, piiCount: 9, privilegeCount: 5, reviewed: 165 },
        { id: 'c-2015', name: 'Rafael Costa', totalDocs: 240, piiCount: 8, privilegeCount: 4, reviewed: 130 },
        { id: 'c-2016', name: 'Hana Petrova', totalDocs: 220, piiCount: 7, privilegeCount: 3, reviewed: 105 },
        { id: 'c-2017', name: 'Samir Aziz', totalDocs: 195, piiCount: 7, privilegeCount: 3, reviewed: 95 },
        { id: 'c-2018', name: 'Elena Marsh', totalDocs: 160, piiCount: 5, privilegeCount: 2, reviewed: 80 },
    ],
};

// Matter Overview Metrics
const OVERVIEW_METRICS: Readonly<Record<string, Omit<Matter, 'id' | 'name'>>> = {
    'MTR-2026-01': FINCORP,
    'MTR-2026-02': APEX,
};

// Joined Matter Views
export const MATTERS: readonly Matter[] = Object.entries(OVERVIEW_METRICS).flatMap(
    ([id, metrics]) => {
        const matter = MOCK_MATTERS.find((record) => record.id === id);

        return matter ? [{ id, name: matter.name, ...metrics }] : [];
    },
);

/** Fallback matter so lookups are always defined. */
export const FALLBACK_MATTER: Matter = MATTERS[0];
