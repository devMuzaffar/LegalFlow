/*
   Auth Guard

   Route guards enforcing authenticated sessions for dashboard routes and
   redirecting signed-in users away from auth pages.
*/

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from '../auth/auth.store';

export const authGuard: CanActivateFn = () => {
    const auth = inject(AuthStore);
    const router = inject(Router);

    return auth.isAuthenticated() ? true : router.createUrlTree(['/auth/login']);
};

export const guestGuard: CanActivateFn = () => {
    const auth = inject(AuthStore);
    const router = inject(Router);

    return auth.isAuthenticated() ? router.createUrlTree(['/overview']) : true;
};
