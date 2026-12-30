import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef , inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'; // ⭐ CHANGED
import { FormsModule } from '@angular/forms';
import { ManagementAccessService } from '../../services/management-access.service';
import { OrderResponse, OrdersService } from '../../services/orders-service';

type OrderFilter = 'All' | 'Pending' | 'Confirmed' | 'Cancelled';

@Component({
  selector: 'app-management-orders',
  imports: [CurrencyPipe, DatePipe, FormsModule],
  templateUrl: './management-orders.html',
  styleUrl: './management-orders.scss',
})
export class ManagementOrdersPage implements OnInit {
  private readonly ordersService = inject(OrdersService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly accessService = inject(ManagementAccessService);
  protected readonly orders = signal<OrderResponse[]>([]);
  protected readonly loading = signal(true);
  protected readonly canUpdate = signal(false);
  protected readonly filter = signal<OrderFilter>('All');
  protected readonly errorMessage = signal('');
  protected readonly successMessage = signal('');
  protected readonly draftStatuses: Record<number, string> = {};
  protected readonly draftNotes: Record<number, string> = {};
  protected readonly filters: OrderFilter[] = ['All', 'Pending', 'Confirmed', 'Cancelled'];

  ngOnInit(): void {
    this.accessService.getCurrentAccess().subscribe({
      next: (access) => this.canUpdate.set(access.permissions.includes('orders.update')),
      error: () => this.errorMessage.set('Could not verify order permissions.'),
    });
    this.load();
    this.ordersService.notificationOpened$
       .pipe(takeUntilDestroyed(this.destroyRef))
       .subscribe(() => this.load());
  }

  protected chooseFilter(filter: OrderFilter): void { this.filter.set(filter); this.load(); }

  protected save(order: OrderResponse): void {
    const status = this.draftStatuses[order.id];
    if (!status) return;
    this.errorMessage.set('');
    this.successMessage.set('');
    this.ordersService.updateOrder(order.id, { status, notes: this.draftNotes[order.id] ?? '' }).subscribe({
      next: (updated) => {
        this.orders.update((items) => items.map((item) => item.id === updated.id ? updated : item));
        this.successMessage.set(`Order ${updated.orderNumber} updated.`);
      },
      error: (error: unknown) => this.errorMessage.set(error instanceof HttpErrorResponse && error.status === 403
        ? 'Your account is not allowed to update orders.'
        : 'This order could not be updated.'),
    });
  }

  protected statusClass(status: string): string { return `status--${status.toLowerCase()}`; }

  private load(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    const selected = this.filter();
    this.ordersService.getOrders(selected === 'All' ? undefined : selected).subscribe({
      next: (items) => {
        for (const order of items) {
          this.draftStatuses[order.id] = order.status;
          this.draftNotes[order.id] = order.notes ?? '';
        }
        this.orders.set(items);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(error instanceof HttpErrorResponse && error.status === 403
          ? 'Your account cannot view orders.'
          : 'Orders could not be loaded.');
      },
    });
  }
}
