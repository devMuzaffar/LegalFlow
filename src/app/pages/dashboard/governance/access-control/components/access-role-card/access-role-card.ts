/*
   Access Role Card

   Single role summary panel. The active session role gets an accent ring and a
   badge so separation of duties is obvious at a glance.
*/

import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Tag } from 'primeng/tag';

@Component({
    selector: 'app-access-role-card',
    imports: [Tag],
    templateUrl: './access-role-card.html',
    host: { class: 'block h-full' },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccessRoleCard {
    // Vars
    readonly role = input.required<string>();
    readonly description = input.required<string>();
    readonly icon = input.required<string>();
    readonly active = input<boolean>(false);

    // Derived
    readonly panelClass = computed(() =>
        this.active()
            ? 'border-primary-300 bg-primary-50/40'
            : 'border-surface bg-surface-0',
    );

    readonly iconClass = computed(() =>
        this.active() ? 'bg-primary-100 text-primary' : 'bg-surface-100 text-muted-color',
    );
}
