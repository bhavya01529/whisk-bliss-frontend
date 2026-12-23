import { CurrencyPipe, DatePipe, Location } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { OrderResponse } from '../../services/orders-service';

function isOrderResponse(value: unknown): value is OrderResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'number' &&
    'orderNumber' in value &&
    typeof value.orderNumber === 'string' &&
    'customerName' in value &&
    typeof value.customerName === 'string' &&
    'items' in value &&
    Array.isArray(value.items) &&
    'total' in value &&
    typeof value.total === 'number'
  );
}

function orderFromLocationState(state: unknown): OrderResponse | null {
  if (typeof state === 'object' && state !== null && 'order' in state) {
    return isOrderResponse(state.order) ? state.order : null;
  }

  return null;
}

@Component({
  selector: 'app-customer-order-confirmation',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './customer-order-confirmation.html',
  styleUrl: './customer-order-confirmation.scss',
})
export class CustomerOrderConfirmationPage {
  private readonly location = inject(Location);
  protected readonly order = signal(orderFromLocationState(this.location.getState()));
}
