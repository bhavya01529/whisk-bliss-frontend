import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';

interface Category {
  id: number;
  name: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
}

interface CategoryWriteRequest {
  name: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
}

function responseMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    const body: unknown = error.error;
    if (typeof body === 'object' && body !== null && 'message' in body) {
      const message = (body as { message?: unknown }).message;
      if (typeof message === 'string') return message;
    }
  }
  return fallback;
}

@Component({
  selector: 'app-staff-categories',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './staff-categories.html',
  styleUrl: './staff-categories.scss',
})
export class StaffCategoriesPage implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://localhost:7102/api/categories';

  private staffHeaders(): HttpHeaders {
    const token = sessionStorage.getItem('staffAccessToken');
    return token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : new HttpHeaders();
  }

  protected readonly categories = signal<Category[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly deletingId = signal<number | null>(null);
  protected readonly formOpen = signal(false);
  protected readonly editingId = signal<number | null>(null);
  protected readonly errorMessage = signal('');
  protected readonly successMessage = signal('');

  protected readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)],
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(500)],
    }),
    sortOrder: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0), Validators.max(10000)],
    }),
    isActive: new FormControl(true, { nonNullable: true }),
  });

  ngOnInit(): void {
    this.loadCategories();
  }

  protected loadCategories(): void {
    this.loading.set(true);
    this.http
      .get<Category[]>(this.apiUrl, {
        headers: this.staffHeaders(),
      })
      .subscribe({
        next: (categories) => {
          this.categories.set(categories);
          this.loading.set(false);
        },
        error: (error: unknown) => {
          this.errorMessage.set(responseMessage(error, 'Could not load categories.'));
          this.loading.set(false);
        },
      });
  }

  protected startCreate(): void {
    this.editingId.set(null);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.form.reset({ name: '', description: '', sortOrder: 0, isActive: true });
    this.formOpen.set(true);
  }

  protected startEdit(category: Category): void {
    this.editingId.set(category.id);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.form.reset({
      name: category.name,
      description: category.description ?? '',
      sortOrder: category.sortOrder,
      isActive: category.isActive,
    });
    this.formOpen.set(true);
  }

  protected cancelEdit(): void {
    this.formOpen.set(false);
    this.editingId.set(null);
  }

  protected save(): void {
    this.errorMessage.set('');
    this.successMessage.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const values = this.form.getRawValue();
    const payload: CategoryWriteRequest = {
      name: values.name.trim(),
      description: values.description.trim() || null,
      sortOrder: values.sortOrder,
      isActive: values.isActive,
    };
    const id = this.editingId();
    const request = id === null
      ? this.http.post<Category>(this.apiUrl, payload, {
          headers: this.staffHeaders(),
        })
      : this.http.put<Category>(`${this.apiUrl}/${id}`, payload, {
          headers: this.staffHeaders(),
        });

    this.saving.set(true);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.formOpen.set(false);
        this.editingId.set(null);
        this.successMessage.set(id === null ? 'Category created.' : 'Category updated.');
        this.loadCategories();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.errorMessage.set(responseMessage(error, 'Could not save the category.'));
      },
    });
  }

  protected deleteCategory(category: Category): void {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;

    this.errorMessage.set('');
    this.successMessage.set('');
    this.deletingId.set(category.id);
    this.http
      .delete<void>(`${this.apiUrl}/${category.id}`, {
        headers: this.staffHeaders(),
      })
      .subscribe({
        next: () => {
          this.deletingId.set(null);
          this.successMessage.set(`"${category.name}" was deleted.`);
          this.loadCategories();
        },
        error: (error: unknown) => {
          this.deletingId.set(null);
          this.errorMessage.set(responseMessage(error, 'Could not delete the category.'));
        },
      });
  }
}
