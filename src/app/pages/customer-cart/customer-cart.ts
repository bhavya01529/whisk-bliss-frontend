import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CustomerAuthService } from '../../services/customer-auth.service';
import { CustomerCartService } from '../../services/customer-cart.service';
import { CustomerOrdersService } from '../../services/customer-orders.service';
import { CustomerMenuService } from '../../services/customer-menu.service';
import type { CustomerProfile } from '../../services/customer-auth.service';

function orderErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const body: unknown = error.error;
    if (typeof body === 'string' && body.trim()) {
      return body;
    }

    if (typeof body === 'object' && body !== null && 'message' in body) {
      const message = (body as { message?: unknown }).message;
      if (typeof message === 'string') {
        return message;
      }
    }
  }

  return 'We could not place your order. Please try again.';
}

@Component({
  selector: 'app-customer-cart',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './customer-cart.html',
  styleUrl: './customer-cart.scss',
})
export class CustomerCartPage implements OnInit {
  private readonly auth = inject(CustomerAuthService);
  private readonly cart = inject(CustomerCartService);
  private readonly orders = inject(CustomerOrdersService);
  private readonly menu = inject(CustomerMenuService);
  private readonly router = inject(Router);

  protected readonly cartItems = this.cart.items;
  protected readonly subtotal = this.cart.subtotal;
  protected readonly tax = this.cart.tax;
  protected readonly total = this.cart.total;
  protected readonly profileLoading = signal(true);
  protected readonly profileError = signal('');
  protected readonly orderError = signal('');
  protected readonly submitting = signal(false);
  protected readonly catalogLoading = signal(true);
  protected readonly catalogError = signal('');
  protected readonly hasUnavailableProducts = computed(() =>
    this.cartItems().some(({ product }) => !product.isAvailable || !product.isActive),
  );

  protected readonly form = new FormGroup({
    fullName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)],
    }),
    mobileNumber: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(6),
        Validators.maxLength(30),
        Validators.pattern(/^[+0-9][0-9\s()-]{4,28}[0-9]$/),
      ],
    }),
    emailAddress: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(254)],
    }),
    deliveryAddress: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(300),
        Validators.pattern(/\S/),
      ],
    }),
    city: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(100),
        Validators.pattern(/\S/),
      ],
    }),
    state: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(100),
        Validators.pattern(/\S/),
      ],
    }),
    pinCode: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^\d{6}$/)],
    }),
    deliveryInstructions: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(500)],
    }),
  });

  private profile: CustomerProfile | null = null;

  ngOnInit(): void {
    if (this.cartItems().length > 0) {
      this.menu.getMenuItems().subscribe({
        next: (products) => {
          this.cart.refreshFromCatalog(products);
          this.catalogLoading.set(false);
        },
        error: (error: unknown) => {
          if (error instanceof HttpErrorResponse && error.status === 401) {
            this.auth.clearSession();
            void this.router.navigateByUrl('/customer/login');
            return;
          }
          this.catalogError.set('We could not refresh product availability. Try again before checkout.');
          this.catalogLoading.set(false);
        },
      });
    } else {
      this.catalogLoading.set(false);
    }

    if (this.cartItems().length === 0) {
      this.profileLoading.set(false);
      return;
    }

    this.auth.getCurrentCustomer().subscribe({
      next: (profile) => {
        this.profile = profile;
        this.form.patchValue({
          fullName: profile.name,
          mobileNumber: profile.phoneNo ?? '',
          emailAddress: profile.email ?? '',
        });
        this.profileLoading.set(false);
      },
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.auth.clearSession();
          void this.router.navigateByUrl('/customer/login');
          return;
        }

        this.profileError.set('We could not load your customer details. Please try again.');
        this.profileLoading.set(false);
      },
    });
  }

  protected fieldInvalid(field: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[field];
    return control.touched && control.invalid;
  }

  protected increaseQuantity(productId: number): void {
    this.cart.increaseQuantity(productId);
  }

  protected decreaseQuantity(productId: number): void {
    this.cart.decreaseQuantity(productId);
  }

  protected removeItem(productId: number): void {
    this.cart.removeItem(productId);
  }

  protected placeOrder(): void {
    this.orderError.set('');
    this.form.markAllAsTouched();

    if (this.catalogLoading() || this.catalogError()) {
      this.orderError.set(this.catalogError() || 'Checking current product availability…');
      return;
    }
    if (this.hasUnavailableProducts()) {
      this.orderError.set('Remove currently unavailable products from your cart before checkout.');
      return;
    }

    if (this.form.invalid || !this.profile || this.cartItems().length === 0 || this.submitting()) {
      return;
    }

    const values = this.form.getRawValue();
    const deliveryAddress = [
      values.deliveryAddress.trim(),
      values.city.trim(),
      `${values.state.trim()} ${values.pinCode.trim()}`,
    ].join(', ');

    this.submitting.set(true);
    this.orders
      .createOrder({
        customerId: this.profile.id,
        pickupTime: null,
        fulfillmentType: 'Delivery',
        deliveryAddress,
        deliveryInstructions: values.deliveryInstructions.trim() || null,
        notes: null,
        items: this.cartItems().map(({ product, quantity }) => ({
          menuItemId: product.id,
          itemName: product.name,
          unitPrice: product.basePrice,
          quantity,
          specialInstructions: null,
          options: [],
        })),
      })
      .subscribe({
        next: (order) => {
          this.cart.clear();
          this.submitting.set(false);
          void this.router.navigateByUrl('/customer/order-confirmation', {
            state: { order },
          });
        },
        error: (error: unknown) => {
          if (error instanceof HttpErrorResponse && error.status === 401) {
            this.auth.clearSession();
            void this.router.navigateByUrl('/customer/login');
            return;
          }

          this.orderError.set(orderErrorMessage(error));
          this.submitting.set(false);
          if (error instanceof HttpErrorResponse && error.status === 409) {
            this.menu.getMenuItems().subscribe({
              next: (products) => this.cart.refreshFromCatalog(products),
            });
          }
        },
      });
  }
}
