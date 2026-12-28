import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { StaffAuthService } from '../../services/staff-auth.service';
import { ManagementAccessService } from '../../services/management-access.service';

@Component({
  selector: 'app-management-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './management-login.html',
  styleUrl: './management-login.scss',
})
export class ManagementLoginPage {
  private readonly auth = inject(StaffAuthService);
  private readonly access = inject(ManagementAccessService);
  private readonly router = inject(Router);

  protected readonly busy = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  protected submit(): void {
    this.errorMessage.set('');
    this.form.markAllAsTouched();
    if (this.form.invalid || this.busy()) return;

    this.busy.set(true);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email.trim(), password).subscribe({
      next: () => {
        this.access.getCurrentAccess().subscribe({
          next: () => {
            this.busy.set(false);
            void this.router.navigateByUrl('/management/dashboard');
          },
          error: (error: unknown) => {
            this.auth.clearSession();
            this.busy.set(false);
            this.errorMessage.set(
              error instanceof HttpErrorResponse && error.status === 403
                ? 'This account does not have management panel access.'
                : 'We could not verify management access. Please try again.',
            );
          },
        });
      },
      error: (error: unknown) => {
        this.busy.set(false);
        this.errorMessage.set(
          error instanceof HttpErrorResponse && error.status === 401
            ? 'Email or password was not accepted.'
            : 'The sign-in service is unavailable. Please try again.',
        );
      },
    });
  }
}
