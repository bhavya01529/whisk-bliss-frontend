import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';
import { CustomerAuthService } from '../../services/customer-auth.service';
import { CustomerOrdersService } from '../../services/customer-orders.service';
import type { OrderResponse } from '../../services/orders-service';

@Component({
  selector: 'app-customer-orders',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './customer-orders.html',
  styleUrl: './customer-orders.scss',
})
export class CustomerOrdersPage implements OnInit {
  private readonly auth = inject(CustomerAuthService);
  private readonly customerOrders = inject(CustomerOrdersService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);

  protected readonly orders = signal<OrderResponse[]>([]);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal('');

  ngOnInit(): void {
    this.loadOrders();
  }

  protected retry(): void {
    this.loadOrders();
  }

  protected statusLabel(status: string): string {
    switch (status.trim().toLowerCase()) {
      case 'pending':
        return 'Pending';
      case 'confirmed':
        return 'Confirmed';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status.trim() || 'Status unavailable';
    }
  }

  protected statusClass(status: string): string {
    const normalizedStatus = status.trim().toLowerCase();
    return ['pending', 'confirmed', 'cancelled'].includes(normalizedStatus)
      ? `status-badge--${normalizedStatus}`
      : 'status-badge--unknown';
  }

  private loadOrders(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.auth
      .getCurrentCustomer()
      .pipe(
        switchMap((customer) =>
          this.customerOrders.getCustomerOrders(customer.id),
        ),
        catchError((error: unknown) => {
          if (error instanceof HttpErrorResponse && error.status === 401) {
            this.auth.clearSession();
            void this.router.navigateByUrl('/customer/login');
          } else {
            this.errorMessage.set(
              error instanceof HttpErrorResponse && error.status === 403
                ? 'We could not verify your account to load these orders.'
                : 'We could not load your orders. Please try again.',
            );
          }
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((orders) => {
        this.loading.set(false);
        if (orders !== null) {
          this.orders.set(orders);
        }
      });
  }
}
