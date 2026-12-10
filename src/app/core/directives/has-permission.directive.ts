/*
   Has Permission Directive

   Structural directive that shows or hides host templates based on the active
   role's read or write access for a route (e.g. `*hasPermission="'vault'"`
   or `*hasPermission="'review:write'"`).

   Use this on Feature Buttons of Pages
*/

import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';
import { AuthStore } from '../auth/auth.store';
import { PermissionRequirement } from '../auth/rbac.config';

@Directive({
    selector: '[hasPermission]',
})
export class HasPermissionDirective {
    // Vars
    private readonly auth = inject(AuthStore);

    // Blueprint of current Element
    private readonly tpl = inject(TemplateRef<unknown>);

    // Reference to insertion location to render element dynamically
    private readonly vcr = inject(ViewContainerRef);

    private hasView = false;

    // Input
    readonly requirement = input.required<PermissionRequirement>({ alias: 'hasPermission' });

    constructor() {
        effect(() => {
            const allowed = this.auth.can(this.requirement());

            if (allowed && !this.hasView) {
                this.vcr.createEmbeddedView(this.tpl);
                this.hasView = true;
            } else if (!allowed && this.hasView) {
                this.vcr.clear();
                this.hasView = false;
            }
        });
    }
}
