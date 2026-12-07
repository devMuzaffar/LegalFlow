/*
   Login

   Credentials sign-in form with reactive validation plus one-tap demo role
   buttons under the "OR TRY DEMO" divider.
*/

// Imports
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthPageHeader } from '@components/auth/auth-page-header';
import { Eye } from '@primeicons/angular/eye';
import { EyeSlash } from '@primeicons/angular/eye-slash';
import { ButtonDirective } from 'primeng/button';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputPassword } from 'primeng/inputpassword';
import { InputText } from 'primeng/inputtext';
import { Message } from 'primeng/message';

// Types
export interface DemoRole {
  id: string;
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

  readonly loginForm = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(5), Validators.maxLength(12)],
    }),
  });

  protected isPasswordMasked = true;
  protected readonly formSubmitted = signal(false);

  readonly demoRoles: readonly DemoRole[] = [
    { id: 'matter-admin', label: 'Matter Admin', description: 'Full workspace access' },
    { id: 'lead-reviewer', label: 'Lead Reviewer', description: 'Document review and coding' },
    {
      id: 'compliance-auditor',
      label: 'Compliance Auditor',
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
  onSubmit() {
    this.formSubmitted.set(true);

    if (this.loginForm.valid) {
      alert('Your Successful form');
      void this.router.navigate(['/overview']);
    }
  }

  /** Signs in as the selected demo role, then enters the dashboard. */
  onDemoLogin(_roleId: string) {
    this.router.navigate(['/overview']);
  }
}