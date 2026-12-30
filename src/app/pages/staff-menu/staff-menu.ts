// // // import { CurrencyPipe } from '@angular/common';
// // // import { HttpClient, HttpErrorResponse } from '@angular/common/http';
// // // import { Component, OnInit, inject, signal } from '@angular/core';
// // // import {
// // //   FormControl,
// // //   FormGroup,
// // //   ReactiveFormsModule,
// // //   Validators,
// // // } from '@angular/forms';
// // // import { Router, RouterLink } from '@angular/router';
// // // import { StaffAuthService } from '../../services/staff-auth.service';

// // // interface MenuItem {
// // //   id: number;
// // //   categoryId: number;
// // //   categoryName: string | null;
// // //   name: string;
// // //   description: string | null;
// // //   basePrice: number;
// // //   imageUrl: string | null;
// // //   isAvailable: boolean;
// // //   isActive: boolean;
// // // }

// // // interface Category {
// // //   id: number;
// // //   name: string;
// // // }

// // // interface MenuItemWriteRequest {
// // //   categoryId: number;
// // //   name: string;
// // //   description: string | null;
// // //   basePrice: number;
// // //   imageUrl: string | null;
// // //   isAvailable: boolean;
// // //   isActive: boolean;
// // // }

// // // function responseMessage(error: unknown, fallback: string): string {
// // //   if (error instanceof HttpErrorResponse) {
// // //     const body: unknown = error.error;
// // //     if (typeof body === 'object' && body !== null && 'message' in body) {
// // //       const message = (body as { message?: unknown }).message;
// // //       if (typeof message === 'string') return message;
// // //     }
// // //   }
// // //   return fallback;
// // // }

// // // @Component({
// // //   selector: 'app-staff-menu',
// // //   imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
// // //   templateUrl: './staff-menu.html',
// // //   styleUrl: './staff-menu.scss',
// // // })
// // // export class StaffMenuPage implements OnInit {
// // //   private readonly http = inject(HttpClient);
// // //   private readonly auth = inject(StaffAuthService);
// // //   private readonly router = inject(Router);
// // //   private readonly apiUrl = 'https://localhost:7102/api/menu-items';
// // //   private readonly categoriesApiUrl = 'https://localhost:7102/api/categories/active';

// // //   protected readonly items = signal<MenuItem[]>([]);
// // //   protected readonly categories = signal<Category[]>([]);
// // //   protected readonly categoriesLoading = signal(false);
// // //   protected readonly loading = signal(true);
// // //   protected readonly saving = signal(false);
// // //   protected readonly deletingId = signal<number | null>(null);
// // //   protected readonly formOpen = signal(false);
// // //   protected readonly editingId = signal<number | null>(null);
// // //   protected readonly errorMessage = signal('');
// // //   protected readonly successMessage = signal('');

// // //   protected readonly form = new FormGroup({
// // //     categoryId: new FormControl(0, {
// // //       nonNullable: true,
// // //       validators: [Validators.required, Validators.min(1)],
// // //     }),
// // //     name: new FormControl('', {
// // //       nonNullable: true,
// // //       validators: [Validators.required, Validators.minLength(2), Validators.maxLength(120)],
// // //     }),
// // //     description: new FormControl('', {
// // //       nonNullable: true,
// // //       validators: [Validators.maxLength(1000)],
// // //     }),
// // //     basePrice: new FormControl(0, {
// // //       nonNullable: true,
// // //       validators: [Validators.required, Validators.min(0.01), Validators.max(999999.99)],
// // //     }),
// // //     imageUrl: new FormControl('', {
// // //       nonNullable: true,
// // //       validators: [Validators.maxLength(2048)],
// // //     }),
// // //     isAvailable: new FormControl(true, { nonNullable: true }),
// // //     isActive: new FormControl(true, { nonNullable: true }),
// // //   });

// // //   ngOnInit(): void {
// // //     //this.loadItems();
// // //     //this.loadCategories();
// // //     if (!this.auth.isLoggedIn()) {
// // //       void this.router.navigateByUrl('/staff/login');
// // //       return;
// // //     }

// // //     this.loadItems();
// // //     this.loadCategories();
// // //   }

// // //   private handleUnauthorized(error: unkown): boolean {
// // //     if (error instanceof HttpErrorResponse && error.status == 401) {
// // //       this.auth.clearSession();
// // //       this.http.router.navigateByUrl('/staff/login');
// // //       return true;
// // //     }
// // //     return false;
// // //   }




// // //   protected loadCategories(): void {
// // //     this.categoriesLoading.set(true);
// // //     this.http
// // //       .get<Category[]>(this.categoriesApiUrl, {
// // //         headers: this.auth.getAuthorizationHeaders(),
// // //       })
// // //       .subscribe({
// // //         next: (categories) => {
// // //           this.categories.set(categories);
// // //           this.categoriesLoading.set(false);
// // //         },
// // //         error: (error: unknown) => {
// // //           this.categoriesLoading.set(false);
// // //           if (this.handleUnauthorized(error))return;
// // //           this.errorMessage.set(  responseMessage(error, 'Could not load categories.'));
// // //          // this.categoriesLoading.set(false);
// // //         },
// // //       });
// // //   }

// // //   protected loadItems(): void {
// // //     this.loading.set(true);
// // //     this.http
// // //       .get<MenuItem[]>(`${this.apiUrl}/all`, {
// // //         headers: this.auth.getAuthorizationHeaders(),
// // //       })
// // //       .subscribe({
// // //         next: (items) => {
// // //           this.items.set(items.filter((item) => item.isActive));
// // //           this.loading.set(false);
// // //         },
// // //         error: (error: unknown) => {
// // //           this.loading.set(false);
// // //           if (this.handleUnauthorized(error)) return;
// // //           this.errorMessage.set(
// // //             responseMessage(error, 'Could not load menu items. Sign in again if your session expired.'),
// // //           );
// // //         },
// // //       });
// // //   }

// // //   protected startCreate(): void {
// // //     this.editingId.set(null);
// // //     this.errorMessage.set('');
// // //     this.successMessage.set('');
// // //     this.form.reset({
// // //       categoryId: 0,
// // //       name: '',
// // //       description: '',
// // //       basePrice: 0,
// // //       imageUrl: '',
// // //       isAvailable: true,
// // //       isActive: true,
// // //     });
// // //     this.formOpen.set(true);
// // //   }

// // //   protected startEdit(item: MenuItem): void {
// // //     this.editingId.set(item.id);
// // //     this.errorMessage.set('');
// // //     this.successMessage.set('');
// // //     this.form.reset({
// // //       categoryId: item.categoryId,
// // //       name: item.name,
// // //       description: item.description ?? '',
// // //       basePrice: item.basePrice,
// // //       imageUrl: item.imageUrl ?? '',
// // //       isAvailable: item.isAvailable,
// // //       isActive: item.isActive,
// // //     });
// // //     this.formOpen.set(true);
// // //   }

// // //   protected cancelEdit(): void {
// // //     this.formOpen.set(false);
// // //     this.editingId.set(null);
// // //     this.errorMessage.set('');
// // //   }

// // //   protected save(): void {
// // //     this.errorMessage.set('');
// // //     this.successMessage.set('');

// // //     if (this.form.invalid) {
// // //       this.form.markAllAsTouched();
// // //       return;
// // //     }

// // //     const values = this.form.getRawValue();
// // //     const payload: MenuItemWriteRequest = {
// // //       categoryId: values.categoryId,
// // //       name: values.name.trim(),
// // //       description: values.description.trim() || null,
// // //       basePrice: values.basePrice,
// // //       imageUrl: values.imageUrl.trim() || null,
// // //       isAvailable: values.isAvailable,
// // //       isActive: values.isActive,
// // //     };

// // //     const id = this.editingId();
// // //     const request = id === null
// // //       ? this.http.post<MenuItem>(this.apiUrl, payload, {
// // //           headers: this.auth.getAuthorizationHeaders(),
// // //         })
// // //       : this.http.put<MenuItem>(`${this.apiUrl}/${id}`, payload, {
// // //           headers: this.auth.getAuthorizationHeaders(),
// // //         });

// // //     this.saving.set(true);
// // //     request.subscribe({
// // //       next: () => {
// // //         this.saving.set(false);
// // //         this.formOpen.set(false);
// // //         this.editingId.set(null);
// // //         this.successMessage.set(id === null ? 'Menu item created.' : 'Menu item updated.');
// // //         this.loadItems();
// // //       },
// // //       error: (error: unknown) => {
// // //         this.saving.set(false);
// // //         if (this.handleUnauthorized(error)) return;
// // //         this.errorMessage.set(
// // //           responseMessage(error, 'Could not save the menu item.'),
// // //         );
// // //       },
// // //     });
// // //   }

// // //   protected deleteItem(item: MenuItem): void {
// // //     const confirmed = window.confirm(
// // //       `Delete "${item.name}"? It will be deactivated and hidden from customers, while past order records are kept.`,
// // //     );
// // //     if (!confirmed) return;

// // //     this.errorMessage.set('');
// // //     this.successMessage.set('');
// // //     this.deletingId.set(item.id);

// // //     this.http
// // //       .delete<void>(`${this.apiUrl}/${item.id}`, {
// // //         headers: this.auth.getAuthorizationHeaders(),
// // //       })
// // //       .subscribe({
// // //         next: () => {
// // //           this.deletingId.set(null);
// // //           this.successMessage.set(`"${item.name}" was deactivated.`);
// // //           this.loadItems();
// // //         },
// // //         error: (error: unknown) => {
// // //           this.deletingId.set(null);
// // //           if (this.handleUnauthorized(error)) return;
// // //           this.errorMessage.set(
// // //             responseMessage(error, 'Could not delete the menu item.'),
// // //           );
// // //         },
// // //       });
// // //   }

// // //   protected logout(): void {
// // //     this.auth.logout().subscribe({
// // //       next: () => void this.router.navigateByUrl('/staff/login'),
// // //       error: () => void this.router.navigateByUrl('/staff/login'),
// // //     });
// // //   }
// // // }
// // import { CurrencyPipe } from '@angular/common';
// // import { HttpClient, HttpErrorResponse } from '@angular/common/http';
// // import { Component, OnInit, inject, signal } from '@angular/core';
// // import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
// // import { Router, RouterLink } from '@angular/router';
// // import { StaffAuthService } from '../../services/staff-auth.service';

// // interface MenuItem {
// //   id: number;
// //   categoryId: number;
// //   categoryName: string | null;
// //   name: string;
// //   description: string | null;
// //   basePrice: number;
// //   imageUrl: string | null;
// //   isAvailable: boolean;
// //   isActive: boolean;
// // }

// // interface Category {
// //   id: number;
// //   name: string;
// // }

// // interface MenuItemWriteRequest {
// //   categoryId: number;
// //   name: string;
// //   description: string | null;
// //   basePrice: number;
// //   imageUrl: string | null;
// //   isAvailable: boolean;
// //   isActive: boolean;
// // }

// // function responseMessage(error: unknown, fallback: string): string {
// //   if (error instanceof HttpErrorResponse) {
// //     const body: unknown = error.error;
// //     if (typeof body === 'object' && body !== null && 'message' in body) {
// //       const message = (body as { message?: unknown }).message;
// //       if (typeof message === 'string') return message;
// //     }
// //   }
// //   return fallback;
// // }

// // @Component({
// //   selector: 'app-staff-menu',
// //   imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
// //   templateUrl: './staff-menu.html',
// //   styleUrl: './staff-menu.scss',
// // })
// // export class StaffMenuPage implements OnInit {
// //   private readonly http = inject(HttpClient);
// //   private readonly auth = inject(StaffAuthService);
// //   private readonly router = inject(Router);
// //   private readonly apiUrl = 'https://localhost:7102/api/menu-items';
// //   private readonly categoriesApiUrl = 'https://localhost:7102/api/categories/active';

// //   protected readonly items = signal<MenuItem[]>([]);
// //   protected readonly categories = signal<Category[]>([]);
// //   protected readonly categoriesLoading = signal(false);
// //   protected readonly loading = signal(true);
// //   protected readonly saving = signal(false);
// //   protected readonly deletingId = signal<number | null>(null);
// //   protected readonly formOpen = signal(false);
// //   protected readonly editingId = signal<number | null>(null);
// //   protected readonly errorMessage = signal('');
// //   protected readonly successMessage = signal('');

// //   protected readonly form = new FormGroup({
// //     categoryId: new FormControl(0, {
// //       nonNullable: true,
// //       validators: [Validators.required, Validators.min(1)],
// //     }),
// //     name: new FormControl('', {
// //       nonNullable: true,
// //       validators: [Validators.required, Validators.minLength(2), Validators.maxLength(120)],
// //     }),
// //     description: new FormControl('', {
// //       nonNullable: true,
// //       validators: [Validators.maxLength(1000)],
// //     }),
// //     basePrice: new FormControl(0, {
// //       nonNullable: true,
// //       validators: [Validators.required, Validators.min(0.01), Validators.max(999999.99)],
// //     }),
// //     imageUrl: new FormControl('', {
// //       nonNullable: true,
// //       validators: [Validators.maxLength(2048)],
// //     }),
// //     isAvailable: new FormControl(true, { nonNullable: true }),
// //     isActive: new FormControl(true, { nonNullable: true }),
// //   });

// //   ngOnInit(): void {
// //     if (!this.auth.isLoggedIn()) {
// //       void this.router.navigateByUrl('/staff/login');
// //       return;
// //     }

// //     this.loadItems();
// //     this.loadCategories();
// //   }

// //   private handleUnauthorized(error: unknown): boolean {
// //     if (error instanceof HttpErrorResponse && error.status === 401) {
// //       this.auth.clearSession();
// //       void this.router.navigateByUrl('/staff/login');
// //       return true;
// //     }
    
// //     return false;
// //   }

// //   protected loadCategories(): void {
// //     this.categoriesLoading.set(true);
// //     this.http
// //       .get<Category[]>(this.categoriesApiUrl, {
// //         headers: this.auth.getAuthorizationHeaders(),
// //       })
// //       .subscribe({
// //         next: (categories) => {
// //           this.categories.set(categories);
// //           this.categoriesLoading.set(false);
// //         },
// //         error: (error: unknown) => {
// //           this.categoriesLoading.set(false);
// //           if (this.handleUnauthorized(error)) return;
// //           this.errorMessage.set(responseMessage(error, 'Could not load categories.'));
// //         },
// //       });
// //   }

// //   protected loadItems(): void {
// //     this.loading.set(true);
// //     this.http
// //       .get<MenuItem[]>(`${this.apiUrl}/all`, {
// //         headers: this.auth.getAuthorizationHeaders(),
// //       })
// //       .subscribe({
// //         next: (items) => {
// //           this.items.set(items.filter((item) => item.isActive));
// //           this.loading.set(false);
// //         },
// //         error: (error: unknown) => {
// //           this.loading.set(false);
// //           if (this.handleUnauthorized(error)) return;
// //           this.errorMessage.set(
// //             responseMessage(error, 'Could not load menu items. Sign in again if your session expired.'),
// //           );
// //         },
// //       });
// //   }

// //   protected startCreate(): void {
// //     this.editingId.set(null);
// //     this.errorMessage.set('');
// //     this.successMessage.set('');
// //     this.form.reset({
// //       categoryId: 0,
// //       name: '',
// //       description: '',
// //       basePrice: 0,
// //       imageUrl: '',
// //       isAvailable: true,
// //       isActive: true,
// //     });
// //     this.formOpen.set(true);
// //   }

// //   protected startEdit(item: MenuItem): void {
// //     this.editingId.set(item.id);
// //     this.errorMessage.set('');
// //     this.successMessage.set('');
// //     this.form.reset({
// //       categoryId: item.categoryId,
// //       name: item.name,
// //       description: item.description ?? '',
// //       basePrice: item.basePrice,
// //       imageUrl: item.imageUrl ?? '',
// //       isAvailable: item.isAvailable,
// //       isActive: item.isActive,
// //     });
// //     this.formOpen.set(true);
// //   }

// //   protected cancelEdit(): void {
// //     this.formOpen.set(false);
// //     this.editingId.set(null);
// //     this.errorMessage.set('');
// //   }

// //   protected save(): void {
// //     this.errorMessage.set('');
// //     this.successMessage.set('');

// //     if (this.form.invalid) {
// //       this.form.markAllAsTouched();
// //       return;
// //     }

// //     const values = this.form.getRawValue();
// //     const payload: MenuItemWriteRequest = {
// //       categoryId: values.categoryId,
// //       name: values.name.trim(),
// //       description: values.description.trim() || null,
// //       basePrice: values.basePrice,
// //       imageUrl: values.imageUrl.trim() || null,
// //       isAvailable: values.isAvailable,
// //       isActive: values.isActive,
// //     };

// //     const id = this.editingId();
// //     const request =
// //       id === null
// //         ? this.http.post<MenuItem>(this.apiUrl, payload, {
// //             headers: this.auth.getAuthorizationHeaders(),
// //           })
// //         : this.http.put<MenuItem>(`${this.apiUrl}/${id}`, payload, {
// //             headers: this.auth.getAuthorizationHeaders(),
// //           });

// //     this.saving.set(true);
// //     request.subscribe({
// //       next: () => {
// //         this.saving.set(false);
// //         this.formOpen.set(false);
// //         this.editingId.set(null);
// //         this.successMessage.set(id === null ? 'Menu item created.' : 'Menu item updated.');
// //         this.loadItems();
// //       },
// //       error: (error: unknown) => {
// //         this.saving.set(false);
// //         if (this.handleUnauthorized(error)) return;
// //         this.errorMessage.set(responseMessage(error, 'Could not save the menu item.'));
// //       },
// //     });
// //   }

// //   protected deleteItem(item: MenuItem): void {
// //     const confirmed = window.confirm(
// //       `Delete "${item.name}"? It will be deactivated and hidden from customers, while past order records are kept.`,
// //     );
// //     if (!confirmed) return;

// //     this.errorMessage.set('');
// //     this.successMessage.set('');
// //     this.deletingId.set(item.id);

// //     this.http
// //       .delete<void>(`${this.apiUrl}/${item.id}`, {
// //         headers: this.auth.getAuthorizationHeaders(),
// //       })
// //       .subscribe({
// //         next: () => {
// //           this.deletingId.set(null);
// //           this.successMessage.set(`"${item.name}" was deactivated.`);
// //           this.loadItems();
// //         },
// //         error: (error: unknown) => {
// //           this.deletingId.set(null);
// //           if (this.handleUnauthorized(error)) return;
// //           this.errorMessage.set(responseMessage(error, 'Could not delete the menu item.'));
// //         },
// //       });
// //   }

// //   protected logout(): void {
// //     this.auth.logout().subscribe({
// //       next: () => void this.router.navigateByUrl('/staff/login'),
// //       error: () => void this.router.navigateByUrl('/staff/login'),
// //     });
// //   }
  
// // }
// import { CurrencyPipe } from '@angular/common';
// import { HttpClient, HttpErrorResponse } from '@angular/common/http';
// import { Component, OnInit, inject, signal } from '@angular/core';
// import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
// import { Router, RouterLink } from '@angular/router';
// import { StaffAuthService } from '../../services/staff-auth.service';

// interface MenuItem {
//   id: number;
//   categoryId: number;
//   categoryName: string | null;
//   name: string;
//   description: string | null;
//   basePrice: number;
//   imageUrl: string | null;
//   isAvailable: boolean;
//   isActive: boolean;
// }

// interface Category {
//   id: number;
//   name: string;
// }

// interface MenuItemWriteRequest {
//   categoryId: number;
//   name: string;
//   description: string | null;
//   basePrice: number;
//   imageUrl: string | null;
//   isAvailable: boolean;
//   isActive: boolean;
// }

// function responseMessage(error: unknown, fallback: string): string {
//   if (error instanceof HttpErrorResponse) {
//     const body: unknown = error.error;
//     if (typeof body === 'object' && body !== null && 'message' in body) {
//       const message = (body as { message?: unknown }).message;
//       if (typeof message === 'string') return message;
//     }
//   }
//   return fallback;
// }

// @Component({
//   selector: 'app-staff-menu',
//   imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
//   templateUrl: './staff-menu.html',
//   styleUrl: './staff-menu.scss',
// })
// export class StaffMenuPage implements OnInit {
//   private readonly http = inject(HttpClient);
//   private readonly auth = inject(StaffAuthService);
//   private readonly router = inject(Router);
//   private readonly apiUrl = 'https://localhost:7102/api/menu-items';
//   private readonly categoriesApiUrl = 'https://localhost:7102/api/categories/active';

//   protected readonly items = signal<MenuItem[]>([]);
//   protected readonly categories = signal<Category[]>([]);
//   protected readonly categoriesLoading = signal(false);
//   protected readonly loading = signal(true);
//   protected readonly saving = signal(false);
//   protected readonly deletingId = signal<number | null>(null);
//   protected readonly formOpen = signal(false);
//   protected readonly editingId = signal<number | null>(null);
//   protected readonly errorMessage = signal('');
//   protected readonly successMessage = signal('');

//   protected readonly form = new FormGroup({
//     categoryId: new FormControl(0, {
//       nonNullable: true,
//       validators: [Validators.required, Validators.min(1)],
//     }),
//     name: new FormControl('', {
//       nonNullable: true,
//       validators: [Validators.required, Validators.minLength(2), Validators.maxLength(120)],
//     }),
//     description: new FormControl('', {
//       nonNullable: true,
//       validators: [Validators.maxLength(1000)],
//     }),
//     basePrice: new FormControl(0, {
//       nonNullable: true,
//       validators: [Validators.required, Validators.min(0.01), Validators.max(999999.99)],
//     }),
//     imageUrl: new FormControl('', {
//       nonNullable: true,
//       validators: [Validators.maxLength(2048)],
//     }),
//     isAvailable: new FormControl(true, { nonNullable: true }),
//     isActive: new FormControl(true, { nonNullable: true }),
//   });

//   ngOnInit(): void {
//     if (!this.auth.isLoggedIn()) {
//       void this.router.navigateByUrl('/staff/login');
//       return;
//     }

//     this.loadItems();
//     this.loadCategories();
//   }

//   private handleUnauthorized(error: unknown): boolean {
//     if (error instanceof HttpErrorResponse && error.status === 401) {
//       this.auth.clearSession();
//       void this.router.navigateByUrl('/staff/login');
//       return true;
//     }

//     return false;
//   }

//   protected loadCategories(): void {
//     this.categoriesLoading.set(true);
//     this.http
//       .get<Category[]>(this.categoriesApiUrl, {
//         headers: this.auth.getAuthorizationHeaders(),
//       })
//       .subscribe({
//         next: (categories) => {
//           this.categories.set(categories);
//           this.categoriesLoading.set(false);
//         },
//         error: (error: unknown) => {
//           this.categoriesLoading.set(false);
//           if (this.handleUnauthorized(error)) return;
//           this.errorMessage.set(responseMessage(error, 'Could not load categories.'));
//         },
//       });
//   }

//   protected loadItems(): void {
//     this.loading.set(true);
//     this.http
//       .get<MenuItem[]>(`${this.apiUrl}/all`, {
//         headers: this.auth.getAuthorizationHeaders(),
//       })
//       .subscribe({
//         next: (items) => {
//           this.items.set(items); // ⭐
//           this.loading.set(false);
//         },
//         error: (error: unknown) => {
//           this.loading.set(false);
//           if (this.handleUnauthorized(error)) return;
//           this.errorMessage.set(
//             responseMessage(error, 'Could not load menu items. Sign in again if your session expired.'),
//           );
//         },
//       });
//   }

//   protected startCreate(): void {
//     this.editingId.set(null);
//     this.errorMessage.set('');
//     this.successMessage.set('');
//     this.form.reset({
//       categoryId: 0,
//       name: '',
//       description: '',
//       basePrice: 0,
//       imageUrl: '',
//       isAvailable: true,
//       isActive: true,
//     });
//     this.formOpen.set(true);
//   }

//   protected startEdit(item: MenuItem): void {
//     this.editingId.set(item.id);
//     this.errorMessage.set('');
//     this.successMessage.set('');
//     this.form.reset({
//       categoryId: item.categoryId,
//       name: item.name,
//       description: item.description ?? '',
//       basePrice: item.basePrice,
//       imageUrl: item.imageUrl ?? '',
//       isAvailable: item.isAvailable,
//       isActive: item.isActive,
//     });
//     this.formOpen.set(true);
//   }

//   protected cancelEdit(): void {
//     this.formOpen.set(false);
//     this.editingId.set(null);
//     this.errorMessage.set('');
//   }

//   protected save(): void {
//     this.errorMessage.set('');
//     this.successMessage.set('');

//     if (this.form.invalid) {
//       this.form.markAllAsTouched();
//       return;
//     }

//     const values = this.form.getRawValue();
//     const payload: MenuItemWriteRequest = {
//       categoryId: values.categoryId,
//       name: values.name.trim(),
//       description: values.description.trim() || null,
//       basePrice: values.basePrice,
//       imageUrl: values.imageUrl.trim() || null,
//       isAvailable: values.isAvailable,
//       isActive: values.isActive,
//     };

//     const id = this.editingId();
//     const request =
//       id === null
//         ? this.http.post<MenuItem>(this.apiUrl, payload, {
//             headers: this.auth.getAuthorizationHeaders(),
//           })
//         : this.http.put<MenuItem>(`${this.apiUrl}/${id}`, payload, {
//             headers: this.auth.getAuthorizationHeaders(),
//           });

//     this.saving.set(true);
//     request.subscribe({
//       next: () => {
//         this.saving.set(false);
//         this.formOpen.set(false);
//         this.editingId.set(null);
//         this.successMessage.set(id === null ? 'Menu item created.' : 'Menu item updated.');
//         this.loadItems();
//       },
//       error: (error: unknown) => {
//         this.saving.set(false);
//         if (this.handleUnauthorized(error)) return;
//         this.errorMessage.set(responseMessage(error, 'Could not save the menu item.'));
//       },
//     });
//   }

//   protected deleteItem(item: MenuItem): void {
//     if (!item.isActive || !item.isAvailable) return; // ⭐

//     const confirmed = window.confirm(
//       `Delete "${item.name}"? It will be deactivated and hidden from customers, while past order records are kept.`,
//     );
//     if (!confirmed) return;

//     this.errorMessage.set('');
//     this.successMessage.set('');
//     this.deletingId.set(item.id);

//     this.http
//       .delete<void>(`${this.apiUrl}/${item.id}`, {
//         headers: this.auth.getAuthorizationHeaders(),
//       })
//       .subscribe({
//         next: () => {
//           this.deletingId.set(null);
//           this.successMessage.set(`"${item.name}" was deactivated.`);
//           this.loadItems();
//         },
//         error: (error: unknown) => {
//           this.deletingId.set(null);
//           if (this.handleUnauthorized(error)) return;
//           this.errorMessage.set(responseMessage(error, 'Could not delete the menu item.'));
//         },
//       });
//   }

//   protected logout(): void {
//     this.auth.logout().subscribe({
//       next: () => void this.router.navigateByUrl('/staff/login'),
//       error: () => void this.router.navigateByUrl('/staff/login'),
//     });
//   }
// }

import { CurrencyPipe } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { StaffAuthService } from '../../services/staff-auth.service';

interface MenuItem {
  id: number;
  categoryId: number;
  categoryName: string | null;
  name: string;
  description: string | null;
  basePrice: number;
  imageUrl: string | null;
  isAvailable: boolean;
  isActive: boolean;
}

interface Category {
  id: number;
  name: string;
}

interface MenuItemWriteRequest {
  categoryId: number;
  name: string;
  description: string | null;
  basePrice: number;
  imageUrl: string | null;
  isAvailable: boolean;
  isActive: boolean;
}

interface DeleteMenuItemResponse {
  message: string;
  deactivated: boolean;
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
  selector: 'app-staff-menu',
  imports: [CurrencyPipe, ReactiveFormsModule],
  templateUrl: './staff-menu.html',
  styleUrl: './staff-menu.scss',
})
export class StaffMenuPage implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(StaffAuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly apiUrl = 'https://localhost:7102/api/menu-items';
  private readonly categoriesApiUrl = 'https://localhost:7102/api/categories/active';

  protected readonly items = signal<MenuItem[]>([]);
  protected readonly categories = signal<Category[]>([]);
  protected readonly categoriesLoading = signal(false);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly deletingId = signal<number | null>(null);
  protected readonly availabilityUpdatingId = signal<number | null>(null);
  protected readonly formOpen = signal(false);
  protected readonly editingId = signal<number | null>(null);
  protected readonly errorMessage = signal('');
  protected readonly successMessage = signal('');
  protected readonly canManageMenu =  true; //this.auth.hasPermission('menu.manage');
  protected readonly isAddPage = this.route.snapshot.data['openCreateForm'] === true; // ⭐ ADDED
  protected readonly isManagementPage = this.route.snapshot.pathFromRoot // ⭐ ADDED
    .some((snapshot) => snapshot.routeConfig?.path === 'management'); // ⭐ ADDED


  protected readonly form = new FormGroup({
    categoryId: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1)],
    }),
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(120)],
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(1000)],
    }),
    basePrice: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0.01), Validators.max(999999.99)],
    }),
    imageUrl: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(2048)],
    }),
    isAvailable: new FormControl(true, { nonNullable: true }),
    isActive: new FormControl(true, { nonNullable: true }),
  });

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      void this.router.navigateByUrl('/staff/login');
      return;
    }

     this.loadCategories();
    if (this.isAddPage) { // ⭐ CHANGED
      this.startCreate(); // ⭐ CHANGED
    } else { // ⭐ CHANGED
      this.loadItems(); // ⭐ CHANGED
    } // ⭐ CHANGED
  }

  private handleUnauthorized(error: unknown): boolean {
    if (error instanceof HttpErrorResponse && error.status === 401) {
      this.auth.clearSession();
      void this.router.navigateByUrl('/staff/login');
      return true;
    }

    return false;
  }

  protected loadCategories(): void {
    this.categoriesLoading.set(true);
    this.http
      .get<Category[]>(this.categoriesApiUrl, {
        headers: this.auth.getAuthorizationHeaders(),
      })
      .subscribe({
        next: (categories) => {
          this.categories.set(categories);
          this.categoriesLoading.set(false);
        },
        error: (error: unknown) => {
          this.categoriesLoading.set(false);
          if (this.handleUnauthorized(error)) return;
          this.errorMessage.set(responseMessage(error, 'Could not load categories.'));
        },
      });
  }

  protected loadItems(): void {
    this.loading.set(true);
    this.http
      .get<MenuItem[]>(`${this.apiUrl}/all`, {
        headers: this.auth.getAuthorizationHeaders(),
      })
      .subscribe({
        next: (items) => {
          this.items.set(items); // ⭐
          this.loading.set(false);
        },
        error: (error: unknown) => {
          this.loading.set(false);
          if (this.handleUnauthorized(error)) return;
          this.errorMessage.set(
            responseMessage(error, 'Could not load menu items. Sign in again if your session expired.'),
          );
        },
      });
  }

  protected startCreate(): void {
    if (!this.canManageMenu) return;
    this.editingId.set(null);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.form.reset({
      categoryId: 0,
      name: '',
      description: '',
      basePrice: 0,
      imageUrl: '',
      isAvailable: true,
      isActive: true,
    });
    this.formOpen.set(true);
  }

  protected startEdit(item: MenuItem): void {
    if (!this.canManageMenu) return;
    this.editingId.set(item.id);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.form.reset({
      categoryId: item.categoryId,
      name: item.name,
      description: item.description ?? '',
      basePrice: item.basePrice,
      imageUrl: item.imageUrl ?? '',
      isAvailable: item.isAvailable,
      isActive: item.isActive,
    });
    if (!this.categories().some((category) => category.id === item.categoryId)) {
      this.categories.update((categories) => [
        ...categories,
        { id: item.categoryId, name: item.categoryName ?? 'Current category' },
      ]);
    }
    this.formOpen.set(true);
  }

  // protected cancelEdit(): void {
  //   this.formOpen.set(false);
  //   this.editingId.set(null);
  //   this.errorMessage.set('');
  // }

  protected cancelEdit(): void {
    if (this.isAddPage) { // ⭐ ADDED
      void this.router.navigateByUrl(this.isManagementPage ? '/management/products' : '/staff/menu'); // ⭐ ADDED
      return; // ⭐ ADDED
    } // ⭐ ADDED
    this.formOpen.set(false);
    this.editingId.set(null);
    this.errorMessage.set('');
  }

  protected save(): void {
    if (!this.canManageMenu) return;
    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const values = this.form.getRawValue();
    const payload: MenuItemWriteRequest = {
      categoryId: values.categoryId,
      name: values.name.trim(),
      description: values.description.trim() || null,
      basePrice: values.basePrice,
      imageUrl: values.imageUrl.trim() || null,
      isAvailable: values.isAvailable,
      isActive: values.isActive,
    };

    const id = this.editingId();
    const request =
      id === null
        ? this.http.post<MenuItem>(this.apiUrl, payload, {
            headers: this.auth.getAuthorizationHeaders(),
          })
        : this.http.put<MenuItem>(`${this.apiUrl}/${id}`, payload, {
            headers: this.auth.getAuthorizationHeaders(),
          });

    this.saving.set(true);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        if (this.isAddPage) { // ⭐ ADDED
          this.startCreate(); // Keep a blank form ready for the next item. // ⭐ ADDED
          this.successMessage.set('Menu item created.'); // ⭐ ADDED
          return; // ⭐ ADDED
        } // ⭐ ADDED
        this.formOpen.set(false);
        this.editingId.set(null);
        this.successMessage.set(id === null ? 'Menu item created.' : 'Menu item updated.');
        this.loadItems();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        if (this.handleUnauthorized(error)) return;
        this.errorMessage.set(responseMessage(error, 'Could not save the menu item.'));
      },
    });
  }

  protected deleteItem(item: MenuItem): void {
    if (!this.canManageMenu) return;

    const confirmed = window.confirm(
      `Delete "${item.name}"? If it appears in past orders, it will be deactivated so order history stays intact.`,
    );
    if (!confirmed) return;

    this.errorMessage.set('');
    this.successMessage.set('');
    this.deletingId.set(item.id);

    this.http
      .delete<DeleteMenuItemResponse>(`${this.apiUrl}/${item.id}`, {
        headers: this.auth.getAuthorizationHeaders(),
      })
      .subscribe({
        next: (result) => {
          this.deletingId.set(null);
          this.successMessage.set(result.message);
          this.loadItems();
        },
        error: (error: unknown) => {
          this.deletingId.set(null);
          if (this.handleUnauthorized(error)) return;
          this.errorMessage.set(responseMessage(error, 'Could not delete the menu item.'));
        },
      });
  }

  protected logout(): void {
    this.auth.logout().subscribe({
      next: () => void this.router.navigateByUrl('/staff/login'),
      error: () => void this.router.navigateByUrl('/staff/login'),
    });
  }

  protected changeAvailability(item: MenuItem): void {
    if (!this.canManageMenu || this.availabilityUpdatingId() !== null) return;

    this.errorMessage.set('');
    this.successMessage.set('');
    this.availabilityUpdatingId.set(item.id);
    const payload: MenuItemWriteRequest = {
      categoryId: item.categoryId,
      name: item.name,
      description: item.description,
      basePrice: item.basePrice,
      imageUrl: item.imageUrl,
      isAvailable: !item.isAvailable,
      isActive: item.isActive,
    };

    this.http.put<MenuItem>(`${this.apiUrl}/${item.id}`, payload, {
      headers: this.auth.getAuthorizationHeaders(),
    }).subscribe({
      next: (updated) => {
        this.items.update((items) => items.map((current) => current.id === updated.id ? updated : current));
        this.availabilityUpdatingId.set(null);
        this.successMessage.set(`"${updated.name}" is now ${updated.isAvailable ? 'available' : 'unavailable'}.`);
      },
      error: (error: unknown) => {
        this.availabilityUpdatingId.set(null);
        if (this.handleUnauthorized(error)) return;
        this.errorMessage.set(responseMessage(error, 'Could not update product availability.'));
      },
    });
  }
}
