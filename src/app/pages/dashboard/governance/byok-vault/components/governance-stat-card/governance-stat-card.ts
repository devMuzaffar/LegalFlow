/*
   Governance Stat Card

   Compact KPI panel shared by the governance routes. Displays a string figure
   so formatted values like `$0.00 / doc` fit without extra inputs.
*/

import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Tag } from 'primeng/tag';
import { AppCard } from '@app/pages/dashboard/components/app-card/app-card';

@Component({
    selector: 'app-governance-stat-card',
    imports: [AppCard, Tag],
    templateUrl: './governance-stat-card.html',
    host: { class: 'block h-full' },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GovernanceStatCard {
    // Vars
    readonly title = input.required<string>();
    readonly value = input.required<string>();
    readonly subtitle = input.required<string>();
    readonly icon = input.required<string>();
    readonly tone = input<'sky' | 'emerald' | 'amber' | 'rose'>('sky');
    readonly badge = input<string | null>(null);
    readonly badgeSeverity = input<'success' | 'info' | 'warn' | 'danger' | 'secondary'>('secondary');

    // Derived
    readonly iconWrapClass = computed(() => {
        switch (this.tone()) {
            case 'sky':
                return 'bg-sky-50 text-sky-700';
            case 'emerald':
                return 'bg-emerald-50 text-emerald-700';
            case 'amber':
                return 'bg-amber-50 text-amber-700';
            case 'rose':
                return 'bg-rose-50 text-rose-700';
        }
    });

    readonly valueClass = computed(() => {
        switch (this.tone()) {
            case 'rose':
                return 'text-rose-700';
            case 'emerald':
                return 'text-emerald-700';
            case 'amber':
                return 'text-amber-700';
            case 'sky':
                return 'text-surface-900';
        }
    });
}
