/* 
    Main Permission Guard for Pages / Modules
*/

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AuthStore } from '../auth/auth.store';
import { Permission } from '../auth/rbac.config';

export const permissionGuard: CanActivateFn = (route) => {
    const auth = inject(AuthStore);
    const router = inject(Router);
    const toast = inject(MessageService);

    const required = route.data['permission'] as Permission | undefined;
    if (!required || auth.can(required)) {
        return true;
    }

    toast.add({
        severity: 'warn',
        summary: 'Access Restricted',
        detail: `Current role lacks "${required}" permission.`,
    });

    return router.createUrlTree(['/overview']);
};