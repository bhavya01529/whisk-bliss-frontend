import { TestBed } from '@angular/core/testing';
import { CustomerCartService } from './customer-cart.service';
import { CustomerMenuItem } from './customer-menu.service';

const product = (id: number, basePrice: number): CustomerMenuItem => ({
  id,
  categoryId: 1,
  categoryName: 'Treats',
  name: `Product ${id}`,
  description: null,
  basePrice,
  imageUrl: null,
  isAvailable: true,
  isActive: true,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: null,
});

describe('CustomerCartService', () => {
  let cart: CustomerCartService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CustomerCartService],
    });
    cart = TestBed.inject(CustomerCartService);
  });

  it('combines repeat products and keeps different products separate', () => {
    cart.addItem(product(1, 100));
    cart.addItem(product(1, 100));
    cart.addItem(product(2, 50));

    expect(cart.items().map(({ product: item, quantity }) => [item.id, quantity])).toEqual([
      [1, 2],
      [2, 1],
    ]);
  });

  it('keeps quantity at one when decreased and removes items explicitly', () => {
    cart.addItem(product(1, 100));
    cart.decreaseQuantity(1);

    expect(cart.items()[0].quantity).toBe(1);

    cart.removeItem(1);
    expect(cart.items()).toEqual([]);
  });

  it('calculates subtotal, tax and total and clears the cart', () => {
    cart.addItem(product(1, 100));
    cart.increaseQuantity(1);

    expect(cart.subtotal()).toBe(200);
    expect(cart.tax()).toBe(36);
    expect(cart.total()).toBe(236);

    cart.clear();
    expect(cart.total()).toBe(0);
  });
});
