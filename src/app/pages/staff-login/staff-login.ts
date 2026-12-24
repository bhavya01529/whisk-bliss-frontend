import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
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
  imports: [ReactiveFormsModule],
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
        void this.router.navigateByUrl('/staff/menu');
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