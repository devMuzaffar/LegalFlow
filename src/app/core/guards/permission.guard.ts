/*
   Permission Guard

   For Dashboard Child pages that runs everytime

   Route guard that checks `route.data['permission']` (e.g. `'vault'` or
   `'matters:write'`) against AuthStore and warns before redirecting.
*/

import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AuthStore } from '../auth/auth.store';
import { PermissionRequirement, parseRequirement } from '../auth/rbac.config';

export const permissionGuard: CanActivateChildFn = (route) => {
    // Vars
    const auth = inject(AuthStore);
    const router = inject(Router);
    const toast = inject(MessageService);

    // Grabs data: { permission: '' } from Module-Route
    // Provide this on each Route module ts file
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

    return router.createUrlTree(['/forbidden']);
};
