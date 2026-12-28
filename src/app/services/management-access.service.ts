import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { StaffAuthService } from './staff-auth.service';

export interface ManagementAccess {
  staffDatabaseId: number;
  staffId: string;
  displayName: string;
  roles: string[];
  permissions: string[];
}

export interface ManagementRole {
  name: string;
  description: string;
  permissions: string[];
}

export interface ManagedEmployee {
  id: number;
  staffId: string;
  displayName: string;
  email: string;
  phoneNumber: string;
  isActive: boolean;
  roleNames: string[];
}

export interface EmployeeWriteRequest {
  displayName: string;
  email: string;
  phoneNumber: string;
  password?: string;
  isActive?: boolean;
  roleNames?: string[];
}

@Injectable({ providedIn: 'root' })
export class ManagementAccessService {
  private readonly http = inject(HttpClient);
  private readonly staffAuth = inject(StaffAuthService);
  private readonly apiUrl = 'https://localhost:7102/api';

  getCurrentAccess(): Observable<ManagementAccess> {
    return this.http.get<ManagementAccess>(`${this.apiUrl}/management/access/me`, {
      headers: this.staffAuth.getAuthorizationHeaders(),
    });
  }

  getRoles(): Observable<ManagementRole[]> {
    return this.http.get<ManagementRole[]>(`${this.apiUrl}/management/access/roles`, {
      headers: this.staffAuth.getAuthorizationHeaders(),
    });
  }

  getEmployees(): Observable<ManagedEmployee[]> {
    return this.http.get<ManagedEmployee[]>(`${this.apiUrl}/staff`, {
      headers: this.staffAuth.getAuthorizationHeaders(),
    });
  }

  createEmployee(request: EmployeeWriteRequest): Observable<ManagedEmployee> {
    return this.http.post<ManagedEmployee>(`${this.apiUrl}/staff`, request, {
      headers: this.staffAuth.getAuthorizationHeaders(),
    });
  }

  updateEmployee(id: number, request: EmployeeWriteRequest): Observable<ManagedEmployee> {
    return this.http.put<ManagedEmployee>(`${this.apiUrl}/staff/${id}`, request, {
      headers: this.staffAuth.getAuthorizationHeaders(),
    });
  }

  assignRoles(id: number, roleNames: string[]): Observable<void> {
    return this.http.put<void>(
      `${this.apiUrl}/management/access/staff/${id}/roles`,
      { roleNames },
      { headers: this.staffAuth.getAuthorizationHeaders() },
    );
  }

  deactivateEmployee(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/staff/${id}`, {
      headers: this.staffAuth.getAuthorizationHeaders(),
    });
  }
}
