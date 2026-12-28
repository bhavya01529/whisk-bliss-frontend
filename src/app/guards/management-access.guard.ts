import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { ManagementAccessService } from '../services/management-access.service';
import { StaffAuthService } from '../services/staff-auth.service';

export const managementGuard: CanActivateFn = () => {
  const auth = inject(StaffAuthService);
  const access = inject(ManagementAccessService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) return router.createUrlTree(['/management/login']);

  return access.getCurrentAccess().pipe(
    map(() => true),
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) auth.clearSession();
      return of(router.createUrlTree(['/management/login']));
    }),
  );
};

export const managementPermissionGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const auth = inject(StaffAuthService);
  const access = inject(ManagementAccessService);
  const router = inject(Router);
  const permission = route.data['permission'] as string | undefined;

  if (!permission) return true;

  return access.getCurrentAccess().pipe(
    map((identity) =>
      identity.permissions.includes(permission)
        ? true
        : router.createUrlTree(['/management/forbidden']),
    ),
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) auth.clearSession();
      return of(router.createUrlTree(['/management/login']));
    }),
  );
};

const sectionPermissions: Record<string, string> = {
  production: 'production.read',
  inventory: 'inventory.read',
  delivery: 'delivery.read',
  reports: 'reports.read',
};

const ceoOnlySections = new Set(['customers', 'notifications', 'settings', 'audit']);

// The management shell uses one dynamic section route. Resolve its permission here
// so manually entering a URL cannot bypass the same access rules as the sidebar.
export const managementFeatureGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const access = inject(ManagementAccessService);
  const router = inject(Router);
  const auth = inject(StaffAuthService);
  const section = route.paramMap.get('section') ?? '';

  return access.getCurrentAccess().pipe(
    map((identity) => {
      if (section === 'profile' || section === 'forbidden') return true;
      if (ceoOnlySections.has(section)) {
        return identity.roles.includes('CEO')
          ? true
          : router.createUrlTree(['/management/forbidden']);
      }
      const permission = sectionPermissions[section];
      return permission && identity.permissions.includes(permission)
        ? true
        : router.createUrlTree(['/management/forbidden']);
    }),
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) auth.clearSession();
      return of(router.createUrlTree(['/management/login']));
    }),
  );
};
