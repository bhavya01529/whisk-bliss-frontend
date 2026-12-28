import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { StaffAuthService } from '../../services/staff-auth.service';

interface StaffLink {
  label: string;
  href: string;
  permission?: string;
}

const staffNavigation: StaffLink[] = [
  { label: 'Dashboard', href: '/staff/dashboard' },
  { label: 'Menu / Products', href: '/staff/menu', permission: 'menu.read' },
  { label: 'Add Product', href: '/staff/products/new', permission: 'menu.manage' },
  { label: 'Categories', href: '/staff/categories', permission: 'categories.manage' },
  { label: 'Orders', href: '/staff/orders', permission: 'orders.read' },
  { label: 'Profile', href: '/staff/profile' },
];

@Component({
  selector: 'app-staff-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './staff-shell.html',
  styleUrl: './staff-shell.scss',
})
export class StaffShellPage {
  private readonly auth = inject(StaffAuthService);
  private readonly router = inject(Router);

  protected readonly staff = this.auth.getCurrentStaff();
  protected readonly navOpen = signal(false);
  protected readonly links = computed(() =>
    staffNavigation.filter((link) =>
      !link.permission || this.auth.hasPermission(link.permission),
    ),
  );

  protected closeNav(): void {
    this.navOpen.set(false);
  }

  protected toggleNav(): void {
    this.navOpen.update((open) => !open);
  }

  protected logout(): void {
    this.auth.logout().subscribe({
      next: () => void this.router.navigateByUrl('/staff/login'),
      error: () => void this.router.navigateByUrl('/staff/login'),
    });
  }
}
