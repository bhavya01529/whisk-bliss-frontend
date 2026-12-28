import { Routes } from '@angular/router';
import {
  customerAuthGuard,
  customerLoginGuard,
} from './guards/customer-auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./pages/customer-home/customer-home').then(
        (module) => module.CustomerHomePage,
      ),
  },
  {
    path: 'customer/login',
    canActivate: [customerLoginGuard],
    loadComponent: () =>
      import('./pages/customer-login/customer-login').then(
        (module) => module.CustomerLoginPage,
      ),
  },
  {
    path: 'customer/register',
    canActivate: [customerLoginGuard],
    loadComponent: () =>
      import('./pages/customer-register/customer-register').then(
        (module) => module.CustomerRegisterPage,
      ),
  },
  {
    path: 'customer/menu',
    canActivate: [customerAuthGuard],
    loadComponent: () =>
      import('./pages/customer-menu/customer-menu').then(
        (module) => module.CustomerMenuPage,
      ),
  },
  {
    path: 'customer/cart',
    canActivate: [customerAuthGuard],
    loadComponent: () =>
      import('./pages/customer-cart/customer-cart').then(
        (module) => module.CustomerCartPage,
      ),
  },
  {
    path: 'customer/orders',
    canActivate: [customerAuthGuard],
    loadComponent: () =>
      import('./pages/customer-orders/customer-orders').then(
        (module) => module.CustomerOrdersPage,
      ),
  },
  {
    path: 'customer/order-confirmation',
    canActivate: [customerAuthGuard],
    loadComponent: () =>
      import('./pages/customer-order-confirmation/customer-order-confirmation'
      ).then((module) => module.CustomerOrderConfirmationPage),
  },
  { path: '**', redirectTo: '' },
];
