/*
   Matters Repository

   Read contract for matter and legal-hold data supplied to MattersStore.
*/

// Imports
import { InjectionToken } from '@angular/core';
import { LegalHoldCustodian, MatterRecord } from '@pages/dashboard/workspace/matters/models/matters.models';

// Types
export interface MattersRepository {
    getMatters(): readonly MatterRecord[];
    getCustodians(): readonly LegalHoldCustodian[];
}

// Tokens
export const MATTERS_REPOSITORY = new InjectionToken<MattersRepository>('MATTERS_REPOSITORY');
