import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, finalize, tap } from 'rxjs';

export interface StaffLoginResponse {
  accessToken: string;
  tokenType: string;
  expiresAtUtc: string;
  staff: {
    id: number;
    staffId: string;
    displayName: string;
    email: string;
    phoneNumber: string;
    isActive: boolean;
  };
}

@Injectable({ providedIn: 'root' })
export class StaffAuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://localhost:7102/api';
  private readonly tokenKey = 'staffAccessToken';

  login(email: string, password: string): Observable<StaffLoginResponse> {
    return this.http
      .post<StaffLoginResponse>(`${this.apiUrl}/staff/login`, { email, password })
      .pipe(
        tap((response) => {
          sessionStorage.setItem(this.tokenKey, response.accessToken);
        }),
      );
  }

  isLoggedIn(): boolean {
    return sessionStorage.getItem(this.tokenKey) !== null;
  }

  public getAuthorizationHeaders(): HttpHeaders {
    const token = sessionStorage.getItem(this.tokenKey);
    return token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : new HttpHeaders();
  }

  logout(): Observable<void> {
    const token = sessionStorage.getItem(this.tokenKey);
    const headers = token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : undefined;

    return this.http
      .post<void>(`${this.apiUrl}/staff/logout`, {}, { headers })
      .pipe(finalize(() => sessionStorage.removeItem(this.tokenKey)));
  }
}
