/*
   KPI Byok

   Bring-your-own-key vault size, token usage and the per-document AI fee.
*/

import { Component, input } from '@angular/core';
import { AppCard } from '@components/dashboard/app-card/app-card';
import { Tag } from 'primeng/tag';

@Component({
    selector: 'app-kpi-byok',
    imports: [AppCard, Tag],
    templateUrl: './kpi-byok.html',
    host: { class: 'block h-full' },
})
export class KpiByok {
    // Vars
    readonly vaultGb = input.required<number>();
    readonly tokensM = input.required<string>();
    readonly perDocFee = input.required<number>();
}