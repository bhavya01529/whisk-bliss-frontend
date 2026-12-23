import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CustomerAuthService } from './customer-auth.service';
import type { OrderResponse } from './orders-service';

export interface CreateCustomerOrderItem {
  menuItemId: number;
  itemName: string;
  unitPrice: number;
  quantity: number;
  specialInstructions: null;
  options: [];
}

export interface CreateCustomerOrderRequest {
  customerId: number;
  pickupTime: null;
  fulfillmentType: string;
  deliveryAddress: string;
  deliveryInstructions: string | null;
  notes: null;
  items: CreateCustomerOrderItem[];
}

@Injectable({ providedIn: 'root' })
export class CustomerOrdersService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(CustomerAuthService);
  private readonly apiUrl = 'https://localhost:7102/api/Orders';

  getCustomerOrders(customerId: number): Observable<OrderResponse[]> {
    return this.http.get<OrderResponse[]>(
      `${this.apiUrl}/customer/${customerId}`,
      {
        headers: this.auth.getAuthorizationHeaders(),
      },
    );
  }

  createOrder(request: CreateCustomerOrderRequest): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(this.apiUrl, request, {
      headers: this.auth.getAuthorizationHeaders(),
    });
  }
}
