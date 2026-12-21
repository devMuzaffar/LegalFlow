/*
   Auth Store

   Root-level signal store for Supabase authentication, user profile state,
   and RBAC route-level access checks.
*/

// Imports
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MOCK_ACCOUNTS } from '@app/data/mock-accounts';
import { SupabaseService } from '../services/supabase.service';
import {
    Access,
    PermissionRequirement,
    ROLE_ACCESS,
    RequiredAccess,
    Role,
    Routes,
    parseRequirement,
} from './rbac.config';

// Types
export interface UserProfile {
    id: string;
    email: string;
    full_name: string | null;
    role: Role;
}

@Injectable({ providedIn: 'root' })
export class AuthStore {
    // Vars
    private readonly supabase = inject(SupabaseService).client;
    private readonly router = inject(Router);
    private readonly _user = signal<UserProfile | null>(null);
    private initialized = false;

    // Read
    readonly user = this._user.asReadonly();
    readonly role = computed<Role | null>(() => this._user()?.role ?? null);
    readonly isAuthenticated = computed(() => this._user() !== null);

    // Init
    // Re-fetch User's session on Browser Refresh or first time opening Angular app once User is logged in
    async init(): Promise<void> {
        if (this.initialized) {
            return;
        }
        this.initialized = true;

        try {
            const { data } = await this.supabase.auth.getSession();
            if (data.session?.user) {
                await this.loadProfile(data.session.user.id);
            }
        } catch {
            this._user.set(null);
        }

        this.supabase.auth.onAuthStateChange((event) => {
            if (event === 'SIGNED_OUT') {
                this._user.set(null);
            }
        });
    }

    // Mutations
    async login(email: string, password: string): Promise<void> {
        const { data, error } = await this.supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            throw error;
        }

        if (data.user) {
            await this.loadProfile(data.user.id);
        }
    }

    async switchDemoRole(role: Role): Promise<void> {
        const account = MOCK_ACCOUNTS.find((a) => a.role === role);
        if (!account) {
            throw new Error(`Demo account not configured for role "${role}".`);
        }

        await this.login(account.email, account.password);
    }

    async logout(): Promise<void> {
        await this.supabase.auth.signOut();
        this._user.set(null);
        void this.router.navigate(['/auth/login']);
    }

    // Checks
    access(route: Routes): Access {
        const current = this.role();
        return current ? ROLE_ACCESS[current][route] : 'none';
    }

    can(requirement: PermissionRequirement, level?: RequiredAccess): boolean {
        const parsed = parseRequirement(requirement);
        const required = level ?? parsed.level;
        const current = this.access(parsed.route);

        return required === 'write' ? current === 'write' : current !== 'none';
    }

    canRead(route: Routes): boolean {
        const current = this.role();
        return current ? ROLE_ACCESS[current][route] !== 'none' : false;
    }

    canWrite(route: Routes): boolean {
        const current = this.role();
        return current ? ROLE_ACCESS[current][route] === 'write' : false;
    }

    // Helpers
    private async loadProfile(userId: string): Promise<void> {
        const { data, error } = await this.supabase
            .from('profiles')
            .select('id, email, full_name, role')
            .eq('id', userId)
            .single();

        if (error || !data) {
            this._user.set(null);
            throw error ?? new Error('Profile not found');
        }

        this._user.set(data as UserProfile);
    }
}
