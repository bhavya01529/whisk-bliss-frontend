// // import { Injectable, inject } from '@angular/core';
// // import { HttpClient, HttpParams } from '@angular/common/http';
// // import { Observable } from 'rxjs';
// // import { StaffAuthService } from './staff-auth.service';

// // export interface OrderItemOptionResponse {
// //   id: number;
// //   optionName: string;
// //   choiceName: string;
// //   additionalPrice: number;
// // }

// // export interface OrderItemResponse {
// //   id: number;
// //   menuItemId: number;
// //   itemName: string | null;
// //   unitPrice: number;
// //   quantity: number;
// //   lineTotal: number;
// //   specialInstructions: string | null;
// //   options: OrderItemOptionResponse[];
// // }

// // export interface OrderResponse {
// //   id: number;
// //   orderNumber: string;
// //   customerId: number;
// //   customerName: string;
// //   address: string;
// //   createdAt: string;
// //   pickupTime: string | null;
// //   fulfillmentType: string;
// //   deliveryInstructions: string | null;
// //   status: 'Pending' | 'Confirmed' | 'Cancelled' | string;
// //   subtotal: number;
// //   tax: number;
// //   total: number;
// //   notes: string | null;
// //   items: OrderItemResponse[];
// // }

// // export interface UpdateOrderStatusPayload {
// //   status: 'Pending' | 'Confirmed' | 'Cancelled';
// //   notes?: string | null;
// // }

// // @Injectable({
// //   providedIn: 'root'
// // })
// // export class OrdersService {
// //   private readonly http = inject(HttpClient);
// //   private readonly auth = inject(StaffAuthService);
// //   private readonly apiUrl = 'https://localhost:7001/api/orders';

// //   getAllOrders(status?: string): Observable<OrderResponse[]> {
// //     let params = new HttpParams();
// //     if (status && status !== 'All') {
// //       params = params.set('status', status);
// //     }

// //     return this.http.get<OrderResponse[]>(this.apiUrl, {
// //       params,
// //       headers: this.auth.getAuthorizationHeaders()
// //     });
// //   }

// //   updateOrderStatus(
// //     id: number,
// //     payload: UpdateOrderStatusPayload
// //   ): Observable<OrderResponse> {
// //     return this.http.put<OrderResponse>(
// //       `${this.apiUrl}/${id}/status`,
// //       payload,
// //       {
// //         headers: this.auth.getAuthorizationHeaders()
// //       }
// //     );
// //   }

// //   deleteOrder(id: number): Observable<void> {
// //     return this.http.delete<void>(
// //       `${this.apiUrl}/${id}`,
// //       {
// //         headers: this.auth.getAuthorizationHeaders()
// //       }
// //     );
// //   }
// // }

// import { Injectable, inject } from "@angular/core";
// import { HttpClient } from "@angular/common/http";
// import { Observable } from "rxjs";
// import { StaffAuthService } from "./staff-auth.service";

// export interface OrderOption {
//   id: number;
//   optionName: string;
//   choiceName: string;
//   additionalPrice: number;
// }

// export interface OrderItem {
//   id: number;
//   menuItemId: number;
//   itemName: string | null;
//   unitPrice: number;
//   quantity: number;
//   lineTotal: number;
//   specialInstructions: string | null;
//   options: OrderOption[];
// }

// export interface OrderResponse {
//   id: number;
//   orderNumber: string;
//   customerId: number;
//   customerName: string;
//   address: string;
//   createdAt: string;
//   pickupTime: string | null;
//   fulfillmentType: string;
//   deliveryInstructions: string | null;
//   status: string;
//   subtotal: number;
//   tax: number;
//   total: number;
//   notes: string | null;
//   items: OrderItem[];
// }

// export interface updateOrderRequest {
//   status: string;
//   notes: string;
// }

// @Injectable({
//   providedIn: 'root'
// })
// export class OrdersService{

//   private http = inject(HttpClient);
//   private auth = inject(StaffAuthService);

//   private apiUrl = 'https://localhost:7001/api/orders';

//   // Get: All orders
//   getOrders(): Observable<OrderResponse[]>{
//     return this.http.get<OrderResponse[]>(
//       this.apiUrl,{
//         headers: this.auth.getAuthorizationHeaders()
//       }
//     );
//   }

//   // Put: update Order
//   updateOrder(
//     id: number,
//     data: updateOrderRequest
//   ): Observable<OrderResponse> {

//     return this.http.put<OrderResponse>(
//       `${this.apiUrl}/${id}/status`,
//       data,
//       {
//         headers: this.auth.getAuthorizationHeaders()
//       }
//     );
//   }

//   //Delete: Delete order
//   deleteOrder(id: number): Observable<void> {

//     return this.http.delete<void>(
//       `${this.apiUrl}/${id}`,
//       {
//         headers: this.auth.getAuthorizationHeaders()
//       }
//     );
//   }
// }

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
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

@Injectable({
  providedIn: 'root'
})
export class OrdersService {

  private http = inject(HttpClient);
  private auth = inject(StaffAuthService);

  private apiUrl = 'https://localhost:7001/api/orders';

  getOrders(): Observable<OrderResponse[]> {
    return this.http.get<OrderResponse[]>(this.apiUrl, {
      headers: this.auth.getAuthorizationHeaders()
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