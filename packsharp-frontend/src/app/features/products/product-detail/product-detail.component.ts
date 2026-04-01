import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="bg-[#0a0a0a] min-h-screen">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        @if (loading()) {
          <div class="flex min-h-[420px] items-center justify-center">
            <div class="flex flex-col items-center gap-4">
              <div class="h-10 w-10 animate-spin rounded-full border-4 border-white/5 border-t-red-500"></div>
              <p class="text-sm text-gray-500">Chargement...</p>
            </div>
          </div>
        } @else if (product()) {
          <nav class="flex items-center gap-2 text-sm text-gray-500 mb-8">
            <a routerLink="/" class="hover:text-white transition-colors">Accueil</a>
            <span class="text-white/20">/</span>
            <a routerLink="/products" class="hover:text-white transition-colors">Catalogue</a>
            <span class="text-white/20">/</span>
            <span class="text-gray-300 truncate max-w-xs">{{ product()!.titre }}</span>
          </nav>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <!-- Left: cover + meta -->
            <div class="space-y-4">
              <div class="overflow-hidden rounded-2xl border border-white/8 bg-[#141414]">
                <div class="w-full flex items-center justify-center relative overflow-hidden" style="aspect-ratio: 1 / 1;" [style.background]="getGradient(product()!.id)">
                  @if (product()!.previewUrl) {
                    <img [src]="product()!.previewUrl" [alt]="product()!.titre" class="w-full h-full object-cover"/>
                  } @else {
                    <svg class="w-28 h-28 text-white/15" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
                    </svg>
                  }
                  <div class="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <span class="rounded-full bg-black/60 backdrop-blur-sm px-2.5 py-1 text-[11px] font-medium text-white">{{ displayValue(product()!.categorie?.label, 'Catégorie') }}</span>
                    <span class="rounded-full bg-black/40 backdrop-blur-sm px-2.5 py-1 text-[11px] text-gray-200">{{ displayValue(product()!.genre?.label, 'Genre') }}</span>
                  </div>
                  <div class="absolute bottom-3 right-3 rounded-xl border border-white/10 bg-black/60 px-3 py-2 backdrop-blur-sm">
                    <p class="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5">Prix</p>
                    <p class="text-sm font-bold text-white">{{ formatProductPrice(product()!.prix) }}</p>
                  </div>
                </div>
                <div class="grid grid-cols-3 divide-x divide-white/5 border-t border-white/5">
                  <div class="px-4 py-3">
                    <p class="text-[10px] uppercase tracking-widest text-gray-500 mb-1">Vendeur</p>
                    @if (product()!.seller?.id) {
                      <a [routerLink]="['/sellers', product()!.seller!.id]" class="text-xs font-medium text-white hover:text-red-300 transition-colors truncate block">
                        {{ displayValue(product()!.seller?.nom, 'Inconnu') }}
                      </a>
                    } @else {
                      <p class="text-xs font-medium text-white">{{ displayValue(product()!.seller?.nom, 'Inconnu') }}</p>
                    }
                  </div>
                  <div class="px-4 py-3">
                    <p class="text-[10px] uppercase tracking-widest text-gray-500 mb-1">Genre</p>
                    <p class="text-xs font-medium text-white">{{ displayValue(product()!.genre?.label, '—') }}</p>
                  </div>
                  <div class="px-4 py-3">
                    <p class="text-[10px] uppercase tracking-widest text-gray-500 mb-1">Catégorie</p>
                    <p class="text-xs font-medium text-white">{{ displayValue(product()!.categorie?.label, '—') }}</p>
                  </div>
                </div>
              </div>

              <div class="rounded-2xl border border-white/8 bg-[#141414] p-5">
                <div class="flex items-center justify-between gap-4">
                  <div>
                    <p class="text-[10px] uppercase tracking-widest text-gray-500 mb-2">Inclus</p>
                    <p class="text-sm text-gray-400">{{ formatRelativeTime(product()!.dateCreation) }}</p>
                    <p class="text-sm text-gray-400">Licence libre de droits</p>
                  </div>
                  <div class="text-right">
                    <p class="text-[10px] uppercase tracking-widest text-gray-500 mb-2">Paiement</p>
                    <p class="text-sm text-gray-400">Paiement sécurisé</p>
                    <p class="text-sm text-gray-400">Accès instantané</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Right: info + buy -->
            <div>
              <div class="mb-5">
                <div class="flex items-center gap-2 mb-3">
                  <span class="text-[11px] bg-red-500/15 text-red-400 px-2.5 py-1 rounded-full">{{ displayValue(product()!.categorie?.label, 'Catégorie') }}</span>
                  <span class="text-[11px] bg-white/5 text-gray-400 px-2.5 py-1 rounded-full">{{ displayValue(product()!.genre?.label, 'Genre') }}</span>
                </div>
                <h1 class="text-3xl lg:text-4xl font-bold text-white mb-3 leading-tight">{{ displayValue(product()!.titre, 'Produit sans titre') }}</h1>
                <p class="text-gray-400 text-sm">
                  par
                  @if (product()!.seller?.id) {
                    <a [routerLink]="['/sellers', product()!.seller!.id]" class="font-medium text-white ml-1 hover:text-red-300 transition-colors">
                      {{ displayValue(product()!.seller?.nom, 'Vendeur inconnu') }}
                    </a>
                  } @else {
                    <span class="font-medium text-white ml-1">{{ displayValue(product()!.seller?.nom, 'Vendeur inconnu') }}</span>
                  }
                </p>
                @if (product()!.seller?.id) {
                  <a [routerLink]="['/sellers', product()!.seller!.id]"
                    class="mt-3 inline-flex items-center gap-2 rounded-xl border border-white/8 px-4 py-2 text-sm font-medium text-gray-300 transition hover:border-white/15 hover:text-white">
                    Voir le profil vendeur
                  </a>
                }
              </div>

              <div class="my-5 border-t border-white/5"></div>

              <div class="rounded-2xl border border-white/8 bg-[#141414] p-5 mb-5">
                <p class="text-[10px] uppercase tracking-widest text-gray-500 mb-3">Description</p>
                <p class="text-gray-400 text-sm leading-relaxed">{{ displayValue(product()!.description, 'Aucune description disponible.') }}</p>
              </div>

              <div class="bg-[#141414] border border-white/8 rounded-2xl p-5">
                <div class="flex items-center justify-between mb-5">
                  <div>
                    <p class="text-[10px] uppercase tracking-widest text-gray-500 mb-1">Prix</p>
                    <span class="text-2xl font-bold text-white">{{ formatProductPrice(product()!.prix) }}</span>
                  </div>
                  <div class="text-right">
                    <p class="text-xs text-gray-500">{{ formatRelativeTime(product()!.dateCreation) }}</p>
                    <p class="text-xs text-gray-500">Licence libre de droits</p>
                  </div>
                </div>

                @if (cartMessage()) {
                  <div class="mb-4 rounded-xl border border-green-500/20 bg-green-500/10 p-3">
                    <p class="text-sm font-medium text-green-400">{{ cartMessage() }}</p>
                  </div>
                }

                <div class="space-y-3">
                  <button type="button" (click)="addToCart()" [disabled]="cartActionLoading()"
                    class="w-full rounded-xl border border-white/10 bg-[#1a1a1a] py-3.5 text-sm font-semibold text-white transition hover:border-white/20 hover:bg-[#222] disabled:cursor-not-allowed disabled:opacity-60">
                    @if (cartActionLoading()) {
                      <span class="mr-2 inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                    }
                    {{ isInCart() ? 'Déjà dans le panier' : 'Ajouter au panier' }}
                  </button>
                  <button type="button" (click)="goToCheckout()" [disabled]="cartActionLoading()"
                    class="w-full rounded-xl bg-red-600 py-3.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60">
                    Aller au checkout
                  </button>
                </div>
                <p class="text-xs text-gray-600 text-center mt-3">Résumé disponible avant validation</p>
              </div>
            </div>
          </div>
        } @else {
          <div class="text-center py-20">
            <h2 class="text-2xl font-bold text-white mb-4">Produit introuvable</h2>
            <a routerLink="/products" class="text-red-400 hover:text-red-300 text-sm">Retour au catalogue</a>
          </div>
        }
      </div>
    </div>
  `
})
export class ProductDetailComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cart = inject(CartService);
  readonly auth = inject(AuthService);

  product = signal<Product | null>(null);
  loading = signal(true);
  cartMessage = signal('');
  cartActionLoading = signal(false);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.productService.getById(id).subscribe({
      next: (data) => {
        this.product.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  addToCart(): void {
    const product = this.product();
    if (!product) {
      return;
    }

    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/auth/login']);
      return;
    }

    if (this.cart.contains(product.id)) {
      this.cartMessage.set('Ce pack est deja dans votre panier.');
      return;
    }

    this.cartActionLoading.set(true);
    this.cart.add(product).subscribe({
      next: () => {
        this.cartMessage.set('Pack ajoute au panier avec succes.');
        this.cartActionLoading.set(false);
      },
      error: (error) => {
        this.cartMessage.set(error?.error?.message || 'Impossible d ajouter ce pack au panier.');
        this.cartActionLoading.set(false);
      }
    });
  }

  goToCheckout(): void {
    const product = this.product();
    if (!product) {
      return;
    }

    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/auth/login']);
      return;
    }

    if (!this.cart.contains(product.id)) {
      this.cartActionLoading.set(true);
      this.cart.add(product).subscribe({
        next: () => {
          this.cartActionLoading.set(false);
          this.router.navigate(['/checkout']);
        },
        error: (error) => {
          this.cartMessage.set(error?.error?.message || 'Impossible de preparer votre checkout.');
          this.cartActionLoading.set(false);
        }
      });
      return;
    }

    this.router.navigate(['/checkout']);
  }

  isInCart(): boolean {
    const product = this.product();
    return product ? this.cart.contains(product.id) : false;
  }

  displayValue(value: string | null | undefined, fallback: string): string {
    if (!value || !value.trim()) {
      return fallback;
    }

    return value;
  }

  formatProductPrice(price: number): string {
    if (typeof price !== 'number' || Number.isNaN(price) || price <= 0) {
      return 'Prix indisponible';
    }

    return `${new Intl.NumberFormat('fr-FR', {
      maximumFractionDigits: 0,
    }).format(price)} XOF`;
  }

  formatRelativeTime(dateValue: string): string {
    const createdAt = new Date(dateValue).getTime();
    if (Number.isNaN(createdAt)) {
      return 'Recemment';
    }

    const diffMs = Date.now() - createdAt;
    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;
    const week = 7 * day;

    if (diffMs < minute) {
      return 'A l instant';
    }

    if (diffMs < hour) {
      const minutes = Math.max(1, Math.floor(diffMs / minute));
      return `Il y a ${minutes} min`;
    }

    if (diffMs < day) {
      const hours = Math.max(1, Math.floor(diffMs / hour));
      return `Il y a ${hours} heure${hours > 1 ? 's' : ''}`;
    }

    if (diffMs < week) {
      const days = Math.max(1, Math.floor(diffMs / day));
      return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
    }

    const weeks = Math.max(1, Math.floor(diffMs / week));
    return `Il y a ${weeks} semaine${weeks > 1 ? 's' : ''}`;
  }

  getGradient(id: number): string {
    const gradients = [
      'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%)',
      'linear-gradient(135deg, #064e3b 0%, #065f46 50%, #047857 100%)',
      'linear-gradient(135deg, #7f1d1d 0%, #991b1b 50%, #b91c1c 100%)',
      'linear-gradient(135deg, #1e3a5f 0%, #1e40af 50%, #1d4ed8 100%)',
      'linear-gradient(135deg, #3b0764 0%, #6b21a8 50%, #7c3aed 100%)',
      'linear-gradient(135deg, #164e63 0%, #0e7490 50%, #0891b2 100%)',
    ];
    return gradients[id % gradients.length];
  }
}
