import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CustomerAuthService } from './customer-auth.service';

export interface CustomerMenuItem {
  id: number;
  categoryId: number;
  categoryName: string | null;
  name: string;
  description: string | null;
  basePrice: number;
  imageUrl: string | null;
  isAvailable: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

@Injectable({ providedIn: 'root' })
export class CustomerMenuService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(CustomerAuthService);
  private readonly apiUrl = 'https://localhost:7102/api/menu-items';

  getMenuItems(categoryId: number | null = null): Observable<CustomerMenuItem[]> {
    let params = new HttpParams();
    if (categoryId !== null) {
      params = params.set('categoryId', categoryId);
    }

    return this.http.get<CustomerMenuItem[]>(this.apiUrl, {
      headers: this.auth.getAuthorizationHeaders(),
      params,
    });
  }
}
