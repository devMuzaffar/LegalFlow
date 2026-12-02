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
    const auth = inject(AuthStore);
    const router = inject(Router);
    const toast = inject(MessageService);

    const required = route.data['permission'] as PermissionRequirement | undefined;
    if (!required || auth.can(required)) {
        return true;
    }

    const { feature, level } = parseRequirement(required);
    toast.add({
        severity: 'warn',
        summary: 'Access Restricted',
        detail: `Current role lacks ${level} access to "${feature}".`,
    });

    return router.createUrlTree(['/overview']);
};
