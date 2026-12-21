import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { StaffAuthService } from '../../services/staff-auth.service';

const defaultLoginError =
  'Login failed. Check your email and password.';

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
}