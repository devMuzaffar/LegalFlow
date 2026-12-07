/*
   Permission Guard

   Route guard that checks `route.data['permission']` (e.g. `'vault'` or
   `'matters:write'`) against AuthStore and warns before redirecting.
*/

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AuthStore } from '../auth/auth.store';
import { PermissionRequirement, parseRequirement } from '../auth/rbac.config';

export const permissionGuard: CanActivateFn = (route) => {
    // Vars
    const auth = inject(AuthStore);
    const router = inject(Router);
    const toast = inject(MessageService);

    const required = route.data['permission'] as PermissionRequirement | undefined;

    // Route is not public OR User is authenticated -> Let user In
    if (!required || auth.can(required)) {
        return true;
    }

    const { route: routeKey, level } = parseRequirement(required);

    toast.add({
        severity: 'warn',
        summary: 'Access Restricted',
        detail: `Current role lacks ${level} access to "${routeKey}".`,
    });

    return router.createUrlTree(['/overview']);
};
