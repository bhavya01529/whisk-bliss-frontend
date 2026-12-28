import { computed, Injectable, signal } from '@angular/core';
import type { CustomerMenuItem } from './customer-menu.service';

export interface CustomerCartItem {
  product: CustomerMenuItem;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CustomerCartService {
  private readonly itemsState = signal<CustomerCartItem[]>([]);

  readonly items = this.itemsState.asReadonly();
  readonly subtotal = computed(
    () =>
      this.itemsState().reduce(
        (totalInPaise, item) =>
          totalInPaise + Math.round(item.product.basePrice * 100) * item.quantity,
        0,
      ) / 100,
  );
  readonly tax = computed(() => {
    const taxNumeratorInPaise = Math.round(this.subtotal() * 100) * 18;
    const wholePaise = Math.floor(taxNumeratorInPaise / 100);
    const remainder = taxNumeratorInPaise % 100;
    const roundUp = remainder > 50 || (remainder === 50 && wholePaise % 2 !== 0);

    return (wholePaise + (roundUp ? 1 : 0)) / 100;
  });
  readonly total = computed(() => this.subtotal() + this.tax());

  addItem(product: CustomerMenuItem): boolean {
    if (!product.isAvailable || !product.isActive) return false;

    this.itemsState.update((items) => {
      const existing = items.find((item) => item.product.id === product.id);
      if (existing) {
        return items.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }

      return [...items, { product, quantity: 1 }];
    });
    return true;
  }

  increaseQuantity(productId: number): void {
    this.itemsState.update((items) =>
      items.map((item) =>
        item.product.id === productId && item.product.isAvailable && item.product.isActive
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      ),
    );
  }

  refreshFromCatalog(catalog: CustomerMenuItem[]): void {
    const latestById = new Map(catalog.map((product) => [product.id, product]));
    this.itemsState.update((items) => items.map((item) => ({
      ...item,
      product: latestById.get(item.product.id) ?? {
        ...item.product,
        isAvailable: false,
        isActive: false,
      },
    })));
  }

  decreaseQuantity(productId: number): void {
    this.itemsState.update((items) =>
      items.map((item) =>
        item.product.id === productId && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item,
      ),
    );
  }

  removeItem(productId: number): void {
    this.itemsState.update((items) => items.filter((item) => item.product.id !== productId));
  }

  clear(): void {
    this.itemsState.set([]);
  }
}
