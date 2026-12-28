import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, finalize, tap } from 'rxjs';

export interface StaffLoginResponse {
  accessToken: string;
  tokenType: string;
  expiresAtUtc: string;
  roles: string[];
  permissions: string[];
  staff: {
    id: number;
    staffId: string;
    displayName: string;
    email: string;
    phoneNumber: string;
    isActive: boolean;
    roleNames: string[];
  };
}

export interface StaffRegistrationRequest {
  displayName: string;
  email: string;
  phoneNumber: string;
  password: string;
}

export interface StaffRegistrationResponse {
  id: number;
  staffId: string;
  displayName: string;
  email: string;
  phoneNumber: string;
  isActive: boolean;
}

export interface StaffPasswordResetMessage {
  message: string;
}

@Injectable({ providedIn: 'root' })
export class StaffAuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://localhost:7102/api';
  private readonly tokenKey = 'staffAccessToken';
  private readonly expiryKey = 'staffAccessTokenExpiresAtUtc';
  private readonly staffKey = 'staffSessionProfile';
  private readonly rolesKey = 'staffSessionRoles';
  private readonly permissionsKey = 'staffSessionPermissions';

  login(email: string, password: string): Observable<StaffLoginResponse> {
    return this.http
      .post<StaffLoginResponse>(`${this.apiUrl}/staff/login`, { email, password })
      .pipe(
        tap((response) => this.storeSession(response)),
      );
  }

  public register(
    request: StaffRegistrationRequest,
  ): Observable<StaffRegistrationResponse> {
    return this.http.post<StaffRegistrationResponse>(`${this.apiUrl}/staff`, request);
  }

  requestPasswordReset(email: string): Observable<StaffPasswordResetMessage> {
    return this.http.post<StaffPasswordResetMessage>(
      `${this.apiUrl}/staff/password-reset/request`,
      { email },
    );
  }

  confirmPasswordReset(
    email: string,
    token: string,
    newPassword: string,
  ): Observable<StaffPasswordResetMessage> {
    return this.http.post<StaffPasswordResetMessage>(
      `${this.apiUrl}/staff/password-reset/confirm`,
      { email, token, newPassword },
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

  isStaffLoggedIn(): boolean {
    if (!this.isLoggedIn()) return false;
    return this.readTokenClaims()?.['token_type'] === 'staff';
  }

  isManagementUser(): boolean {
    return this.getCurrentRoles().some((role) =>
      ['CEO', 'HR', 'Admin'].includes(role),
    );
  }

  getCurrentRoles(): string[] {
    const stored = sessionStorage.getItem(this.rolesKey);
    if (!stored) return this.getCurrentStaff()?.roleNames ?? [];
    try {
      const value: unknown = JSON.parse(stored);
      return Array.isArray(value) ? value.filter((role): role is string => typeof role === 'string') : [];
    } catch {
      return [];
    }
  }

  getCurrentPermissions(): string[] {
    const stored = sessionStorage.getItem(this.permissionsKey);
    if (stored) {
      try {
        const value: unknown = JSON.parse(stored);
        if (Array.isArray(value)) return value.filter((permission): permission is string => typeof permission === 'string');
      } catch {
        // Fall through to permissions from the signed token for older saved sessions.
      }
    }

    const permissionClaim = this.readTokenClaims()?.['permission'];
    if (typeof permissionClaim === 'string') return [permissionClaim];
    return Array.isArray(permissionClaim)
      ? permissionClaim.filter((permission): permission is string => typeof permission === 'string')
      : [];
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
    sessionStorage.removeItem(this.staffKey);
    sessionStorage.removeItem(this.rolesKey);
    sessionStorage.removeItem(this.permissionsKey);
  }

  getCurrentStaff(): StaffLoginResponse['staff'] | null {
    const stored = sessionStorage.getItem(this.staffKey);
    if (!stored) return null;
    try {
      const staff: unknown = JSON.parse(stored);
      if (typeof staff !== 'object' || staff === null || !('id' in staff)) return null;
      return staff as StaffLoginResponse['staff'];
    } catch {
      return null;
    }
  }

  hasPermission(permission: string): boolean {
    return this.getCurrentPermissions().includes(permission);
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
    const roles = response.roles ?? response.staff.roleNames ?? [];
    sessionStorage.setItem(this.rolesKey, JSON.stringify(roles));
    sessionStorage.setItem(this.permissionsKey, JSON.stringify(response.permissions ?? []));
    sessionStorage.setItem(
      this.staffKey,
      JSON.stringify({ ...response.staff, roleNames: roles }),
    );
  }

  private readTokenClaims(): Record<string, unknown> | null {
    const payload = sessionStorage.getItem(this.tokenKey)?.split('.')[1];
    if (!payload) return null;
    try {
      const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
      const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
      const claims: unknown = JSON.parse(atob(padded));
      return typeof claims === 'object' && claims !== null
        ? claims as Record<string, unknown>
        : null;
    } catch {
      return null;
    }
  }
}
