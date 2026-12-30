import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ManagementAccess, ManagementAccessService } from '../../services/management-access.service';
import { StaffAuthService } from '../../services/staff-auth.service';
import { OrderNotifications } from '../Order-notifications/order-notifications';

interface NavigationItem {
  label: string;
  href: string;
  permission?: string;
  ceoOnly?: boolean;
}

const navigation: NavigationItem[] = [
  { label: 'Dashboard', href: '/management/dashboard' },
  { label: 'Employee management', href: '/management/employees', permission: 'staff.read' },
  { label: 'Roles & permissions', href: '/management/roles', permission: 'roles.read' },
  { label: 'Order management', href: '/management/orders', permission: 'orders.read' },
  { label: 'Product management', href: '/management/products', permission: 'menu.read' },
  { label: 'Add product', href: '/management/products/new', permission: 'menu.manage' },
  { label: 'Category management', href: '/management/categories', permission: 'categories.manage' },
  { label: 'Add Production', href: '/management/production', permission: 'production.read' },
  { label: 'Inventory management', href: '/management/inventory', permission: 'inventory.read' },
  { label: 'Delivery management', href: '/management/delivery', permission: 'delivery.read' },
  { label: 'Profile', href: '/management/profile' },
];

@Component({
  selector: 'app-management-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, OrderNotifications],
  templateUrl: './management-shell.html',
  styleUrl: './management-shell.scss',
})
export class ManagementShellPage implements OnInit {
  private readonly accessService = inject(ManagementAccessService);
  private readonly auth = inject(StaffAuthService);
  private readonly router = inject(Router);

  protected readonly access = signal<ManagementAccess | null>(null);
  protected readonly navOpen = signal(false);
  protected readonly links = computed(() => {
    const identity = this.access();
    if (!identity) return [];
    return navigation.filter((item) =>
      item.ceoOnly
        ? identity.roles.includes('CEO')
        : !item.permission || identity.permissions.includes(item.permission),
    );
  });

  ngOnInit(): void {
    this.accessService.getCurrentAccess().subscribe({
      next: (identity) => this.access.set(identity),
      error: () => {
        this.auth.clearSession();
        void this.router.navigateByUrl('/management/login');
      },
    });
  }

  protected closeNav(): void { this.navOpen.set(false); }
  protected toggleNav(): void { this.navOpen.update((value) => !value); }

  protected logout(): void {
    this.auth.logout().subscribe({
      next: () => void this.router.navigateByUrl('/management/login'),
      error: () => void this.router.navigateByUrl('/management/login'),
    });
  }
}
