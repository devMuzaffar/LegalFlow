/*
   BYOK Telemetry

   Token spend, vault size and vendor surcharge for the active matter, with a
   budget cap bar so overrun is visible at a glance.
*/

import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ProgressBar } from 'primeng/progressbar';
import { AppCard } from '@app/pages/dashboard/components/app-card/app-card';

@Component({
    selector: 'app-byok-telemetry',
    imports: [AppCard, ProgressBar],
    templateUrl: './byok-telemetry.html',
    host: { class: 'block h-full' },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ByokTelemetry {
    // Vars
    readonly matterId = input.required<string>();
    readonly tokensM = input.required<string>();
    readonly vaultGb = input.required<number>();
    readonly tokenBudgetM = input<number>(2);

    // Derived
    readonly budgetPct = computed(() =>
        Math.min(100, Math.round((Number(this.tokensM()) / this.tokenBudgetM()) * 100)),
    );
}
