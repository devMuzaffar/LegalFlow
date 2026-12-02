/*
   Auth Store

   Root-level signal store for the active RBAC role and feature-level access
   checks backed by sessionStorage.
*/

import { Injectable, computed, signal } from '@angular/core';
import {
    Access,
    Feature,
    PermissionRequirement,
    ROLE_ACCESS,
    RequiredAccess,
    Role,
    parseRequirement,
} from './rbac.config';

// Constants
const STORAGE_KEY = 'lexio_role';

@Injectable({ providedIn: 'root' })
export class AuthStore {
    // Vars
    private readonly _role = signal<Role | null>(this.readStoredRole());

    // Read
    readonly role = this._role.asReadonly();
    readonly isAuthenticated = computed(() => this._role() !== null);

    // Mutations
    login(role: Role): void {
        this._role.set(role);
        if (typeof sessionStorage !== 'undefined') {
            sessionStorage.setItem(STORAGE_KEY, role);
        }
    }

    switchRole(role: Role): void {
        this.login(role);
    }

    logout(): void {
        this._role.set(null);
        if (typeof sessionStorage !== 'undefined') {
            sessionStorage.removeItem(STORAGE_KEY);
        }
    }

    // Checks
    access(feature: Feature): Access {
        const current = this._role();
        return current ? ROLE_ACCESS[current][feature] : 'none';
    }

    can(requirement: PermissionRequirement, level?: RequiredAccess): boolean {
        const parsed = parseRequirement(requirement);
        const required = level ?? parsed.level;
        const current = this.access(parsed.feature);

        return required === 'write' ? current === 'write' : current !== 'none';
    }

    canRead(feature: Feature): boolean {
        return this.can(feature, 'read');
    }

    canWrite(feature: Feature): boolean {
        return this.can(feature, 'write');
    }

    // Helpers
    private readStoredRole(): Role | null {
        if (typeof sessionStorage === 'undefined') {
            return null;
        }

        const saved = sessionStorage.getItem(STORAGE_KEY);
        return saved && saved in ROLE_ACCESS ? (saved as Role) : null;
    }
}
