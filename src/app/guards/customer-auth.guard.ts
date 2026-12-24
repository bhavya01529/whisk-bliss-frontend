import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CustomerAuthService } from '../services/customer-auth.service';

// export const customerAuthGuard: CanActivateFn = () => {
//   const auth = inject(CustomerAuthService);
//   const router = inject(Router);

//   return auth.isLoggedIn() ? true : router.createUrlTree(['/customer/login']);
// };

// export const customerLoginGuard: CanActivateFn = () => {
//   const auth = inject(CustomerAuthService);
//   const router = inject(Router);

//   return auth.isLoggedIn() ? router.createUrlTree(['/customer/menu']) : true;
// };
export const customerAuthGuard: CanActivateFn = () => {
  const auth = inject(CustomerAuthService);
  const router = inject(Router);

  return auth.isLoggedIn() ? true: router.createUrlTree(['/customer/login']);
};

export const customerLoginGuard: CanActivateFn = () => {
  const auth = inject(CustomerAuthService);
  const router = inject(Router);

  return auth.isLoggedIn() ? router.createUrlTree(['/customer/menu']) : true;
}