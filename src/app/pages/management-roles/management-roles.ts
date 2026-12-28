import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ManagementAccessService, ManagementRole } from '../../services/management-access.service';

@Component({
  selector: 'app-management-roles',
  imports: [RouterLink],
  templateUrl: './management-roles.html',
  styleUrl: './management-roles.scss',
})
export class ManagementRolesPage implements OnInit {
  private readonly management = inject(ManagementAccessService);
  protected readonly roles = signal<ManagementRole[]>([]);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal('');

  ngOnInit(): void {
    this.management.getRoles().subscribe({
      next: (roles) => { this.roles.set(roles); this.loading.set(false); },
      error: (error: unknown) => {
        this.errorMessage.set(error instanceof HttpErrorResponse && error.status === 403
          ? 'Your account cannot view role permissions.'
          : 'Role and permission details could not be loaded.');
        this.loading.set(false);
      },
    });
  }
}
