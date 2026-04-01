import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="bg-[#0a0a0a] min-h-screen">
      <div class="border-b border-white/5 bg-[#0d0d0d]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold text-white mb-0.5">Votre panier</h1>
            <p class="text-gray-500 text-sm">Vérifiez vos packs avant le checkout.</p>
          </div>
          <a routerLink="/dashboard"
            class="inline-flex items-center gap-2 rounded-xl border border-white/8 px-4 py-2 text-sm font-medium text-gray-400 transition hover:border-white/15 hover:text-white">
            Mes commandes
          </a>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        @if (cart.loading()) {
          <div class="flex min-h-[320px] items-center justify-center">
            <div class="h-10 w-10 animate-spin rounded-full border-4 border-white/5 border-t-red-500"></div>
          </div>
        } @else if (cart.items().length === 0) {
          <div class="rounded-2xl border border-white/8 bg-[#141414] p-12 text-center">
            <h2 class="mb-2 text-xl font-semibold text-white">Panier vide</h2>
            <p class="mb-6 text-gray-500 text-sm">Ajoutez des packs pour préparer votre commande.</p>
            <div class="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a routerLink="/products" class="inline-flex rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-500">
                Parcourir le catalogue
              </a>
              <a routerLink="/dashboard" class="inline-flex rounded-xl border border-white/8 px-6 py-3 text-sm font-semibold text-gray-300 transition hover:border-white/15 hover:text-white">
                Mes commandes
              </a>
            </div>
          </div>
        } @else {
          <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div class="space-y-3">
              @for (item of cart.items(); track item.product.id) {
                <div class="grid gap-4 rounded-2xl border border-white/8 bg-[#141414] p-4 sm:grid-cols-[100px_minmax(0,1fr)_auto] sm:items-center">
                  <a [routerLink]="['/products', item.product.id]" class="overflow-hidden rounded-xl border border-white/8 bg-[#0d0d0d]">
                    @if (item.product.previewUrl) {
                      <img [src]="item.product.previewUrl" [alt]="item.product.titre" class="h-24 w-full object-cover"/>
                    } @else {
                      <div class="flex h-24 w-full items-center justify-center text-gray-600">
                        <svg class="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
                        </svg>
                      </div>
                    }
                  </a>
                  <div class="min-w-0">
                    <div class="mb-2 flex flex-wrap gap-1.5">
                      <span class="rounded-full bg-red-500/10 px-2 py-0.5 text-[11px] text-red-300">{{ item.product.genre?.label || 'Genre' }}</span>
                      <span class="rounded-full bg-white/5 px-2 py-0.5 text-[11px] text-gray-400">{{ item.product.categorie?.label || 'Catégorie' }}</span>
                    </div>
                    <a [routerLink]="['/products', item.product.id]" class="block truncate font-semibold text-white hover:text-red-300 transition-colors">
                      {{ item.product.titre }}
                    </a>
                    <p class="mt-0.5 text-xs text-gray-500">par {{ item.product.seller?.nom || 'Vendeur inconnu' }}</p>
                  </div>
                  <div class="flex items-center gap-3 sm:flex-col sm:items-end">
                    <div class="text-right">
                      <p class="text-[10px] uppercase tracking-widest text-gray-500 mb-0.5">Prix</p>
                      <p class="text-base font-bold text-white">{{ formatPrice(item.product.prix) }}</p>
                    </div>
                    <button type="button" (click)="removeItem(item.product.id)"
                      class="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-300 transition hover:bg-red-500/20 hover:text-red-200">
                      Retirer
                    </button>
                  </div>
                </div>
              }
            </div>

            <aside class="rounded-2xl border border-white/8 bg-[#141414] p-5 h-fit sticky top-24">
              <div class="mb-4 flex items-center justify-between">
                <p class="text-xs uppercase tracking-widest text-gray-500">Résumé</p>
                <button type="button" (click)="clearCart()" class="text-xs text-gray-500 hover:text-white transition-colors">Vider</button>
              </div>
              <div class="space-y-2.5 border-b border-white/5 pb-4">
                <div class="flex items-center justify-between text-sm text-gray-400">
                  <span>Articles</span><span>{{ cart.itemCount() }}</span>
                </div>
                <div class="flex items-center justify-between text-sm text-gray-400">
                  <span>Sous-total</span><span>{{ formatPrice(cart.subtotal()) }}</span>
                </div>
                <div class="flex items-center justify-between text-sm text-gray-400">
                  <span>Frais</span><span>0 XOF</span>
                </div>
              </div>
              <div class="flex items-center justify-between py-4">
                <span class="text-sm font-medium text-white">Total</span>
                <span class="text-lg font-bold text-white">{{ formatPrice(cart.subtotal()) }}</span>
              </div>
              <a routerLink="/checkout" class="inline-flex w-full items-center justify-center rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-500">
                Passer au checkout
              </a>
              <a routerLink="/dashboard" class="mt-2.5 inline-flex w-full items-center justify-center rounded-xl border border-white/8 px-5 py-3 text-sm font-medium text-gray-300 transition hover:border-white/15 hover:text-white">
                Mes commandes
              </a>
            </aside>
          </div>
        }
      </div>
    </div>
  `
})
export class CartComponent {
  readonly cart = inject(CartService);
  readonly summaryCount = computed(() => this.cart.itemCount());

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
}
