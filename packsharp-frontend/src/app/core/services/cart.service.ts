import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { Order, OrderApiResponse, mapOrderResponse } from '../models/order.model';
import { AddToCartRequest, CartItem, CartItemApiResponse, mapCartItemResponse } from '../models/cart.model';
import { Product } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  private readonly itemsState = signal<CartItem[]>([]);
  readonly loading = signal(false);
  readonly checkoutLoading = signal(false);

  readonly items = this.itemsState.asReadonly();
  readonly itemCount = computed(() => this.itemsState().length);
  readonly subtotal = computed(() => this.itemsState().reduce((sum, item) => sum + item.product.prix, 0));

  constructor() {
    effect(() => {
      if (this.auth.isLoggedIn()) {
        this.fetchCart().subscribe({
          error: () => this.itemsState.set([]),
        });
      } else {
        this.itemsState.set([]);
      }
    });
  }

  fetchCart(): Observable<CartItem[]> {
    this.loading.set(true);
    return this.http
      .get<CartItemApiResponse[]>(`${environment.apiUrl}/cart`)
      .pipe(
        map((items) => items.map((item) => mapCartItemResponse(item, environment.apiUrl))),
        tap({
          next: (items) => {
            this.itemsState.set(items);
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        })
      );
  }

  add(product: Product): Observable<CartItem> {
    const payload: AddToCartRequest = { productId: product.id };
    return this.http
      .post<CartItemApiResponse>(`${environment.apiUrl}/cart/items`, payload)
      .pipe(
        map((item) => mapCartItemResponse(item, environment.apiUrl)),
        tap((item) => {
          const items = this.itemsState().filter((existing) => existing.product.id !== item.product.id);
          this.itemsState.set([item, ...items]);
        })
      );
  }

  remove(productId: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/cart/items/${productId}`).pipe(
      tap(() => {
        this.itemsState.set(this.itemsState().filter((item) => item.product.id !== productId));
      })
    );
  }

  clear(): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/cart`).pipe(
      tap(() => this.itemsState.set([]))
    );
  }

  checkout(): Observable<Order[]> {
    this.checkoutLoading.set(true);
    return this.http
      .post<OrderApiResponse[]>(`${environment.apiUrl}/cart/checkout`, {})
      .pipe(
        map((orders) => orders.map((order) => mapOrderResponse(order))),
        tap({
          next: () => {
            this.itemsState.set([]);
            this.checkoutLoading.set(false);
          },
          error: () => this.checkoutLoading.set(false),
        })
      );
  }

  contains(productId: number): boolean {
    return this.itemsState().some((item) => item.product.id === productId);
  }
}
