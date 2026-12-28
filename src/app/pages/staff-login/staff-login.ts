import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
// import {
//   StaffAuthService,
//   type StaffRegistrationResponse,
// } from '../../services/staff-auth.service';

import { StaffAuthService } from '../../services/staff-auth.service';

interface StaffRegistrationResponse {
  staffId: string;
}


const defaultLoginError =
  'Login failed. Check your email and password.';
const defaultRegistrationError =
  'Could not create the staff account. Please try again.';

function getLoginErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const body: unknown = error.error;

    if (typeof body === 'object' && body !== null && 'message' in body) {
      const message = (body as { message?: unknown }).message;

      if (typeof message === 'string') {
        return message;
      }
    }
  }

  return defaultLoginError;
}

function getRegistrationErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const body: unknown = error.error;

    if (typeof body === 'object' && body !== null) {
      if ('message' in body && typeof body.message === 'string') {
        return body.message;
      }

      if ('title' in body && typeof body.title === 'string') {
        return body.title;
      }
    }
  }

  return defaultRegistrationError;
}

@Component({
  selector: 'app-staff-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './staff-login.html',
  styleUrl: './staff-login.scss',
})
export class StaffLoginPage {
  private readonly auth = inject(StaffAuthService);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly registering = signal(false);
  protected readonly registrationLoading = signal(false);
  protected readonly registrationError = signal('');
  protected readonly registrationMessage = signal('');
  protected readonly resetMode = signal(false);
  protected readonly resetRequested = signal(false);
  protected readonly resetComplete = signal(false);
  protected readonly resetLoading = signal(false);
  protected readonly resetMessage = signal('');
  protected readonly resetError = signal('');

  protected readonly resetRequestForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
  });

  protected readonly resetConfirmForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    token: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(40), Validators.maxLength(64)],
    }),
    newPassword: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(10), Validators.maxLength(128)],
    }),
    confirmPassword: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected readonly registrationForm = new FormGroup({
    displayName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    phoneNumber: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  // Legacy registration state is retained, but the public registration link is intentionally
  // not rendered: employee accounts are created from the authorized management panel.
  protected showRegistration(event: Event): void {
    event.preventDefault();
    this.registrationError.set('');
    this.registrationMessage.set('');
    this.registering.set(true);
  }

  protected showLogin(event: Event): void {
    event.preventDefault();
    this.registrationError.set('');
    this.registrationMessage.set('');
    this.registering.set(false);
  }

  protected openPasswordReset(): void {
    this.resetMode.set(true);
    this.resetRequested.set(false);
    this.resetComplete.set(false);
    this.resetMessage.set('');
    this.resetError.set('');
    this.resetRequestForm.patchValue({ email: this.form.controls.email.value.trim() });
  }

  protected closePasswordReset(): void {
    this.resetMode.set(false);
    this.resetRequested.set(false);
    this.resetComplete.set(false);
    this.resetMessage.set('');
    this.resetError.set('');
  }

  protected requestPasswordReset(): void {
    this.resetError.set('');
    this.resetMessage.set('');
    if (this.resetRequestForm.invalid) {
      this.resetRequestForm.markAllAsTouched();
      return;
    }

    const email = this.resetRequestForm.controls.email.value.trim();
    this.resetLoading.set(true);
    this.auth.requestPasswordReset(email).subscribe({
      next: (response) => {
        this.resetConfirmForm.patchValue({ email });
        this.resetRequested.set(true);
        this.resetMessage.set(response.message);
        this.resetLoading.set(false);
      },
      error: (error: unknown) => {
        this.resetError.set(getLoginErrorMessage(error));
        this.resetLoading.set(false);
      },
    });
  }

  protected confirmPasswordReset(): void {
    this.resetError.set('');
    this.resetMessage.set('');
    this.resetConfirmForm.markAllAsTouched();
    if (this.resetConfirmForm.invalid) return;

    const { email, token, newPassword, confirmPassword } =
      this.resetConfirmForm.getRawValue();
    if (newPassword !== confirmPassword) {
      this.resetError.set('The passwords do not match.');
      return;
    }

    this.resetLoading.set(true);
    this.auth.confirmPasswordReset(email.trim(), token.trim(), newPassword).subscribe({
      next: (response) => {
        this.resetComplete.set(true);
        this.resetMessage.set(response.message);
        this.resetLoading.set(false);
      },
      error: (error: unknown) => {
        this.resetError.set(getLoginErrorMessage(error));
        this.resetLoading.set(false);
      },
    });
  }

  protected submit(): void {
    this.errorMessage.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const { email, password } = this.form.getRawValue();

    this.auth.login(email, password).subscribe({
      next: () => {
        this.loading.set(false);
        void this.router.navigateByUrl('/staff/dashboard');
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(getLoginErrorMessage(error));
      },
    });
  }

  protected createStaffAccount(): void {
    this.registrationError.set('');
    this.registrationMessage.set('');

    if (this.registrationForm.invalid) {
      this.registrationForm.markAllAsTouched();
      return;
    }

    this.registrationLoading.set(true);
    this.auth.register(this.registrationForm.getRawValue()).subscribe({
      next: (response: StaffRegistrationResponse) => {
        this.registrationForm.reset();
        this.registrationMessage.set(
          `Staff account created successfully. Your Staff ID is ${response.staffId}. You can now sign in.`,
        );
        this.registrationLoading.set(false);
      },
      error: (error: unknown) => {
        this.registrationError.set(getRegistrationErrorMessage(error));
        this.registrationLoading.set(false);
      },
    });
  }
}
