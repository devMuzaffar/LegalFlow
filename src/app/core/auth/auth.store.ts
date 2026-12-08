/*
   Auth Store

   Root-level signal store for the active RBAC role and route-level access
   checks backed by sessionStorage.

*/

// Imports
import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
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

interface LoginResponse {
    message: string;
    role: Role;
}

@Injectable({ providedIn: 'root' })

export class AuthStore {
    // Vars
    private readonly _role = signal<Role | null>(this.readStoredRole());
    private readonly router = inject(Router);
    private readonly http = inject(HttpClient);

    // Read
    currentRole = this._role.asReadonly();
    readonly isAuthenticated = computed(() => this._role() !== null);

    // Mutations
    login(email: string, password: string): Observable<LoginResponse> {
        return this.http.post<LoginResponse>('/api/auth/login', { email, password }).pipe(
            tap(({ role }) => {
                this._role.set(role);
                sessionStorage.setItem(STORAGE_KEY, role);
            }),
        );
    }

    switchRole(role: Role): void {
        this._role.set(role);
        sessionStorage.setItem(STORAGE_KEY, role);
    }

    logout(): void {
        this._role.set(null);
        sessionStorage.removeItem(STORAGE_KEY);
        this.router.navigate(['/auth/login']);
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
