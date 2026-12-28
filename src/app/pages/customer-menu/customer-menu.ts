import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { Observable, Subject, catchError, of, switchMap, tap } from 'rxjs';
import { CustomerAuthService } from '../../services/customer-auth.service';
import {
  CustomerMenuItem,
  CustomerMenuService,
} from '../../services/customer-menu.service';
import { CustomerCartService } from '../../services/customer-cart.service';

interface MenuCategory {
  id: number;
  name: string;
}

function responseMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const body: unknown = error.error;
    if (typeof body === 'object' && body !== null && 'message' in body) {
      const message = (body as { message?: unknown }).message;
      if (typeof message === 'string') {
        return message;
      }
    }
  }

  return 'We could not load the menu. Please try again.';
}

function categoriesFrom(items: CustomerMenuItem[]): MenuCategory[] {
  const categories = new Map<number, string>();
  for (const item of items) {
    categories.set(item.categoryId, item.categoryName?.trim() || 'Other');
  }

  return Array.from(categories, ([id, name]) => ({ id, name })).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
}

@Component({
  selector: 'app-customer-menu',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './customer-menu.html',
  styleUrl: './customer-menu.scss',
})
export class CustomerMenuPage implements OnInit {
  private readonly auth = inject(CustomerAuthService);
  private readonly cart = inject(CustomerCartService);
  private readonly menuService = inject(CustomerMenuService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly categorySelection = new Subject<number | null>();

  protected readonly items = signal<CustomerMenuItem[]>([]);
  protected readonly categories = signal<MenuCategory[]>([]);
  protected readonly selectedCategoryId = signal<number | null>(null);
  protected readonly unavailableImageIds = signal<Set<number>>(new Set());
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal('');

  ngOnInit(): void {
    this.categorySelection
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.errorMessage.set('');
          this.items.set([]);
        }),
        switchMap((categoryId) =>
          this.loadItems(categoryId).pipe(
            catchError((error: unknown) => {
              if (error instanceof HttpErrorResponse && error.status === 401) {
                this.auth.clearSession();
                void this.router.navigateByUrl('/customer/login');
              } else {
                this.errorMessage.set(responseMessage(error));
              }
              return of(null);
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((items) => {
        this.loading.set(false);
        if (items === null) {
          return;
        }

        this.items.set(items);
        this.unavailableImageIds.set(new Set());
        if (this.selectedCategoryId() === null) {
          this.categories.set(categoriesFrom(items));
        }
      });

    this.categorySelection.next(null);
  }

  protected selectCategory(categoryId: number | null): void {
    if (this.selectedCategoryId() === categoryId) {
      return;
    }

    this.selectedCategoryId.set(categoryId);
    this.categorySelection.next(categoryId);
  }

  protected retry(): void {
    this.categorySelection.next(this.selectedCategoryId());
  }

  protected addToCart(item: CustomerMenuItem): void {
    if (!item.isAvailable || !item.isActive) {
      return;
    }

    if (!this.cart.addItem(item)) return;
    void this.router.navigateByUrl('/customer/cart');
  }

  protected markImageUnavailable(itemId: number): void {
    this.unavailableImageIds.update((ids) => new Set(ids).add(itemId));
  }

  protected logout(): void {
    this.auth.logout().subscribe({
      next: () => void this.router.navigateByUrl('/customer/login'),
      error: () => void this.router.navigateByUrl('/customer/login'),
    });
  }

  private loadItems(categoryId: number | null): Observable<CustomerMenuItem[]> {
    return this.menuService.getMenuItems(categoryId);
  }
}
