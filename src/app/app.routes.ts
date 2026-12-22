import { Routes } from '@angular/router';
import { staffAuthGuard } from './guards/staff-auth.guard';
import { StaffCategoriesPage } from './pages/staff-categories/staff-categories';

export const routes: Routes = [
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
    redirectTo: 'staff/login',
  },
  {
    path: '**',
    redirectTo: 'staff/login',
  },
];
