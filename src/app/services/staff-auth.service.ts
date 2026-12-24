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
  private readonly expiryKey = 'staffAccessTokenExpiresAtUtc';

  login(email: string, password: string): Observable<StaffLoginResponse> {
    return this.http
      .post<StaffLoginResponse>(`${this.apiUrl}/staff/login`, { email, password })
      .pipe(
        tap((response) => this.storeSession(response)),
      );
  }

  isLoggedIn(): boolean {
    const token = sessionStorage.getItem(this.tokenKey);
    const expiresAtUtc = sessionStorage.getItem(this.expiryKey);
    const expiry = expiresAtUtc ? Date.parse(expiresAtUtc) : Number.NaN;

    if (!token || !Number.isFinite(expiry) || expiry <= Date.now()) {
      this.clearSession();
      return false;
    }

    return true;
  }

  public getAuthorizationHeaders(): HttpHeaders {
    if (!this.isLoggedIn()) {
      return new HttpHeaders();
    }

    const token = sessionStorage.getItem(this.tokenKey);
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  clearSession(): void {
    sessionStorage.removeItem(this.tokenKey);
    sessionStorage.removeItem(this.expiryKey);
  }

  logout(): Observable<void> {
    const token = sessionStorage.getItem(this.tokenKey);
    const headers = token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : undefined;

    return this.http
      .post<void>(`${this.apiUrl}/staff/logout`, {}, { headers })
      .pipe(finalize(() => this.clearSession()));
  }

  private storeSession(response: StaffLoginResponse): void {
    sessionStorage.setItem(this.tokenKey, response.accessToken);
    sessionStorage.setItem(this.expiryKey, response.expiresAtUtc);
  }
}
