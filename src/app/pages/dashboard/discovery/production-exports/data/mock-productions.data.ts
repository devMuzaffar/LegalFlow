/*
   Mock Productions Data

   Deterministic seed dataset for MTR-2026-01: three Bates-numbered export
   batches (2,500 produced, 144 redacted, 74 withheld). Privilege log rows are
   derived live from Supabase documents.
*/

import { ProductionBatch } from '../models/productions.models';

// Production Batches
export const MOCK_PRODUCTION_BATCHES: readonly ProductionBatch[] = [
    {
        id: 'PROD-001',
        matterId: 'MTR-2026-01',
        name: 'Initial Regulator Rolling Set',
        batesStart: 'FIN-000001',
        batesEnd: 'FIN-001420',
        format: 'PDF + Loadfile (DAT/OPT)',
        docCount: 1420,
        redactedCount: 84,
        withheldPrivileged: 38,
        status: 'DELIVERED',
        createdAt: '2026-01-28',
    },
    {
        id: 'PROD-002',
        matterId: 'MTR-2026-01',
        name: 'Supplemental Wire & Compliance Set',
        batesStart: 'FIN-001421',
        batesEnd: 'FIN-002190',
        format: 'Native + Metadata',
        docCount: 770,
        redactedCount: 41,
        withheldPrivileged: 22,
        status: 'READY',
        createdAt: '2026-02-09',
    },
    {
        id: 'PROD-003',
        matterId: 'MTR-2026-01',
        name: 'Executive Custodians — Pending QC',
        batesStart: 'FIN-002191',
        batesEnd: 'Pending',
        format: 'TIFF + Text',
        docCount: 310,
        redactedCount: 19,
        withheldPrivileged: 14,
        status: 'DRAFT',
        createdAt: '2026-02-18',
    },
];
