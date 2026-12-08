/*
   Auth Guard

   Route guards enforcing authenticated sessions for dashboard routes and
   redirecting signed-in users away from auth pages.
*/

// Imports
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from '../auth/auth.store';

// For Dashboard Pages
export const authGuard: CanActivateFn = () => {
    const auth = inject(AuthStore);
    const router = inject(Router);
    return auth.isAuthenticated() ? true : router.createUrlTree(['/auth/login']);
};

// For Auth Pages if User is already Logged in
export const guestGuard: CanActivateFn = () => {
    const auth = inject(AuthStore);
    const router = inject(Router);

    return auth.isAuthenticated() ? router.createUrlTree(['/overview']) : true;
};
