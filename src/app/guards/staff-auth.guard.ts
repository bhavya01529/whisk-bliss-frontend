import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { StaffAuthService } from '../services/staff-auth.service';

export const staffAuthGuard: CanActivateFn = () => {
  const auth = inject(StaffAuthService);
  const router = inject(Router);

  return auth.isLoggedIn()
    ? true
    : router.createUrlTree(['/staff/login']);
};
