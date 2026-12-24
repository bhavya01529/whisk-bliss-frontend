import { Routes } from '@angular/router';
import {
  customerAuthGuard,
  customerLoginGuard,
} from './guards/customer-auth.guard';
import { staffAuthGuard } from './guards/staff-auth.guard';
import { StaffCategoriesPage } from './pages/staff-categories/staff-categories';

export const routes: Routes = [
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
      import(
        './pages/customer-order-confirmation/customer-order-confirmation'
      ).then((module) => module.CustomerOrderConfirmationPage),
  },
  {
    path: 'staff/login',
    loadComponent: () =>
      import('./pages/staff-login/staff-login').then(
        (module) => module.StaffLoginPage,
      ),
  },
  {
    path: 'staff/menu',
    canActivate: [staffAuthGuard],
    loadComponent: () =>
      import('./pages/staff-menu/staff-menu').then(
        (module) => module.StaffMenuPage,
      ),
  },
  {
    path: 'staff/categories',
    canActivate: [staffAuthGuard],
    component: StaffCategoriesPage,
  },
  {
    path: 'staff/orders',
    canActivate: [staffAuthGuard],
    loadComponent: () =>
      import('./pages/staff-orders/staff-orders').then(
        (module) => module.StaffOrdersPage,
      ),
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'customer/login',
  },
  {
    path: '**',
    redirectTo: 'customer/login',
  },
];
