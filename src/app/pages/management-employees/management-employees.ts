import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ManagementAccessService, ManagedEmployee, ManagementRole } from '../../services/management-access.service';

function apiMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    const body: unknown = error.error;
    if (typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string') return body.message;
  }
  return fallback;
}

@Component({
  selector: 'app-management-employees',
  imports: [ReactiveFormsModule],
  templateUrl: './management-employees.html',
  styleUrl: './management-employees.scss',
})
export class ManagementEmployeesPage implements OnInit {
  private readonly management = inject(ManagementAccessService);

  protected readonly employees = signal<ManagedEmployee[]>([]);
  protected readonly roles = signal<ManagementRole[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly formOpen = signal(false);
  protected readonly editing = signal<ManagedEmployee | null>(null);
  protected readonly selectedRoles = signal<string[]>(['Order Staff']);
  protected readonly errorMessage = signal('');
  protected readonly successMessage = signal('');
  protected readonly query = signal('');
  protected readonly canAssignManagementRoles = signal(false);
  protected readonly roleOptions = computed(() => this.roles().filter((role) =>
    this.canAssignManagementRoles() || !['CEO', 'HR', 'Admin'].includes(role.name),
  ));
  protected readonly visibleEmployees = computed(() => {
    const value = this.query().trim().toLowerCase();
    if (!value) return this.employees();
    return this.employees().filter((person) =>
      [person.displayName, person.email, person.staffId, ...person.roleNames].some((field) => field.toLowerCase().includes(value)),
    );
  });

  protected readonly form = new FormGroup({
    displayName: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2), Validators.maxLength(120)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email, Validators.maxLength(254)] }),
    phoneNumber: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(30)] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.minLength(10)] }),
    isActive: new FormControl(true, { nonNullable: true }),
  });

  ngOnInit(): void {
    this.loadEmployees();
    this.management.getCurrentAccess().subscribe({
      next: (identity) => this.canAssignManagementRoles.set(identity.permissions.includes('roles.assign.management')),
      error: () => this.errorMessage.set('Could not verify account permissions.'),
    });
    this.management.getRoles().subscribe({
      next: (roles) => this.roles.set(roles),
      error: (error: unknown) => this.errorMessage.set(apiMessage(error, 'Could not load the available staff roles.')),
    });
  }

  protected openCreate(): void {
    this.editing.set(null);
    this.selectedRoles.set(['Order Staff']);
    this.form.reset({ displayName: '', email: '', phoneNumber: '', password: '', isActive: true });
    this.errorMessage.set('');
    this.successMessage.set('');
    this.formOpen.set(true);
  }

  protected openEdit(employee: ManagedEmployee): void {
    this.editing.set(employee);
    this.selectedRoles.set([...employee.roleNames]);
    this.form.reset({ displayName: employee.displayName, email: employee.email, phoneNumber: employee.phoneNumber, password: '', isActive: employee.isActive });
    this.errorMessage.set('');
    this.successMessage.set('');
    this.formOpen.set(true);
  }

  protected closeForm(): void { this.formOpen.set(false); this.editing.set(null); }
  protected updateQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected toggleRole(roleName: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.selectedRoles.update((current) => checked
      ? [...current, roleName]
      : current.filter((name) => name !== roleName),
    );
  }

  protected isRoleSelected(roleName: string): boolean { return this.selectedRoles().includes(roleName); }

  protected canEdit(employee: ManagedEmployee): boolean {
    return this.canAssignManagementRoles() || !employee.roleNames.some((name) => ['CEO', 'HR', 'Admin'].includes(name));
  }

  protected save(): void {
    this.errorMessage.set('');
    this.successMessage.set('');
    this.form.markAllAsTouched();
    const employee = this.editing();
    const values = this.form.getRawValue();
    if (this.form.invalid || (!employee && !values.password.trim())) {
      if (!employee && !values.password.trim()) this.errorMessage.set('Set a temporary password of at least 10 characters.');
      return;
    }
    if (!this.selectedRoles().length) {
      this.errorMessage.set('Select at least one role for this staff account.');
      return;
    }

    this.saving.set(true);
    const payload = {
      displayName: values.displayName.trim(),
      email: values.email.trim(),
      phoneNumber: values.phoneNumber.trim(),
      ...(employee ? {} : { password: values.password }),
      ...(employee ? { isActive: values.isActive } : {}),
      roleNames: this.selectedRoles(),
    };
    const request = employee
      ? this.management.updateEmployee(employee.id, payload)
      : this.management.createEmployee(payload);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.formOpen.set(false);
        this.successMessage.set(employee ? 'Employee details saved.' : 'Employee account created.');
        this.loadEmployees();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.errorMessage.set(apiMessage(error, 'Could not save this staff account. Check your role permissions and the entered details.'));
      },
    });
  }

  protected deactivate(employee: ManagedEmployee): void {
    if (!window.confirm(`Deactivate ${employee.displayName}? Their staff login will stop working.`)) return;
    this.errorMessage.set('');
    this.successMessage.set('');
    this.management.deactivateEmployee(employee.id).subscribe({
      next: () => { this.successMessage.set(`${employee.displayName} was deactivated.`); this.loadEmployees(); },
      error: (error: unknown) => this.errorMessage.set(apiMessage(error, 'Could not deactivate this account.')),
    });
  }

  private loadEmployees(): void {
    this.loading.set(true);
    this.management.getEmployees().subscribe({
      next: (items) => { this.employees.set(items); this.loading.set(false); },
      error: (error: unknown) => { this.errorMessage.set(apiMessage(error, 'Could not load employees.')); this.loading.set(false); },
    });
  }
}
