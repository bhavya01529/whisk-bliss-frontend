import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { StaffAuthService } from '../services/staff-auth.service';

export function staffPermissionGuard(permission: string): CanActivateFn {
  return () => {
    const auth = inject(StaffAuthService);
    const router = inject(Router);
    if (!auth.isStaffLoggedIn()) return router.createUrlTree(['/staff/login']);
    if (auth.isManagementUser()) return router.createUrlTree(['/management/dashboard']);
    return auth.hasPermission(permission)
      ? true
      : router.createUrlTree(['/staff/dashboard']);
  };
}
