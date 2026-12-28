import { Routes } from '@angular/router';
import { staffAuthGuard } from './guards/staff-auth.guard';
import { StaffCategoriesPage } from './pages/staff-categories/staff-categories';
import { managementFeatureGuard, managementGuard, managementPermissionGuard } from './guards/management-access.guard';
import { staffPermissionGuard } from './guards/staff-permission.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'staff/login',
  },
  {
    path: 'staff/login',
    loadComponent: () =>
      import('./pages/staff-login/staff-login').then(
        (module) => module.StaffLoginPage,
      ),
  },
  {
    path: 'staff',
    canActivate: [staffAuthGuard],
    loadComponent: () =>
      import('./pages/staff-shell/staff-shell').then(
        (module) => module.StaffShellPage,
      ),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/staff-dashboard/staff-dashboard').then(
            (module) => module.StaffDashboardPage,
          ),
      },
      {
        path: 'menu',
        canActivate: [staffPermissionGuard('menu.read')],
        loadComponent: () =>
          import('./pages/staff-menu/staff-menu').then(
            (module) => module.StaffMenuPage,
          ),
      },
      {
        path: 'products/new',
        canActivate: [staffPermissionGuard('menu.manage')],
        data: { openCreateForm: true },
        loadComponent: () =>
          import('./pages/staff-menu/staff-menu').then(
            (module) => module.StaffMenuPage,
          ),
      },
      {
        path: 'categories',
        canActivate: [staffPermissionGuard('categories.manage')],
        component: StaffCategoriesPage,
      },
      {
        path: 'orders',
        canActivate: [staffPermissionGuard('orders.read')],
        loadComponent: () =>
          import('./pages/staff-orders/staff-orders').then(
            (module) => module.StaffOrdersPage,
          ),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./pages/staff-profile/staff-profile').then(
            (module) => module.StaffProfilePage,
          ),
      },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  {
    path: 'management/login',
    loadComponent: () =>
      import('./pages/management-login/management-login').then(
        (module) => module.ManagementLoginPage,
      ),
  },
  {
    path: 'management',
    canActivate: [managementGuard],
    canActivateChild: [managementPermissionGuard],
    loadComponent: () =>
      import('./pages/management-shell/management-shell').then(
        (module) => module.ManagementShellPage,
      ),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/management-dashboard/management-dashboard').then(
            (module) => module.ManagementDashboardPage,
          ),
      },
      {
        path: 'employees',
        data: { permission: 'staff.read' },
        loadComponent: () =>
          import('./pages/management-employees/management-employees').then(
            (module) => module.ManagementEmployeesPage,
          ),
      },
      {
        path: 'roles',
        data: { permission: 'roles.read' },
        loadComponent: () =>
          import('./pages/management-roles/management-roles').then(
            (module) => module.ManagementRolesPage,
          ),
      },
      {
        path: 'orders',
        data: { permission: 'orders.read' },
        loadComponent: () =>
          import('./pages/management-orders/management-orders').then(
            (module) => module.ManagementOrdersPage,
          ),
      },
      {
        path: 'products',
        data: { permission: 'menu.read' },
        loadComponent: () =>
          import('./pages/staff-menu/staff-menu').then(
            (module) => module.StaffMenuPage,
          ),
      },
      {
        path: 'products/new',
        data: { permission: 'menu.manage', openCreateForm: true },
        loadComponent: () =>
          import('./pages/staff-menu/staff-menu').then(
            (module) => module.StaffMenuPage,
          ),
      },
      {
        path: 'categories',
        data: { permission: 'categories.manage' },
        component: StaffCategoriesPage,
      },
      {
        path: ':section',
        canActivate: [managementFeatureGuard],
        loadComponent: () =>
          import('./pages/management-feature/management-feature').then(
            (module) => module.ManagementFeaturePage,
          ),
      },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  {
    path: '**',
    redirectTo: 'staff/login',
  },
];
