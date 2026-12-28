import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { StaffAuthService } from '../../services/staff-auth.service';

@Component({
  selector: 'app-staff-dashboard',
  imports: [RouterLink],
  templateUrl: './staff-dashboard.html',
  styleUrl: './staff-dashboard.scss',
})
export class StaffDashboardPage implements OnInit {
  private readonly auth = inject(StaffAuthService);
  private readonly router = inject(Router);
  protected readonly staff = signal(this.auth.getCurrentStaff());
  protected readonly roles = computed(() => this.staff()?.roleNames ?? []);
  protected readonly primaryRole = computed(() => {
    const roles = this.roles();
    return roles.find((role) => ['CEO', 'HR', 'Admin'].includes(role))
      ?? roles[0]
      ?? 'Role not assigned';
  });
  protected readonly workTitle = computed(() => {
    const role = this.primaryRole();
    if (role === 'Order Staff' || role === 'Production Manager') return 'Order desk';
    if (role === 'Store Manager') return 'Store operations';
    if (role === 'Production Staff') return 'Production tasks';
    if (role === 'Packaging Staff') return 'Packaging queue';
    if (role === 'Delivery Staff') return 'Assigned deliveries';
    return 'Your work area';
  });
  protected readonly workDescription = computed(() => {
    switch (this.primaryRole()) {
      case 'Order Staff': return 'Open the existing order queue to review customer orders and permitted status updates.';
      case 'Store Manager': return 'Manage products, categories, and customer orders using the existing café APIs.';
      case 'Production Manager': return 'The production task API is not available yet. Order information is available in the order desk.';
      case 'Production Staff': return 'Production task assignments and progress are not available because the backend has no production task API yet.';
      case 'Packaging Staff': return 'Packaging queue and quality-check endpoints are not available yet.';
      case 'Delivery Staff': return 'Delivery assignments and delivery status APIs are not available yet.';
      default: return 'Your account does not have an operational role in this staff panel.';
    }
  });
  protected readonly canOpenOrders = computed(() => this.auth.hasPermission('orders.read'));
  protected readonly isManagement = computed(() => this.roles().some((role) => ['CEO', 'HR', 'Admin'].includes(role)));
  protected readonly hasUnavailableRole = computed(() => this.roles().some((role) => ['Production Staff', 'Packaging Staff', 'Delivery Staff'].includes(role)));

  ngOnInit(): void {
    if (!this.staff()) {
      void this.router.navigateByUrl('/staff/login');
      return;
    }
    if (this.isManagement()) void this.router.navigateByUrl('/management/dashboard');
  }

  protected logout(): void {
    this.auth.logout().subscribe({
      next: () => void this.router.navigateByUrl('/staff/login'),
      error: () => void this.router.navigateByUrl('/staff/login'),
    });
  }
}
