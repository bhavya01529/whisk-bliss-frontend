import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OrderResponse, OrdersService } from '../../services/orders-service';

@Component({
  selector: 'app-staff-orders',
  imports: [DatePipe, DecimalPipe, FormsModule],
  templateUrl: './staff-orders.html',
  styleUrl: './staff-orders.scss',
})
export class StaffOrdersPage implements OnInit {
  private readonly ordersService = inject(OrdersService);

  protected readonly orders = signal<OrderResponse[]>([]);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal('');
  protected readonly successMessage = signal('');

  protected draftStatuses: Record<number, string> = {};
  protected draftNotes: Record<number, string> = {};

  ngOnInit(): void {
    this.loadOrders();
  }

  protected loadOrders(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.ordersService.getOrders().subscribe({
      next: (response) => {
        const list = Array.isArray(response) ? response : [];
        const statuses: Record<number, string> = {};
        const notes: Record<number, string> = {};

        for (const order of list) {
          statuses[order.id] = order.status;
          notes[order.id] = order.notes ?? '';
        }

        this.draftStatuses = statuses;
        this.draftNotes = notes;
        this.orders.set(list);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        const status = error instanceof HttpErrorResponse ? error.status : 0;

        if (status === 401) {
          this.errorMessage.set(
            'Orders API rejected your staff token. Please check the API authentication configuration.',
          );
        } else if (status === 403) {
          this.errorMessage.set('You do not have permission to access orders.');
        } else {
          this.errorMessage.set('Unable to load orders. Please try again.');
        }

        this.orders.set([]);
        this.loading.set(false);
      },
    });
  }

  protected updateOrder(order: OrderResponse): void {
    const status = this.draftStatuses[order.id];
    const notes = this.draftNotes[order.id] ?? '';

    if (!status) {
      this.errorMessage.set('Please select an order status.');
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');

    this.ordersService.updateOrder(order.id, { status, notes }).subscribe({
      next: (response) => {
        this.orders.update((current) =>
          current.map((item) => (item.id === response.id ? response : item)),
        );
        this.draftStatuses[response.id] = response.status;
        this.draftNotes[response.id] = response.notes ?? '';
        this.successMessage.set(`Order ${response.orderNumber} updated successfully.`);
      },
      error: () => {
        this.errorMessage.set('Unable to update this order.');
      },
    });
  }

  protected deleteOrder(order: OrderResponse): void {
    const confirmDelete = window.confirm(
      `Do you really want to delete ${order.orderNumber}?`,
    );
    if (!confirmDelete) return;

    this.errorMessage.set('');
    this.successMessage.set('');

    this.ordersService.deleteOrder(order.id).subscribe({
      next: () => {
        this.orders.update((current) => current.filter((item) => item.id !== order.id));
        delete this.draftStatuses[order.id];
        delete this.draftNotes[order.id];
        this.successMessage.set(`Order ${order.orderNumber} deleted successfully.`);
      },
      error: () => {
        this.errorMessage.set('Unable to delete this order.');
      },
    });
  }
}
