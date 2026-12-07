/*
   Auth Store

   Root-level signal store for the active RBAC role and route-level access
   checks backed by sessionStorage.

*/

// Imports
import { Injectable, computed, signal } from '@angular/core';
import {
    Access,
    PermissionRequirement,
    ROLE_ACCESS,
    RequiredAccess,
    Role,
    Routes,
    parseRequirement,
} from './rbac.config';

// Constants
const STORAGE_KEY = 'legal_flow_role';

@Injectable({ providedIn: 'root' })

export class AuthStore {
    // Vars
    private readonly _role = signal<Role | null>(this.readStoredRole());

    // Read
    readonly currentRole = this._role.asReadonly();
    readonly isAuthenticated = computed(() => this._role() !== null);

    // Mutations
    private login(role: Role) {
        this._role.set(role);
        sessionStorage.setItem(STORAGE_KEY, role);
    }

    private switchRole(role: Role) {
        this.login(role);
    }

    private logout() {
        this._role.set(null);
        sessionStorage.removeItem(STORAGE_KEY);
    }

    // Checks

    // Read the current role from Storage if its does not exist
    private readStoredRole(): Role | null {
        const saved = sessionStorage.getItem(STORAGE_KEY);
        return saved && saved in ROLE_ACCESS ? (saved as Role) : null;
    }

    // Returns Access Type String based on Role Name and Page
    access(route: Routes): Access {
        const current = this._role();
        return current ? ROLE_ACCESS[current][route] : 'none';
    }

    can(requirement: PermissionRequirement, level?: RequiredAccess): boolean {
        const parsed = parseRequirement(requirement);
        const required = level ?? parsed.level;
        const current = this.access(parsed.route);

        return required === 'write' ? current === 'write' : current !== 'none';
    }

    canRead(route: Routes): boolean {
        return this.can(route, 'read');
    }

    canWrite(route: Routes): boolean {
        return this.can(route, 'write');
    }

}
