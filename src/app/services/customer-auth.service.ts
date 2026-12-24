import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, finalize, of, tap } from 'rxjs';

export interface CustomerOtpMessage {
  message: string;
}

export interface CustomerProfile {
  id: number;
  name: string;
  email: string | null;
  phoneNo: string | null;
  createdAt: string;
}

export interface CustomerLoginResponse {
  message: string;
  accessToken: string;
  tokenType: string;
  expiresAtUtc: string;
  customer: CustomerProfile;
}

export interface CustomerRegistrationRequest {
  name: string;
  email: string;
  phoneNo: string;
}

@Injectable({ providedIn: 'root' })
export class CustomerAuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://localhost:7102/api/customer-auth';
  private readonly tokenKey = 'customerAccessToken';
  private readonly expiryKey = 'customerAccessTokenExpiresAtUtc';

  requestLoginOtp(phoneNo: string): Observable<CustomerOtpMessage> {
    return this.http.post<CustomerOtpMessage>(`${this.apiUrl}/login`, {
      phoneNo,
    });
  }

  register(request: CustomerRegistrationRequest): Observable<CustomerOtpMessage> {
    return this.http.post<CustomerOtpMessage>(`${this.apiUrl}/register`, request);
  }

  resendRegistrationOtp(phoneNo: string): Observable<CustomerOtpMessage> {
    return this.http.post<CustomerOtpMessage>(
      `${this.apiUrl}/register/resend-otp`,
      { phoneNo },
    );
  }

  verifyRegistrationOtp(
    phoneNo: string,
    code: string,
  ): Observable<CustomerLoginResponse> {
    return this.http
      .post<CustomerLoginResponse>(`${this.apiUrl}/register/verify-otp`, {
        phoneNo,
        code,
      })
      .pipe(tap((response) => this.storeCustomerSession(response)));
  }

  verifyLoginOtp(
    phoneNo: string,
    code: string,
  ): Observable<CustomerLoginResponse> {
    return this.http
      .post<CustomerLoginResponse>(`${this.apiUrl}/login/verify-otp`, {
        phoneNo,
        code,
      })
      .pipe(tap((response) => this.storeCustomerSession(response)));
  }

  getCurrentCustomer(): Observable<CustomerProfile> {
    return this.http.get<CustomerProfile>(`${this.apiUrl}/me`, {
      headers: this.getAuthorizationHeaders(),
    });
  }

  isLoggedIn(): boolean {
    const token = sessionStorage.getItem(this.tokenKey);
    const expiry = sessionStorage.getItem(this.expiryKey);

    return (
      token !== null &&
      expiry !== null &&
      Number.isFinite(Date.parse(expiry)) &&
      Date.parse(expiry) > Date.now()
    );
  }

  getAuthorizationHeaders(): HttpHeaders {
    const token = sessionStorage.getItem(this.tokenKey);
    return token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : new HttpHeaders();
  }

  clearSession(): void {
    sessionStorage.removeItem(this.tokenKey);
    sessionStorage.removeItem(this.expiryKey);
  }

  logout(): Observable<void> {
    const token = sessionStorage.getItem(this.tokenKey);
    if (!token) {
      this.clearSession();
      return of(void 0);
    }

    return this.http
      .post<void>(
        `${this.apiUrl}/logout`,
        {},
        {
          headers: new HttpHeaders({ Authorization: `Bearer ${token}` }),
        },
      )
      .pipe(finalize(() => this.clearSession()));
  }

  private storeCustomerSession(response: CustomerLoginResponse): void {
    sessionStorage.setItem(this.tokenKey, response.accessToken);
    sessionStorage.setItem(this.expiryKey, response.expiresAtUtc);
  }
}
