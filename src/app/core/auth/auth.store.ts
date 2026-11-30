/* 
   RBAC Role Store
*/

import { Injectable, computed, signal } from '@angular/core';
import { Permission, ROLE_PERMISSIONS, Role } from './rbac.config';

const STORAGE_KEY = 'lexio_role';

@Injectable({ providedIn: 'root' })
export class AuthStore {
    private readonly _role = signal<Role | null>(this.readStoredRole());

    readonly role = this._role.asReadonly();
    readonly isAuthenticated = computed(() => this._role() !== null);
    readonly permissions = computed<readonly Permission[]>(() => {
        const current = this._role();
        return current ? ROLE_PERMISSIONS[current] : [];
    });

    login(role: Role): void {
        this._role.set(role);
        sessionStorage.setItem(STORAGE_KEY, role);
    }

    switchRole(role: Role): void {
        this.login(role);
    }

    logout(): void {
        this._role.set(null);
        sessionStorage.removeItem(STORAGE_KEY);
    }

    can(permission: Permission): boolean {
        return this.permissions().includes(permission);
    }

    private readStoredRole(): Role | null {
        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (saved && saved in ROLE_PERMISSIONS) {
            return saved as Role;
        }
        return null;
    }
}