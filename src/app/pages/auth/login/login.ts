/*
   Login

   Credentials sign-in form with reactive validation plus one-tap demo role
   buttons under the "OR TRY DEMO" divider.
*/

// Imports
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthStore } from '@app/core/auth/auth.store';
import { ROLE_LABELS, Role } from '@app/core/auth/rbac.config';
import { AuthPageHeader } from '@components/auth/auth-page-header';
import { Eye } from '@primeicons/angular/eye';
import { EyeSlash } from '@primeicons/angular/eye-slash';
import { MessageService } from 'primeng/api';
import { ButtonDirective } from 'primeng/button';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputPassword } from 'primeng/inputpassword';
import { InputText } from 'primeng/inputtext';
import { Message } from 'primeng/message';

// Types
export interface DemoRole {
  id: Role;
  label: string;
  description: string;
}

type LoginField = 'email' | 'password';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    InputText,
    InputPassword,
    IconField,
    InputIcon,
    Eye,
    EyeSlash,
    ButtonDirective,
    Message,
    AuthPageHeader,
  ],
  templateUrl: './login.html',
})
export class Login {
  // Vars
  readonly router = inject(Router);
  readonly auth = inject(AuthStore);
  readonly toast = inject(MessageService);

  readonly loginForm = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(5), Validators.maxLength(12)],
    }),
  });

  protected isPasswordMasked = true;
  protected readonly formSubmitted = signal(false);
  protected readonly isSubmitting = signal(false);

  readonly demoRoles: readonly DemoRole[] = [
    { id: 'MATTER_ADMIN', label: ROLE_LABELS.MATTER_ADMIN, description: 'Full workspace access' },
    { id: 'LEAD_REVIEWER', label: ROLE_LABELS.LEAD_REVIEWER, description: 'Document review and coding' },
    {
      id: 'COMPLIANCE_AUDITOR',
      label: ROLE_LABELS.COMPLIANCE_AUDITOR,
      description: 'Read-only access and audit verification',
    },
  ];

  // Helpers
  isInvalid(field: LoginField): boolean {
    const control = this.loginForm.controls[field];
    return control.invalid && (control.touched || this.formSubmitted());
  }

  fieldError(field: LoginField): string {
    const control = this.loginForm.controls[field];

    if (field === 'email') {
      if (control.hasError('required')) return 'Email is required.';
      if (control.hasError('email')) return 'Enter a valid email address.';
      return '';
    }

    if (control.hasError('required')) return 'Password is required.';
    if (control.hasError('minlength')) return 'Password must be at least 5 characters.';
    if (control.hasError('maxlength')) return 'Password cannot exceed 12 characters.';
    return '';
  }

  // Handlers
  async onSubmit(): Promise<void> {
    this.formSubmitted.set(true);

    if (!this.loginForm.valid || this.isSubmitting()) {
      return;
    }

    this.isSubmitting.set(true);
    this.loginForm.disable();
    const { email, password } = this.loginForm.getRawValue();

    try {
      await this.auth.login(email, password);
      this.toast.add({
        severity: 'success',
        summary: 'Login Success',
        detail: 'Signed in successfully.',
      });
      void this.router.navigate(['/overview']);
    } catch {
      this.toast.add({
        severity: 'error',
        summary: 'Login Failed',
        detail: 'Invalid email or password.',
      });
    } finally {
      this.loginForm.enable();
      this.isSubmitting.set(false);
    }
  }

  /** Signs in as the selected demo role, then enters the dashboard. */
  async onDemoLogin(role: Role): Promise<void> {
    if (this.isSubmitting()) {
      return;
    }

    this.isSubmitting.set(true);
    this.loginForm.disable();

    try {
      await this.auth.switchDemoRole(role);
      this.toast.add({
        severity: 'success',
        summary: 'Demo Login Success',
        detail: `Signed in as ${ROLE_LABELS[role]}.`,
      });
      void this.router.navigate(['/overview']);
    } catch {
      this.toast.add({
        severity: 'error',
        summary: 'Demo Login Failed',
        detail: `Unable to sign in as ${ROLE_LABELS[role]}.`,
      });
    } finally {
      this.loginForm.enable();
      this.isSubmitting.set(false);
    }
  }
}
