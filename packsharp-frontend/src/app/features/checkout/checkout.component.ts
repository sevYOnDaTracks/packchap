import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="bg-[#0a0a0a] min-h-screen">
      <div class="border-b border-white/5 bg-[#0d0d0d]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 class="text-2xl font-bold text-white mb-0.5">Paiement</h1>
          <p class="text-gray-500 text-sm">Confirmez votre commande avant validation.</p>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        @if (cart.loading()) {
          <div class="flex min-h-[320px] items-center justify-center">
            <div class="h-10 w-10 animate-spin rounded-full border-4 border-white/5 border-t-red-500"></div>
          </div>
        } @else if (cart.items().length === 0) {
          <div class="rounded-2xl border border-white/8 bg-[#141414] p-12 text-center">
            <h2 class="mb-2 text-xl font-semibold text-white">Aucun article à payer</h2>
            <p class="mb-6 text-gray-500 text-sm">Ajoutez des produits au panier pour accéder au checkout.</p>
            <a routerLink="/products" class="inline-flex rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-500">
              Retour au catalogue
            </a>
          </div>
        } @else {
          <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div class="space-y-4">
              <div class="rounded-2xl border border-white/8 bg-[#141414] p-5">
                <p class="mb-4 text-[10px] uppercase tracking-widest text-gray-500">Résumé de commande</p>
                <div class="space-y-3">
                  @for (item of cart.items(); track item.product.id) {
                    <div class="flex items-center justify-between gap-4 rounded-xl border border-white/5 bg-[#0d0d0d] p-3.5">
                      <div class="min-w-0">
                        <p class="truncate font-medium text-white text-sm">{{ item.product.titre }}</p>
                        <p class="text-xs text-gray-500">{{ item.product.genre?.label || 'Genre' }} · {{ item.product.categorie?.label || 'Catégorie' }}</p>
                      </div>
                      <span class="whitespace-nowrap font-bold text-white text-sm">{{ formatPrice(item.product.prix) }}</span>
                    </div>
                  }
                </div>
              </div>
              <div class="rounded-2xl border border-white/8 bg-[#141414] p-5">
                <p class="mb-3 text-[10px] uppercase tracking-widest text-gray-500">Livraison digitale</p>
                <p class="text-sm text-gray-400">Accès instantané après validation. Vos liens seront disponibles dans <span class="font-medium text-white">Mes commandes</span>.</p>
              </div>
            </div>

            <aside class="rounded-2xl border border-white/8 bg-[#141414] p-5 h-fit sticky top-24">
              <div class="space-y-2.5 border-b border-white/5 pb-4">
                <div class="flex items-center justify-between text-sm text-gray-400"><span>Articles</span><span>{{ cart.itemCount() }}</span></div>
                <div class="flex items-center justify-between text-sm text-gray-400"><span>Sous-total</span><span>{{ formatPrice(cart.subtotal()) }}</span></div>
                <div class="flex items-center justify-between text-sm text-gray-400"><span>Frais</span><span>0 XOF</span></div>
              </div>
              <div class="flex items-center justify-between py-4">
                <span class="text-sm font-medium text-white">Montant à payer</span>
                <span class="text-xl font-bold text-white">{{ formatPrice(cart.subtotal()) }}</span>
              </div>
              @if (checkoutError()) {
                <div class="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">{{ checkoutError() }}</div>
              }
              @if (checkoutSuccess()) {
                <div class="mb-4 rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-300">{{ checkoutSuccess() }}</div>
              }
              <button type="button" (click)="completeCheckout()" [disabled]="processing() || cart.loading()"
                class="inline-flex w-full items-center justify-center rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60">
                @if (processing()) {
                  <span class="mr-2 inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                }
                {{ processing() ? 'Validation...' : 'Confirmer et payer' }}
              </button>
              <a routerLink="/cart" class="mt-2.5 inline-flex w-full items-center justify-center rounded-xl border border-white/8 px-5 py-3 text-sm font-medium text-gray-300 transition hover:border-white/15 hover:text-white">
                Retour au panier
              </a>
            </aside>
          </div>
        }
      </div>
    </div>

    @if (showSuccessModal()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" (click)="closeSuccessModal()">
        <div class="w-full max-w-lg rounded-2xl border border-white/8 bg-[#141414] p-8 shadow-2xl" (click)="$event.stopPropagation()">
          <div class="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-500/10 text-green-300">
            <svg class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
          </div>
          <h2 class="mb-2 text-2xl font-bold text-white">Félicitation !</h2>
          <p class="mb-5 text-gray-400 text-sm">
            Votre commande a été validée. {{ successCount() }} article(s) pour
            <span class="font-semibold text-white">{{ formatPrice(lastCheckoutTotal()) }}</span>.
          </p>
          <div class="mb-5 rounded-xl border border-green-500/20 bg-green-500/10 p-3">
            <p class="text-sm text-green-200">Vos achats sont disponibles dans <span class="font-semibold">Mes commandes</span>.</p>
          </div>
          <div class="flex flex-col gap-3 sm:flex-row">
            <button type="button" (click)="goToOrders()"
              class="inline-flex flex-1 items-center justify-center rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-500">
              Voir mes commandes
            </button>
            <button type="button" (click)="closeSuccessModal()"
              class="inline-flex flex-1 items-center justify-center rounded-xl border border-white/8 px-5 py-3 text-sm font-medium text-gray-300 transition hover:border-white/15 hover:text-white">
              Continuer mes achats
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class CheckoutComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  private readonly router = inject(Router);

  processing = signal(false);
  checkoutError = signal('');
  checkoutSuccess = signal('');
  successCount = signal(0);
  showSuccessModal = signal(false);
  lastCheckoutTotal = signal(0);

  orderTotal = computed(() => this.cart.subtotal());

  completeCheckout(): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/auth/login']);
      return;
    }

    if (this.cart.items().length === 0) {
      this.checkoutError.set('Votre panier est vide.');
      return;
    }

    this.lastCheckoutTotal.set(this.cart.subtotal());
    this.processing.set(true);
    this.checkoutError.set('');
    this.checkoutSuccess.set('');

    this.cart.checkout().subscribe({
      next: (orders) => {
        this.successCount.set(orders.length);
        this.checkoutSuccess.set('Commande validee avec succes. Consultez maintenant vos commandes.');
        this.showSuccessModal.set(true);
        this.processing.set(false);
      },
      error: (error) => {
        this.checkoutError.set(error?.error?.message || 'Impossible de valider votre panier pour le moment.');
        this.processing.set(false);
      }
    });
  }

  formatPrice(price: number): string {
    if (!Number.isFinite(price) || price <= 0) {
      return 'Prix indisponible';
    }

    return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(price)} XOF`;
  }

  closeSuccessModal(): void {
    this.showSuccessModal.set(false);
  }

  goToOrders(): void {
    this.showSuccessModal.set(false);
    this.router.navigate(['/dashboard']);
  }
}
