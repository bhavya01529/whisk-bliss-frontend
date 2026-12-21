
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  OrdersService,
  OrderResponse
} from '../../services/orders-service';

@Component({
  selector: 'app-staff-orders',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './staff-orders.html',
  styleUrl: './staff-orders.scss'
})
export class StaffOrdersPage implements OnInit {

  private ordersService = inject(OrdersService);

  orders: OrderResponse[] = [];

  loading = false;
  updating = false;

  errorMessage = '';
  successMessage = '';

  draftStatuses: Record<number, string> = {};
  draftNotes: Record<number, string> = {};

  ngOnInit(): void {
    this.loadOrders();
  }

  // GET ALL ORDERS
loadOrders(): void {

  this.loading = true;
  this.errorMessage = '';
  this.successMessage = '';

  this.ordersService.getOrders().subscribe({

    next: (response: OrderResponse[]) => {

      this.orders = response;

      response.forEach(order => {
        this.draftStatuses[order.id] = order.status;
        this.draftNotes[order.id] = order.notes ?? '';
      });

      this.loading = false;
    },

    error: (error: any) => {

      console.error('GET Orders Error:', error);

      if (error.status === 401) {
        this.errorMessage =
          'Orders API rejected your staff token. Please check the API authentication configuration.';

      } else if (error.status === 403) {
        this.errorMessage =
          'You do not have permission to access orders.';

      } else {
        this.errorMessage =
          'Unable to load orders. Please try again.';
      }

      this.loading = false;
    }

  });
}

  // PUT UPDATE ORDER
  updateOrder(order: OrderResponse): void {

    const status = this.draftStatuses[order.id];
    const notes = this.draftNotes[order.id] ?? '';

    if (!status) {
      this.errorMessage = 'Please select an order status.';
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.ordersService.updateOrder(order.id, {
      status: status,
      notes: notes
    }).subscribe({

      next: (response: OrderResponse) => {

        this.orders = this.orders.map(item =>
          item.id === response.id ? response : item
        );

        this.draftStatuses[response.id] = response.status;
        this.draftNotes[response.id] = response.notes ?? '';

        this.successMessage =
          `Order ${response.orderNumber} updated successfully.`;
      },

      error: (error: unknown) => {

        console.error('PUT Order Error:', error);

        this.errorMessage = 'Unable to update this order.';
      }

    });
  }

  // DELETE ORDER
  deleteOrder(order: OrderResponse): void {

    const confirmDelete = window.confirm(
      `Do you really want to delete ${order.orderNumber}?`
    );

    if (!confirmDelete) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.ordersService.deleteOrder(order.id).subscribe({

      next: () => {

        this.orders = this.orders.filter(
          item => item.id !== order.id
        );

        delete this.draftStatuses[order.id];
        delete this.draftNotes[order.id];

        this.successMessage =
          `Order ${order.orderNumber} deleted successfully.`;
      },

      error: (error: unknown) => {

        console.error('DELETE Order Error:', error);

        this.errorMessage = 'Unable to delete this order.';
      }

    });
  }

}
