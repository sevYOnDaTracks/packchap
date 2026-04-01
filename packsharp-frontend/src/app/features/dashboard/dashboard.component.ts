import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';
import { Order } from '../../core/models/order.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="bg-[#0a0a0a] min-h-screen">
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div class="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 class="text-3xl font-bold text-white mb-1">Mes commandes</h1>
          <p class="text-gray-500">Retrouvez vos achats, telechargez vos packs et consultez vos factures.</p>
        </div>
        <a routerLink="/products" class="inline-flex w-fit rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-gray-200 transition hover:border-gray-600 hover:text-white">
          Continuer mes achats
        </a>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div class="bg-[#141414] border border-white/8 rounded-2xl p-6">
          <div class="text-3xl font-bold text-white mb-1">{{ orders().length }}</div>
          <div class="text-gray-500 text-sm">Achats totaux</div>
        </div>
        <div class="bg-[#141414] border border-white/8 rounded-2xl p-6">
          <div class="text-3xl font-bold text-white mb-1">{{ totalSpent() | currency:'XOF':'symbol':'1.0-0':'fr-FR' }}</div>
          <div class="text-gray-500 text-sm">Montant depense</div>
        </div>
        <div class="bg-[#141414] border border-white/8 rounded-2xl p-6">
          <div class="text-3xl font-bold text-red-400 mb-1">{{ roleLabel(auth.currentUser()?.role) }}</div>
          <div class="text-gray-500 text-sm">Type de compte</div>
        </div>
      </div>

      <div class="rounded-3xl border border-white/8 bg-[#141414] p-5 mb-8">
        <div class="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div class="relative">
            <div class="pointer-events-none absolute inset-y-0 left-4 flex items-center text-gray-500">
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z"/>
              </svg>
            </div>
            <input
              [ngModel]="searchQuery()"
              (ngModelChange)="searchQuery.set($event)"
              type="text"
              placeholder="Rechercher un achat par titre, vendeur, categorie ou genre..."
              class="w-full rounded-2xl border border-white/10 bg-[#1a1a1a] py-3 pl-11 pr-4 text-sm text-white outline-none transition focus:border-red-500"
            />
          </div>

          <select
            [ngModel]="statusFilter()"
            (ngModelChange)="statusFilter.set($event)"
            class="rounded-2xl border border-white/10 bg-[#1a1a1a] px-4 py-3 text-sm text-white outline-none transition focus:border-red-500"
          >
            <option value="ALL">Toutes les commandes</option>
            <option value="PAID">Payees</option>
            <option value="PENDING">En attente</option>
            <option value="CANCELLED">Annulees</option>
          </select>
        </div>
      </div>

      <div class="bg-[#141414] border border-white/8 rounded-3xl overflow-hidden">
        <div class="flex items-center justify-between gap-4 border-b border-white/8 px-6 py-5">
          <div>
            <h2 class="text-lg font-semibold text-white">Bibliotheque d achats</h2>
            <p class="text-sm text-gray-500">{{ filteredOrders().length }} commande(s) visible(s)</p>
          </div>
          <a routerLink="/cart" class="text-sm text-red-400 transition hover:text-red-300">Retourner au panier</a>
        </div>

        @if (loading()) {
          <div class="p-10">
            <div class="mx-auto flex w-fit flex-col items-center gap-4">
              <div class="h-12 w-12 animate-spin rounded-full border-4 border-white/8 border-t-red-500"></div>
              <p class="text-sm text-gray-500">Chargement de vos commandes...</p>
            </div>
          </div>
        } @else if (filteredOrders().length === 0 && orders().length === 0) {
          <div class="p-12 text-center">
            <div class="w-16 h-16 bg-[#1a1a1a] rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-8 h-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 9H4L5 9z"/>
              </svg>
            </div>
            <h3 class="text-white font-semibold mb-2">Aucune commande pour le moment</h3>
            <p class="text-gray-500 mb-4">Commencez a construire votre bibliotheque de samples.</p>
            <a routerLink="/products" class="inline-block bg-red-600 hover:bg-red-500 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-colors">Parcourir les packs</a>
          </div>
        } @else if (filteredOrders().length === 0) {
          <div class="p-12 text-center">
            <h3 class="text-white font-semibold mb-2">Aucun resultat</h3>
            <p class="text-gray-500">Essayez une autre recherche ou changez le filtre de statut.</p>
          </div>
        } @else {
          <div class="grid grid-cols-1 gap-5 p-6 xl:grid-cols-2">
            @for (order of filteredOrders(); track order.id) {
              <article class="overflow-hidden rounded-3xl border border-white/8 bg-[#0d0d0d]/40">
                <div class="grid min-h-[240px] md:grid-cols-[210px_minmax(0,1fr)]">
                  <div class="relative overflow-hidden bg-[#141414]">
                    @if (order.productPreviewUrl) {
                      <img [src]="order.productPreviewUrl" [alt]="order.productTitle" class="h-full w-full object-cover" />
                      <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"></div>
                    } @else {
                      <div class="flex h-full min-h-[220px] items-center justify-center" [style.background]="getGradient(order.id)">
                        <svg class="h-16 w-16 text-white/25" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
                        </svg>
                      </div>
                    }

                    <div class="absolute left-4 top-4 flex flex-wrap gap-2">
                      <span class="rounded-full bg-black/55 px-3 py-1 text-xs text-white backdrop-blur">{{ order.productGenreLabel || 'Genre' }}</span>
                      <span class="rounded-full bg-black/45 px-3 py-1 text-xs text-gray-200 backdrop-blur">{{ order.productCategoryLabel || 'Categorie' }}</span>
                    </div>
                  </div>

                  <div class="flex flex-col justify-between p-6">
                    <div>
                      <div class="mb-4 flex items-start justify-between gap-4">
                        <div class="min-w-0">
                          <a [routerLink]="['/products', order.productId]" class="block truncate text-2xl font-bold text-white transition hover:text-red-300">
                            {{ order.productTitle || order.product?.titre || 'Commande sans titre' }}
                          </a>
                          <p class="mt-2 text-sm text-gray-400">Vendeur: <span class="text-gray-200">{{ order.sellerName || 'Vendeur inconnu' }}</span></p>
                          <p class="mt-1 text-sm text-gray-500">{{ formatOrderDate(order.dateCreation) }}</p>
                        </div>

                        <div class="rounded-2xl border border-white/8 bg-black/40 px-4 py-3 text-right">
                          <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Montant</p>
                          <p class="mt-2 text-xl font-semibold text-white">{{ order.montantTotal | currency:'XOF':'symbol':'1.0-0':'fr-FR' }}</p>
                        </div>
                      </div>

                      <div class="grid gap-3 sm:grid-cols-2">
                        <div class="rounded-2xl border border-white/8 bg-[#141414] px-4 py-3">
                          <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Statut</p>
                          <span [class]="statusClass(order.statut)" class="mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold">
                            {{ statusLabel(order.statut) }}
                          </span>
                        </div>
                        <div class="rounded-2xl border border-white/8 bg-[#141414] px-4 py-3">
                          <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Commande</p>
                          <p class="mt-2 text-sm font-medium text-gray-200">#{{ order.id }}</p>
                        </div>
                      </div>
                    </div>

                    <div class="mt-6 flex flex-wrap gap-3">
                      <button
                        type="button"
                        (click)="downloadPack(order)"
                        [disabled]="downloadingProductId() === order.productId"
                        class="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        @if (downloadingProductId() === order.productId) {
                          <span class="inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                          Telechargement...
                        } @else {
                          Telecharger le pack
                        }
                      </button>

                      <button
                        type="button"
                        (click)="downloadInvoice(order)"
                        [disabled]="downloadingInvoiceId() === order.id"
                        class="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-medium text-gray-200 transition hover:border-gray-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        @if (downloadingInvoiceId() === order.id) {
                          <span class="inline-block h-4 w-4 rounded-full border-2 border-white/20 border-t-white animate-spin"></span>
                          Chargement...
                        } @else {
                          Telecharger la facture
                        }
                      </button>

                      <a
                        [routerLink]="['/products', order.productId]"
                        class="inline-flex items-center justify-center rounded-xl border border-white/10 px-4 py-3 text-sm font-medium text-gray-300 transition hover:border-gray-600 hover:text-white"
                      >
                        Voir le produit
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            }
          </div>
        }
      </div>
    </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private orderService = inject(OrderService);
  readonly auth = inject(AuthService);

  orders = signal<Order[]>([]);
  loading = signal(true);
  searchQuery = signal('');
  statusFilter = signal<'ALL' | Order['statut']>('ALL');
  downloadingInvoiceId = signal<number | null>(null);
  downloadingProductId = signal<number | null>(null);

  readonly totalSpent = computed(() => this.orders().reduce((sum, o) => sum + o.montantTotal, 0));

  readonly filteredOrders = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const status = this.statusFilter();

    return this.orders().filter((order) => {
      const matchesStatus = status === 'ALL' || order.statut === status;
      if (!matchesStatus) {
        return false;
      }

      if (!query) {
        return true;
      }

      return [
        order.productTitle,
        order.sellerName,
        order.productCategoryLabel,
        order.productGenreLabel,
      ].some((value) => value?.toLowerCase().includes(query));
    });
  });

  ngOnInit(): void {
    this.orderService.getMyOrders().subscribe({
      next: (data) => {
        this.orders.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  roleLabel(role: string | undefined): string {
    switch (role) {
      case 'ADMIN':
        return 'Administrateur';
      case 'SELLER':
        return 'Vendeur';
      case 'USER':
        return 'Utilisateur';
      default:
        return role || 'Utilisateur';
    }
  }

  statusClass(status: Order['statut']): string {
    switch (status) {
      case 'PAID':
        return 'text-green-400 bg-green-500/10';
      case 'PENDING':
        return 'text-yellow-400 bg-yellow-500/10';
      case 'CANCELLED':
        return 'text-red-400 bg-red-500/10';
      default:
        return 'text-gray-400 bg-gray-500/10';
    }
  }

  getGradient(id: number): string {
    const gradients = [
      'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%)',
      'linear-gradient(135deg, #064e3b 0%, #065f46 50%, #047857 100%)',
      'linear-gradient(135deg, #7f1d1d 0%, #991b1b 50%, #b91c1c 100%)',
      'linear-gradient(135deg, #1e3a5f 0%, #1e40af 50%, #1d4ed8 100%)',
    ];
    return gradients[id % gradients.length];
  }

  statusLabel(status: Order['statut']): string {
    switch (status) {
      case 'PAID':
        return 'Payee';
      case 'PENDING':
        return 'En attente';
      case 'CANCELLED':
        return 'Annulee';
      default:
        return status;
    }
  }

  formatOrderDate(dateValue: string): string {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) {
      return 'Date indisponible';
    }

    return new Intl.DateTimeFormat('fr-FR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  }

  downloadInvoice(order: Order): void {
    this.downloadingInvoiceId.set(order.id);
    this.orderService.downloadInvoice(order.id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `facture-commande-${order.id}.pdf`;
        anchor.click();
        URL.revokeObjectURL(url);
        this.downloadingInvoiceId.set(null);
      },
      error: () => this.downloadingInvoiceId.set(null),
    });
  }

  downloadPack(order: Order): void {
    this.downloadingProductId.set(order.productId);
    this.orderService.downloadPurchasedProduct(order.productId).subscribe({
      next: (response) => {
        window.open(response.fileUrl, '_blank', 'noopener');
        this.downloadingProductId.set(null);
      },
      error: () => this.downloadingProductId.set(null),
    });
  }
}
