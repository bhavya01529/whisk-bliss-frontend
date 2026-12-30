import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { StaffAuthService } from './staff-auth.service';

export interface OrderOption {
  id: number;
  optionName: string;
  choiceName: string;
  additionalPrice: number;
}

export interface OrderItem {
  id: number;
  menuItemId: number;
  itemName: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  specialInstructions: string | null;
  options: OrderOption[];
}

export interface OrderResponse {
  id: number;
  orderNumber: string;
  customerId: number;
  customerName: string;
  address: string;
  createdAt: string;
  pickupTime: string | null;
  fulfillmentType: string;
  deliveryInstructions: string | null;
  status: string;
  subtotal: number;
  tax: number;
  total: number;
  notes: string | null;
  items: OrderItem[];
}

export interface UpdateOrderRequest {
  status: string;
  notes: string;
}

export interface OrderNotification {
  orderId: number;
  orderNumber: string;
  customerName: string;
  total: number;
  createdAt: string;
}



@Injectable({
  providedIn: 'root'
})
export class OrdersService {

  private http = inject(HttpClient);
  private auth = inject(StaffAuthService);

  private apiUrl = 'https://localhost:7102/api/orders';

  //Lets an already open orders page reload when a notification is clicked.
  readonly notificationOpened$ = new Subject<void>();

  getOrderNotifications(): Observable<OrderNotification[]> {
    return this.http.get<OrderNotification[]>(`${this.apiUrl}/notifications`, {
      headers: this.auth.getAuthorizationHeaders()
    });
  }

  getOrders(status?: string): Observable<OrderResponse[]> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }

    return this.http.get<OrderResponse[]>(this.apiUrl, {
      headers: this.auth.getAuthorizationHeaders(),
      params
    });
  }

  updateOrder(
    id: number,
    data: UpdateOrderRequest
  ): Observable<OrderResponse> {
    return this.http.put<OrderResponse>(
      `${this.apiUrl}/${id}/status`,
      data,
      {
        headers: this.auth.getAuthorizationHeaders()
      }
    );
  }

  deleteOrder(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`,
      {
        headers: this.auth.getAuthorizationHeaders()
      }
    );
  }
}