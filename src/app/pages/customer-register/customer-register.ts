import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  CustomerAuthService,
  CustomerRegistrationRequest,
} from '../../services/customer-auth.service';

function getRegistrationErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const body: unknown = error.error;
    if (typeof body === 'object' && body !== null && 'message' in body) {
      const message = (body as { message?: unknown }).message;
      if (typeof message === 'string') {
        return message;
      }
    }
  }

  return 'We could not complete registration. Please try again.';
}

@Component({
  selector: 'app-customer-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './customer-register.html',
  styleUrl: '../customer-login/customer-login.scss',
})
export class CustomerRegisterPage {
  private readonly auth = inject(CustomerAuthService);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly codeRequested = signal(false);
  protected readonly message = signal('');
  protected readonly errorMessage = signal('');

  protected readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(254)],
    }),
    phoneNo: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6), Validators.maxLength(30)],
    }),
    code: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(6),
        Validators.maxLength(6),
        Validators.pattern(/^\d{6}$/),
      ],
    }),
  });

  protected register(): void {
    this.errorMessage.set('');
    this.message.set('');
    this.form.markAllAsTouched();

    if (this.form.controls.name.invalid ||
        this.form.controls.email.invalid ||
        this.form.controls.phoneNo.invalid) {
      return;
    }

    this.loading.set(true);
    const request: CustomerRegistrationRequest = {
      name: this.form.controls.name.value.trim(),
      email: this.form.controls.email.value.trim(),
      phoneNo: this.form.controls.phoneNo.value.trim(),
    };

    this.auth.register(request).subscribe({
      next: (response) => {
        this.codeRequested.set(true);
        this.message.set(response.message);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.errorMessage.set(getRegistrationErrorMessage(error));
        this.loading.set(false);
      },
    });
  }

  protected resendCode(): void {
    this.errorMessage.set('');
    this.message.set('');
    this.loading.set(true);

    this.auth.resendRegistrationOtp(this.form.controls.phoneNo.value.trim()).subscribe({
      next: (response) => {
        this.message.set(response.message);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.errorMessage.set(getRegistrationErrorMessage(error));
        this.loading.set(false);
      },
    });
  }

  protected verifyCode(): void {
    this.errorMessage.set('');
    this.message.set('');
    const code = this.form.controls.code;
    code.markAsTouched();
    if (code.invalid) {
      return;
    }

    this.loading.set(true);
    this.auth
      .verifyRegistrationOtp(
        this.form.controls.phoneNo.value.trim(),
        code.value.trim(),
      )
      .subscribe({
        next: () => {
          this.loading.set(false);
          void this.router.navigateByUrl('/customer/menu');
        },
        error: (error: unknown) => {
          this.errorMessage.set(getRegistrationErrorMessage(error));
          this.loading.set(false);
        },
      });
  }
}
