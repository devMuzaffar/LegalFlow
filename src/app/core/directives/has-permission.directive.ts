/* 
    RBAC Permission directive for components(buttons, table, etc)
*/


import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';
import { AuthStore } from '../auth/auth.store';
import { Permission } from '../auth/rbac.config';

@Directive({
    selector: '[hasPermission]',
})
export class HasPermissionDirective {
    private readonly auth = inject(AuthStore);
    private readonly tpl = inject(TemplateRef<unknown>);
    private readonly vcr = inject(ViewContainerRef);
    private hasView = false;

    readonly permission = input.required<Permission>({ alias: 'hasPermission' });

    constructor() {
        effect(() => {
            const allowed = this.auth.can(this.permission());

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