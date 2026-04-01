import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="fixed inset-x-0 top-0 z-50 bg-[#0d0d0d]/95 backdrop-blur-md border-b border-white/5">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16 gap-4">

          <!-- Left: Logo + nav links -->
          <div class="flex items-center gap-6 min-w-0">
            <a routerLink="/" class="flex items-center gap-2 flex-shrink-0">
              <div class="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
                <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
                </svg>
              </div>
              <span class="text-base font-extrabold text-white tracking-tight">Pack<span class="text-red-500">Sharp</span></span>
            </a>

            <div class="hidden md:flex items-center gap-1">
              <a routerLink="/products"
                class="text-gray-400 hover:text-white text-sm font-medium px-3 py-2 rounded-lg hover:bg-white/5 transition-colors">
                Catalogue
              </a>
              <a routerLink="/products" [queryParams]="{category: 'SAMPLE_PACK'}"
                class="text-gray-400 hover:text-white text-sm font-medium px-3 py-2 rounded-lg hover:bg-white/5 transition-colors">
                Sample Packs
              </a>
              <a routerLink="/products" [queryParams]="{category: 'VST_PRESET'}"
                class="text-gray-400 hover:text-white text-sm font-medium px-3 py-2 rounded-lg hover:bg-white/5 transition-colors">
                Presets VST
              </a>
            </div>
          </div>

          <!-- Center: Search bar (desktop) -->
          <div class="hidden lg:flex flex-1 max-w-sm">
            <a routerLink="/products" class="w-full flex items-center gap-2 bg-white/5 hover:bg-white/8 border border-white/8 hover:border-white/15 rounded-xl px-3 py-2 text-sm text-gray-500 transition-colors cursor-pointer group">
              <svg class="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z"/>
              </svg>
              <span class="group-hover:text-gray-400 transition-colors">Rechercher un pack…</span>
            </a>
          </div>

          <!-- Right: actions -->
          <div class="flex items-center gap-2 flex-shrink-0">
            <!-- Cart -->
            <div class="relative" (click)="$event.stopPropagation()">
              <button type="button" (click)="toggleCartBanner()"
                class="relative flex h-11 items-center gap-2 rounded-2xl border border-white/8 bg-white/5 px-3 text-gray-300 transition-colors hover:border-white/15 hover:bg-white/8 hover:text-white">
                <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.03]">
                  <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m1.6 8L5.4 5M7 13l-1 5h12m-8 0a1 1 0 100 2 1 1 0 000-2zm8 0a1 1 0 100 2 1 1 0 000-2z"/>
                  </svg>
                </span>
                <svg class="h-4 w-4 text-gray-500 transition-transform" [class.rotate-180]="cartBannerOpen()" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/>
                </svg>
                @if (cart.itemCount() > 0) {
                  <span class="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                    {{ cart.itemCount() }}
                  </span>
                }
              </button>

              @if (cartBannerOpen()) {
                <div class="absolute right-0 mt-3 w-[min(92vw,430px)] overflow-hidden rounded-[28px] border border-white/8 bg-[#141414] shadow-2xl shadow-black/70">
                  @if (cart.loading()) {
                    <div class="flex min-h-[260px] items-center justify-center">
                      <div class="flex flex-col items-center gap-4">
                        <div class="h-10 w-10 animate-spin rounded-full border-4 border-white/5 border-t-red-500"></div>
                        <p class="text-sm text-gray-500">Chargement du panier...</p>
                      </div>
                    </div>
                  } @else if (!auth.isLoggedIn()) {
                    <div class="px-8 py-10 text-center">
                      <div class="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-white/[0.03] text-white/20">
                        <svg class="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" d="M16 7a4 4 0 10-8 0v1H6a1 1 0 00-1 1v9a2 2 0 002 2h10a2 2 0 002-2V9a1 1 0 00-1-1h-2V7z"/>
                        </svg>
                      </div>
                      <h3 class="mb-2 text-2xl font-semibold text-white">Votre panier vous attend</h3>
                      <p class="mx-auto mb-6 max-w-xs text-sm leading-relaxed text-gray-500">
                        Connectez-vous pour retrouver vos packs et finaliser votre commande.
                      </p>
                      <a routerLink="/auth/login" (click)="closeCartBanner()"
                        class="inline-flex items-center justify-center rounded-2xl bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-500">
                        Se connecter
                      </a>
                    </div>
                  } @else if (cart.itemCount() === 0) {
                    <div class="px-8 py-10 text-center">
                      <div class="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-white/[0.03] text-white/10">
                        <svg class="h-14 w-14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" d="M16 7a4 4 0 10-8 0v1H6a1 1 0 00-1 1v9a2 2 0 002 2h10a2 2 0 002-2V9a1 1 0 00-1-1h-2V7z"/>
                        </svg>
                      </div>
                      <h3 class="mb-2 text-2xl font-semibold text-white">Votre panier est vide</h3>
                      <p class="mx-auto mb-6 max-w-xs text-sm leading-relaxed text-gray-500">
                        Quand vous ajouterez un pack, il apparaîtra ici.
                      </p>
                      <div class="flex flex-col gap-3 sm:flex-row sm:justify-center">
                        <a routerLink="/products" (click)="closeCartBanner()"
                          class="inline-flex items-center justify-center rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-500">
                          Parcourir
                        </a>
                        <a routerLink="/cart" (click)="closeCartBanner()"
                          class="inline-flex items-center justify-center rounded-2xl border border-white/8 px-5 py-3 text-sm font-semibold text-gray-300 transition hover:border-white/15 hover:text-white">
                          Voir plus
                        </a>
                      </div>
                    </div>
                  } @else {
                    <div class="border-b border-white/5 px-5 py-4">
                      <div class="flex items-center justify-between gap-4">
                        <div>
                          <p class="text-xs uppercase tracking-[0.24em] text-gray-500">Mini panier</p>
                          <h3 class="mt-1 text-lg font-semibold text-white">{{ cart.itemCount() }} article{{ cart.itemCount() > 1 ? 's' : '' }}</h3>
                        </div>
                        <button type="button" (click)="clearCart()"
                          class="rounded-full border border-white/8 px-3 py-1 text-xs font-medium text-gray-400 transition hover:border-white/15 hover:text-white">
                          Vider
                        </button>
                      </div>
                    </div>

                    <div class="max-h-[340px] overflow-y-auto px-4 py-4">
                      <div class="space-y-3">
                        @for (item of previewCartItems(); track item.id) {
                          <div class="grid grid-cols-[64px_minmax(0,1fr)_auto] gap-3 rounded-2xl border border-white/8 bg-[#191919] p-3">
                            <a [routerLink]="['/products', item.product.id]" (click)="closeCartBanner()"
                              class="overflow-hidden rounded-xl border border-white/8 bg-[#101010]">
                              @if (item.product.previewUrl) {
                                <img [src]="item.product.previewUrl" [alt]="item.product.titre" class="h-16 w-full object-cover"/>
                              } @else {
                                <div class="flex h-16 w-full items-center justify-center text-white/15">
                                  <svg class="h-7 w-7" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
                                  </svg>
                                </div>
                              }
                            </a>
                            <div class="min-w-0">
                              <a [routerLink]="['/products', item.product.id]" (click)="closeCartBanner()"
                                class="block truncate text-sm font-semibold text-white transition-colors hover:text-red-300">
                                {{ item.product.titre }}
                              </a>
                              <p class="mt-1 truncate text-xs text-gray-500">{{ item.product.seller?.nom || 'Vendeur inconnu' }}</p>
                              <p class="mt-1 text-sm font-semibold text-white">{{ formatPrice(item.product.prix) }}</p>
                            </div>
                            <button type="button" (click)="removeItem(item.product.id)"
                              class="self-start rounded-full border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-[11px] font-medium text-red-300 transition hover:bg-red-500/20">
                              Retirer
                            </button>
                          </div>
                        }
                      </div>
                    </div>

                    <div class="border-t border-white/5 px-5 py-4">
                      <div class="mb-4 flex items-center justify-between">
                        <span class="text-sm text-gray-500">Sous-total</span>
                        <span class="text-xl font-semibold text-white">{{ formatPrice(cart.subtotal()) }}</span>
                      </div>
                      <div class="grid gap-2 sm:grid-cols-2">
                        <a routerLink="/cart" (click)="closeCartBanner()"
                          class="inline-flex items-center justify-center rounded-2xl border border-white/8 px-5 py-3 text-sm font-semibold text-gray-300 transition hover:border-white/15 hover:text-white">
                          Voir plus
                        </a>
                        <a routerLink="/checkout" (click)="closeCartBanner()"
                          class="inline-flex items-center justify-center rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-500">
                          Checkout
                        </a>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>

            @if (auth.isLoggedIn()) {
              <!-- Logged in: avatar dropdown -->
              <div class="relative" (click)="$event.stopPropagation()">
                <button type="button" (click)="toggleMenu()"
                  class="flex items-center gap-2 rounded-xl border border-white/8 hover:border-white/15 bg-white/5 hover:bg-white/8 pl-1.5 pr-3 py-1.5 transition-colors">
                  <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-red-600 text-white text-xs font-bold">
                    {{ (auth.currentUser()?.nom || 'U').charAt(0).toUpperCase() }}
                  </span>
                  <span class="hidden sm:block text-sm text-gray-300 font-medium max-w-[100px] truncate">
                    {{ auth.currentUser()?.nom || 'Profil' }}
                  </span>
                  <svg class="h-3.5 w-3.5 text-gray-500 transition-transform" [class.rotate-180]="menuOpen()" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/>
                  </svg>
                </button>

                @if (menuOpen()) {
                  <div class="absolute right-0 mt-2 w-56 rounded-2xl border border-white/8 bg-[#141414] shadow-2xl shadow-black/60 overflow-hidden">
                    <div class="px-4 py-3 border-b border-white/5">
                      <div class="text-sm font-semibold text-white truncate">{{ auth.currentUser()?.nom }}</div>
                      <div class="text-xs text-gray-500 truncate">{{ auth.currentUser()?.role | lowercase }}</div>
                    </div>

                    <div class="p-1.5 space-y-0.5">
                      <a routerLink="/account" (click)="closeMenu()"
                        class="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                        </svg>
                        Mes infos
                      </a>
                      <a routerLink="/dashboard" (click)="closeMenu()"
                        class="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                        </svg>
                        Mes commandes
                      </a>
                      <a routerLink="/cart" (click)="closeMenu()"
                        class="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m1.6 8L5.4 5M7 13l-1 5h12m-8 0a1 1 0 100 2 1 1 0 000-2zm8 0a1 1 0 100 2 1 1 0 000-2z"/>
                        </svg>
                        Mon panier
                      </a>

                      @if (auth.isSeller()) {
                        <div class="my-1 border-t border-white/5"></div>
                        <a routerLink="/seller/dashboard" (click)="closeMenu()"
                          class="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
                          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
                          </svg>
                          Gérer mes produits
                        </a>
                        <a routerLink="/seller/sales" (click)="closeMenu()"
                          class="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
                          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                          </svg>
                          Mes ventes
                        </a>
                      }

                      @if (auth.isAdmin()) {
                        <div class="my-1 border-t border-white/5"></div>
                        <a routerLink="/admin" (click)="closeMenu()"
                          class="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
                          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                          </svg>
                          Administration
                        </a>
                      }
                    </div>

                    <div class="border-t border-white/5 p-1.5">
                      <button (click)="closeMenu(); auth.logout()"
                        class="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors">
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                        </svg>
                        Déconnexion
                      </button>
                    </div>
                  </div>
                }
              </div>
            } @else {
              <a routerLink="/auth/login"
                class="text-sm text-gray-400 hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 transition-colors">
                Connexion
              </a>
              <a routerLink="/auth/register"
                class="bg-red-600 hover:bg-red-500 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors">
                S'inscrire
              </a>
            }
          </div>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {
  auth = inject(AuthService);
  cart = inject(CartService);
  menuOpen = signal(false);
  cartBannerOpen = signal(false);
  previewCartItems = computed(() => this.cart.items().slice(0, 3));

  toggleMenu(): void {
    this.cartBannerOpen.set(false);
    this.menuOpen.update(v => !v);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  toggleCartBanner(): void {
    this.menuOpen.set(false);
    if (!this.cartBannerOpen()) {
      this.cart.fetchCart().subscribe({ error: () => void 0 });
    }
    this.cartBannerOpen.update((open) => !open);
  }

  closeCartBanner(): void {
    this.cartBannerOpen.set(false);
  }

  removeItem(productId: number): void {
    this.cart.remove(productId).subscribe();
  }

  clearCart(): void {
    this.cart.clear().subscribe();
  }

  formatPrice(price: number): string {
    if (!Number.isFinite(price) || price <= 0) {
      return 'Prix indisponible';
    }

    return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(price)} XOF`;
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.closeMenu();
    this.closeCartBanner();
  }
}
