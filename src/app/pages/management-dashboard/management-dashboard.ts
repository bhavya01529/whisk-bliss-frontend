import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ManagedEmployee, ManagementAccess, ManagementAccessService } from '../../services/management-access.service';
import { OrderResponse, OrdersService } from '../../services/orders-service';
import { StaffAuthService } from '../../services/staff-auth.service';

interface MenuSummaryItem { id: number; isAvailable: boolean; isActive: boolean; }
interface DayCount { label: string; count: number; height: number; }
interface MetricCard { label: string; value: string; detail: string; tone: string; }

function messageFor(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const body: unknown = error.error;
    if (typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string') return body.message;
  }
  return 'This information could not be loaded right now.';
}

function statusIs(order: OrderResponse, ...values: string[]): boolean {
  return values.includes(order.status.trim().toLowerCase());
}

@Component({
  selector: 'app-management-dashboard',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './management-dashboard.html',
  styleUrl: './management-dashboard.scss',
})
export class ManagementDashboardPage implements OnInit {
  private readonly accessService = inject(ManagementAccessService);
  private readonly ordersService = inject(OrdersService);
  private readonly http = inject(HttpClient);
  private readonly staffAuth = inject(StaffAuthService);

  protected readonly access = signal<ManagementAccess | null>(null);
  protected readonly orders = signal<OrderResponse[]>([]);
  protected readonly employees = signal<ManagedEmployee[]>([]);
  protected readonly menuItems = signal<MenuSummaryItem[]>([]);
  protected readonly orderLoading = signal(false);
  protected readonly employeeLoading = signal(false);
  protected readonly menuLoading = signal(false);
  protected readonly orderError = signal('');
  protected readonly employeeError = signal('');
  protected readonly menuError = signal('');
  protected readonly role = computed(() => {
    const roles = this.access()?.roles ?? [];
    if (!this.access()) return '';
    return roles.includes('CEO') ? 'CEO' : roles.includes('HR') ? 'HR' : 'Admin';
  });
  protected readonly pendingCount = computed(() => this.orders().filter((item) => statusIs(item, 'pending')).length);
  protected readonly confirmedCount = computed(() => this.orders().filter((item) => statusIs(item, 'confirmed')).length);
  protected readonly completedCount = computed(() => this.orders().filter((item) => statusIs(item, 'completed', 'delivered')).length);
  protected readonly cancelledCount = computed(() => this.orders().filter((item) => statusIs(item, 'cancelled', 'canceled')).length);
  protected readonly activeEmployees = computed(() => this.employees().filter((item) => item.isActive).length);
  protected readonly customerCount = computed(() => new Set(this.orders().map((item) => item.customerId)).size);
  protected readonly availableMenuItems = computed(() => this.menuItems().filter((item) => item.isAvailable && item.isActive).length);
  protected readonly recentOrders = computed(() => this.orders().slice(0, 6));
  protected readonly weeklyOrderBars = computed<DayCount[]>(() => {
    const today = new Date();
    const dayRecords: { date: Date; count: number }[] = [];
    for (let offset = 6; offset >= 0; offset--) {
      const date = new Date(today);
      date.setDate(today.getDate() - offset);
      dateRecordsPush(dayRecords, date, 0);
    }
    for (const order of this.orders()) {
      const created = new Date(order.createdAt);
      const found = dayRecords.find((entry) => entry.date.toDateString() === created.toDateString());
      if (found) found.count++;
    }
    const maximum = Math.max(1, ...dayRecords.map((entry) => entry.count));
    return dayRecords.map((entry) => ({
      label: entry.date.toLocaleDateString('en-IN', { weekday: 'short' }),
      count: entry.count,
      height: entry.count === 0 ? 4 : Math.max(12, Math.round(entry.count / maximum * 100)),
    }));
  });
  protected readonly metrics = computed<MetricCard[]>(() => {
    if (!this.access()) return [];
    if (this.role() === 'HR') {
      const total = this.employees().length;
      return [
        { label: 'Total employees', value: this.employeeLoading() ? '…' : String(total), detail: this.employeeError() || 'Staff accounts in the directory', tone: 'sand' },
        { label: 'Active employees', value: this.employeeLoading() ? '…' : String(this.activeEmployees()), detail: 'Accounts currently active', tone: 'green' },
        { label: 'Inactive employees', value: this.employeeLoading() ? '…' : String(total - this.activeEmployees()), detail: 'Accounts currently deactivated', tone: 'rose' },
      ];
    }
    if (this.role() === 'Admin') {
      return [
        { label: 'Incoming orders', value: this.orderLoading() ? '…' : String(this.orders().length), detail: this.orderError() || 'Current orders returned by the API', tone: 'sand' },
        { label: 'Pending', value: this.orderLoading() ? '…' : String(this.pendingCount()), detail: 'Awaiting confirmation', tone: 'gold' },
        { label: 'Confirmed', value: this.orderLoading() ? '…' : String(this.confirmedCount()), detail: 'Accepted by the café', tone: 'green' },
        { label: 'Available products', value: this.menuLoading() ? '…' : String(this.availableMenuItems()), detail: this.menuError() || 'Active and orderable menu items', tone: 'rose' },
      ];
    }
    return [
      { label: 'Revenue', value: '—', detail: 'Payment and settlement API is not available', tone: 'sand' },
      { label: 'Total orders', value: this.orderLoading() ? '…' : String(this.orders().length), detail: this.orderError() || 'All orders returned by the API', tone: 'gold' },
      { label: 'Pending orders', value: this.orderLoading() ? '…' : String(this.pendingCount()), detail: 'Awaiting confirmation', tone: 'rose' },
      { label: 'Completed orders', value: this.orderLoading() ? '…' : String(this.completedCount()), detail: 'Completed or delivered status', tone: 'green' },
      { label: 'Cancelled orders', value: this.orderLoading() ? '…' : String(this.cancelledCount()), detail: 'Cancelled status', tone: 'rose' },
      { label: 'Customers with orders', value: this.orderLoading() ? '…' : String(this.customerCount()), detail: 'Unique customers in returned order history', tone: 'sand' },
      { label: 'Active employees', value: this.employeeLoading() ? '…' : String(this.activeEmployees()), detail: this.employeeError() || 'Active staff accounts', tone: 'green' },
    ];
  });

  ngOnInit(): void {
    this.accessService.getCurrentAccess().subscribe({
      next: (identity) => {
        this.access.set(identity);
        if (identity.permissions.includes('orders.read')) this.loadOrders();
        if (identity.permissions.includes('staff.read')) this.loadEmployees();
        if (identity.permissions.includes('menu.read')) this.loadMenu();
      },
      error: () => this.orderError.set('Could not read the current management permissions.'),
    });
  }

  protected statusClass(status: string): string {
    return `status--${status.trim().toLowerCase().replaceAll(' ', '-')}`;
  }

  private loadOrders(): void {
    this.orderLoading.set(true);
    this.ordersService.getOrders().subscribe({
      next: (items) => { this.orders.set(items); this.orderLoading.set(false); },
      error: (error: unknown) => { this.orderError.set(messageFor(error)); this.orderLoading.set(false); },
    });
  }

  private loadEmployees(): void {
    this.employeeLoading.set(true);
    this.accessService.getEmployees().subscribe({
      next: (items) => { this.employees.set(items); this.employeeLoading.set(false); },
      error: (error: unknown) => { this.employeeError.set(messageFor(error)); this.employeeLoading.set(false); },
    });
  }

  private loadMenu(): void {
    this.menuLoading.set(true);
    this.http.get<MenuSummaryItem[]>('https://localhost:7102/api/menu-items/all', {
      headers: this.staffAuth.getAuthorizationHeaders(),
    }).subscribe({
      next: (items) => { this.menuItems.set(items); this.menuLoading.set(false); },
      error: (error: unknown) => { this.menuError.set(messageFor(error)); this.menuLoading.set(false); },
    });
  }
}

function dateRecordsPush(records: { date: Date; count: number }[], date: Date, count: number): void {
  records.push({ date, count });
}
