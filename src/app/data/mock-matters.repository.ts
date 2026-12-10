/*
   Mock Matters Repository

   In-memory repository for matter records and legal-hold custodians.
*/

// Imports
import { Injectable } from '@angular/core';
import { MOCK_CUSTODIANS, MOCK_MATTERS } from '@data/mock-matters.data';
import { MattersRepository } from '@core/repositories/matters.repository';

@Injectable()
export class MockMattersRepository implements MattersRepository {
    // Reads
    getMatters() {
        return MOCK_MATTERS.map((matter) => ({ ...matter }));
    }

    getCustodians() {
        return MOCK_CUSTODIANS.map((custodian) => ({ ...custodian, sources: [...custodian.sources] }));
    }
}
