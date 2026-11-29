/*
   Audit Filters

   Search plus action and actor-role selects for the write-once event log. All
   filter state lives in the page, so this component only reports changes.
*/

import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonDirective } from 'primeng/button';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Tooltip } from 'primeng/tooltip';
import { AppCard } from '@app/pages/dashboard/components/app-card/app-card';
import { AuditAction, AuditActorRole } from '../../models/audit.models';
import { ACTION_OPTIONS, ROLE_OPTIONS } from '../../utils/audit-label.util';

@Component({
    selector: 'app-audit-filters',
    imports: [FormsModule, ButtonDirective, AppCard, IconField, InputIcon, InputText, Select, Tooltip],
    templateUrl: './audit-filters.html',
    host: { class: 'block' },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuditFilters {
    // Vars
    readonly query = input<string>('');
    readonly action = input<'ALL' | AuditAction>('ALL');
    readonly role = input<'ALL' | AuditActorRole>('ALL');

    readonly queryChange = output<string>();
    readonly actionChange = output<'ALL' | AuditAction>();
    readonly roleChange = output<'ALL' | AuditActorRole>();
    readonly clear = output<void>();

    readonly actionOptions: { label: string; value: 'ALL' | AuditAction }[] = [
        { label: 'All actions', value: 'ALL' },
        ...ACTION_OPTIONS,
    ];

    readonly roleOptions: { label: string; value: 'ALL' | AuditActorRole }[] = [
        { label: 'All roles', value: 'ALL' },
        ...ROLE_OPTIONS,
    ];

    // Handlers
    onInput(event: Event): void {
        this.queryChange.emit((event.target as HTMLInputElement).value);
    }
}
