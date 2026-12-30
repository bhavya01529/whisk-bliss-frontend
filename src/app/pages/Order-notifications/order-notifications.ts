// ⭐ ADDED: this whole file is new
import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, ElementRef, OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { EMPTY, catchError, exhaustMap, throwError, timer } from 'rxjs';
import { OrderNotification, OrdersService } from '../../services/orders-service';
import { StaffAuthService } from '../../services/staff-auth.service';

const POLL_MS = 10_000;
const TOAST_MS = 8_000;

interface ReadState {
  readUpTo: number; // Every order id up to this one is read.
  readIds: number[]; // Newer orders that were read one by one.
}

@Component({
  selector: 'app-order-notifications',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './order-notifications.html',
  styleUrl: './order-notifications.scss',
  host: {
    '(document:click)': 'closeOnOutsideClick($event)',
    '(document:keydown.escape)': 'open.set(false)',
  },
})
export class OrderNotifications implements OnInit {
  readonly ordersUrl = input.required<string>();

  private readonly ordersService = inject(OrdersService);
  private readonly auth = inject(StaffAuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly storageKey = `orderNotifications:${this.auth.getCurrentStaff()?.id ?? 'unknown'}`;

  private readonly readState = signal<ReadState | null>(this.loadReadState());
  private readonly seenIds = new Set<number>();
  private firstLoad = true;
  private toastTimer?: ReturnType<typeof setTimeout>;

  protected readonly open = signal(false);
  protected readonly notifications = signal<OrderNotification[]>([]);
  protected readonly toast = signal<OrderNotification[]>([]);
  protected readonly unread = computed(() => this.notifications().filter((item) => this.isUnread(item)));
  protected readonly badge = computed(() => (this.unread().length >= 50 ? '50+' : String(this.unread().length)));

  ngOnInit(): void {
    timer(0, POLL_MS)
      .pipe(
        exhaustMap(() =>
          this.ordersService.getOrderNotifications().pipe(
            // Stop when the session is no longer allowed; retry after other errors.
            catchError((error: unknown) =>
              error instanceof HttpErrorResponse && (error.status === 401 || error.status === 403)
                ? throwError(() => error)
                : EMPTY,
            ),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({ next: (items) => this.receive(items), error: () => this.toast.set([]) });
    this.destroyRef.onDestroy(() => clearTimeout(this.toastTimer));
  }

  protected isUnread(item: OrderNotification): boolean {
    const state = this.readState();
    return !!state && item.orderId > state.readUpTo && !state.readIds.includes(item.orderId);
  }

  protected toggle(): void {
    this.toast.set([]);
    this.open.update((value) => !value);
  }

  protected markRead(item: OrderNotification): void {
    const state = this.loadReadState() ?? { readUpTo: 0, readIds: [] };
    this.saveReadState({ ...state, readIds: [...new Set([...state.readIds, item.orderId])] });
  }

  protected markAllRead(): void {
    const newest = Math.max(0, ...this.notifications().map((item) => item.orderId));
    this.saveReadState({ readUpTo: newest, readIds: [] });
  }

  protected openOrder(item: OrderNotification): void {
    this.markRead(item);
    this.open.set(false);
    this.toast.set([]);
    if (this.router.url === this.ordersUrl()) {
      this.ordersService.notificationOpened$.next();
    } else {
      void this.router.navigateByUrl(this.ordersUrl());
    }
  }

  protected closeOnOutsideClick(event: Event): void {
    if (!event.composedPath().includes(this.element.nativeElement)) this.open.set(false);
  }

  private receive(items: OrderNotification[]): void {
    // Orders that existed before this browser first used the bell start as read.
    const state = this.loadReadState() ?? {
      readUpTo: Math.max(0, ...items.map((item) => item.orderId)),
      readIds: [],
    };
    this.saveReadState(state); // Also picks up "read" changes made in another tab.
    this.notifications.set(items);

    const arrived = items.filter((item) => !this.seenIds.has(item.orderId) && this.isUnread(item));
    items.forEach((item) => this.seenIds.add(item.orderId));

    if (!this.firstLoad && arrived.length > 0) {
      this.toast.set(arrived);
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => this.toast.set([]), TOAST_MS);
    }
    this.firstLoad = false;
  }

  private loadReadState(): ReadState | null {
    try {
      const value = JSON.parse(localStorage.getItem(this.storageKey) ?? 'null') as ReadState | null;
      return value && typeof value.readUpTo === 'number' && Array.isArray(value.readIds) ? value : null;
    } catch {
      return this.readState?.() ?? null;
    }
  }

  private saveReadState(state: ReadState): void {
    this.readState.set(state);
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(state));
    } catch {
      // Storage is unavailable: read state lasts until the page is closed.
    }
  }
}