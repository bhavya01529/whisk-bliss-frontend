import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CustomerAuthService } from '../../services/customer-auth.service';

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

  return 'We could not complete sign in. Please try again.';
}

@Component({
  selector: 'app-customer-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './customer-login.html',
  styleUrl: './customer-login.scss',
})
export class CustomerLoginPage {
  private readonly auth = inject(CustomerAuthService);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly codeRequested = signal(false);
  protected readonly message = signal('');
  protected readonly errorMessage = signal('');

  protected readonly form = new FormGroup({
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

  protected requestCode(): void {
    this.errorMessage.set('');
    this.message.set('');
    const phone = this.form.controls.phoneNo;
    phone.markAsTouched();
    if (phone.invalid) {
      return;
    }

    this.loading.set(true);
    this.auth.requestLoginOtp(phone.value.trim()).subscribe({
      next: (response) => {
        this.codeRequested.set(true);
        this.message.set(response.message);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.errorMessage.set(getLoginErrorMessage(error));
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
    const phoneNo = this.form.controls.phoneNo.value.trim();
    this.auth.verifyLoginOtp(phoneNo, code.value.trim()).subscribe({
      next: () => {
        this.loading.set(false);
        void this.router.navigateByUrl('/customer/menu');
      },
      error: (error: unknown) => {
        this.errorMessage.set(getLoginErrorMessage(error));
        this.loading.set(false);
      },
    });
  }

  protected editPhoneNumber(): void {
    this.codeRequested.set(false);
    this.message.set('');
    this.errorMessage.set('');
    this.form.controls.code.reset('');
  }
}
