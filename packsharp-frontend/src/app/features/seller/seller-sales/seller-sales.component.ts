import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { OrderService } from '../../../core/services/order.service';
import { SellerOrder } from '../../../core/models/order.model';

@Component({
  selector: 'app-seller-sales',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="bg-[#0a0a0a] min-h-screen">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div class="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 class="text-3xl font-bold text-white mb-1">Mes ventes</h1>
          <p class="text-gray-500">Consultez votre historique de ventes, vos statuts et vos revenus vendeur.</p>
        </div>
        <a routerLink="/seller/dashboard" class="inline-flex items-center justify-center rounded-xl border border-white/8 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-white/10 hover:text-white">
          Gerer mes produits
        </a>
      </div>

      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4 mb-8">
        <div class="rounded-2xl border border-white/8 bg-[#141414] p-6">
          <p class="text-xs uppercase tracking-[0.18em] text-gray-500 mb-2">Ventes affichees</p>
          <p class="text-3xl font-bold text-white">{{ filteredSales().length }}</p>
        </div>
        <div class="rounded-2xl border border-white/8 bg-[#141414] p-6">
          <p class="text-xs uppercase tracking-[0.18em] text-gray-500 mb-2">Chiffre d affaires</p>
          <p class="text-3xl font-bold text-white">{{ formatPrice(filteredTotalRevenue()) }}</p>
        </div>
        <div class="rounded-2xl border border-white/8 bg-[#141414] p-6">
          <p class="text-xs uppercase tracking-[0.18em] text-gray-500 mb-2">Revenu vendeur</p>
          <p class="text-3xl font-bold text-green-400">{{ formatPrice(filteredSellerRevenue()) }}</p>
        </div>
        <div class="rounded-2xl border border-white/8 bg-[#141414] p-6">
          <p class="text-xs uppercase tracking-[0.18em] text-gray-500 mb-2">Commission plateforme</p>
          <p class="text-3xl font-bold text-gray-200">{{ formatPrice(filteredPlatformFees()) }}</p>
        </div>
      </div>

      <div class="mb-4 flex flex-wrap gap-2">
        @for (option of statusOptions; track option.value) {
          <button
            type="button"
            (click)="selectedStatus.set(option.value)"
            [class]="selectedStatus() === option.value ? 'bg-red-600 text-white border-red-500' : 'bg-[#141414] text-gray-400 border-white/8 hover:text-white hover:border-white/10'"
            class="rounded-full border px-4 py-2 text-sm font-medium transition-colors"
          >
            {{ option.label }}
            @if (option.value !== 'ALL') {
              <span class="ml-2 text-xs opacity-80">{{ countByStatus(option.value) }}</span>
            }
          </button>
        }
      </div>

      <div class="mb-6 max-w-sm">
        <label class="mb-2 block text-xs uppercase tracking-[0.18em] text-gray-500">Periode</label>
        <select
          [ngModel]="selectedPeriod()"
          (ngModelChange)="selectedPeriod.set($event)"
          class="w-full rounded-xl border border-white/10 bg-[#141414] px-4 py-3 text-sm text-white outline-none transition focus:border-red-500"
        >
          @for (option of periodOptions(); track option.value) {
            <option [value]="option.value">{{ option.label }}</option>
          }
        </select>
      </div>

      <div class="rounded-2xl border border-white/8 bg-[#141414] overflow-hidden">
        <div class="flex items-center justify-between border-b border-white/8 px-6 py-4">
          <div>
            <h2 class="text-lg font-semibold text-white">Historique des ventes</h2>
            <p class="text-sm text-gray-500">{{ filteredSales().length }} vente(s) affichee(s) · regroupees par mois</p>
          </div>
        </div>

        @if (loading()) {
          <div class="p-8 space-y-4">
            @for (i of [1, 2, 3]; track i) {
              <div class="h-24 animate-pulse rounded-2xl bg-[#1a1a1a]"></div>
            }
          </div>
        } @else if (loadError()) {
          <div class="p-10 text-center">
            <p class="text-red-300 mb-4">{{ loadError() }}</p>
            <button type="button" (click)="loadSales()" class="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-500">
              Reessayer
            </button>
          </div>
        } @else if (filteredSales().length === 0) {
          <div class="p-12 text-center">
            <h3 class="text-white font-semibold mb-2">Aucune vente pour le moment</h3>
            <p class="text-gray-500 mb-5">Vos ventes apparaitront ici des qu un utilisateur achetera un de vos packs.</p>
            <a routerLink="/seller/dashboard" class="inline-flex rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-500">
              Ajouter ou gerer mes produits
            </a>
          </div>
        } @else {
          <div class="divide-y divide-white/8">
            @for (group of groupedSales(); track group.key) {
              <section>
                <div class="flex flex-col gap-3 border-b border-white/8 bg-[#0d0d0d]/60 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 class="text-base font-semibold text-white">{{ group.label }}</h3>
                    <p class="text-sm text-gray-500">{{ group.sales.length }} vente(s)</p>
                  </div>
                  <div class="text-sm text-gray-400 sm:text-right">
                    <p>Total : <span class="font-semibold text-white">{{ formatPrice(group.total) }}</span></p>
                  </div>
                </div>

                <div class="divide-y divide-white/8">
                  @for (sale of group.sales; track sale.id) {
                    <div class="grid gap-5 px-6 py-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)_220px]">
                      <div class="flex items-center gap-4 min-w-0">
                        @if (sale.productPreviewUrl) {
                          <img [src]="sale.productPreviewUrl" [alt]="sale.productTitle" class="h-20 w-20 rounded-2xl border border-white/8 object-cover bg-[#0d0d0d]"/>
                        } @else {
                          <div class="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/8 bg-[#0d0d0d] text-gray-600">
                            <svg class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2 1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                            </svg>
                          </div>
                        }

                        <div class="min-w-0">
                          <a [routerLink]="['/products', sale.productId]" class="block truncate text-lg font-semibold text-white transition hover:text-red-300">
                            {{ sale.productTitle }}
                          </a>
                          <p class="mt-1 text-sm text-gray-500">{{ sale.productCategoryLabel }} · {{ sale.productGenreLabel }}</p>
                          <p class="mt-2 text-sm text-gray-400">Acheteur : <span class="text-gray-200">{{ sale.buyerName }}</span></p>
                          <p class="text-xs text-gray-500">{{ sale.buyerEmail }}</p>
                        </div>
                      </div>

                      <div class="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                        <div class="rounded-xl border border-white/8 bg-[#0d0d0d]/70 px-4 py-3">
                          <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500 mb-1">Total</p>
                          <p class="text-base font-semibold text-white">{{ formatPrice(sale.montantTotal) }}</p>
                        </div>
                        <div class="rounded-xl border border-white/8 bg-[#0d0d0d]/70 px-4 py-3">
                          <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500 mb-1">Votre revenu</p>
                          <p class="text-base font-semibold text-green-400">{{ formatPrice(sale.montantVendeur) }}</p>
                        </div>
                        <div class="rounded-xl border border-white/8 bg-[#0d0d0d]/70 px-4 py-3">
                          <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500 mb-1">Commission</p>
                          <p class="text-base font-semibold text-gray-200">{{ formatPrice(sale.commissionPlateforme) }}</p>
                        </div>
                      </div>

                      <div class="flex flex-col items-start gap-3 lg:items-end">
                        <span [class]="statusClasses(sale.statut)" class="rounded-full px-3 py-1 text-xs font-semibold">
                          {{ statusLabel(sale.statut) }}
                        </span>
                        <div class="text-sm text-gray-400 lg:text-right">
                          <p>{{ formatDate(sale.dateCreation) }}</p>
                          <p class="text-xs text-gray-500">{{ formatRelativeTime(sale.dateCreation) }}</p>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              </section>
            }
          </div>
        }
      </div>
    </div>
  `
})
export class SellerSalesComponent implements OnInit {
  private readonly orderService = inject(OrderService);

  readonly sales = signal<SellerOrder[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly selectedStatus = signal<'ALL' | SellerOrder['statut']>('ALL');
  readonly selectedPeriod = signal<string>('ALL');

  readonly filteredSales = computed(() => {
    const selectedStatus = this.selectedStatus();
    const selectedPeriod = this.selectedPeriod();

    return this.sales().filter((sale) => {
      if (selectedStatus !== 'ALL' && sale.statut !== selectedStatus) {
        return false;
      }

      return this.matchesPeriod(sale, selectedPeriod);
    });
  });

  readonly groupedSales = computed(() => {
    const groups = new Map<string, { key: string; label: string; sales: SellerOrder[]; total: number }>();

    for (const sale of this.filteredSales()) {
      const date = new Date(sale.dateCreation);
      const key = Number.isNaN(date.getTime())
        ? 'unknown'
        : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = Number.isNaN(date.getTime())
        ? 'Date inconnue'
        : new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(date);

      if (!groups.has(key)) {
        groups.set(key, { key, label, sales: [], total: 0 });
      }

      const group = groups.get(key)!;
      group.sales.push(sale);
      group.total += sale.montantTotal;
    }

    return Array.from(groups.values());
  });

  readonly filteredTotalRevenue = computed(() => this.filteredSales().reduce((sum, sale) => sum + sale.montantTotal, 0));
  readonly filteredSellerRevenue = computed(() => this.filteredSales().reduce((sum, sale) => sum + sale.montantVendeur, 0));
  readonly filteredPlatformFees = computed(() => this.filteredSales().reduce((sum, sale) => sum + sale.commissionPlateforme, 0));
  readonly availableYears = computed(() => {
    const years = new Set<number>();
    for (const sale of this.sales()) {
      const date = new Date(sale.dateCreation);
      if (!Number.isNaN(date.getTime())) {
        years.add(date.getFullYear());
      }
    }

    return Array.from(years).sort((a, b) => b - a);
  });
  readonly periodOptions = computed(() => {
    const options = [
      { value: 'ALL', label: 'Tous les mois' },
      { value: 'LAST_3_MONTHS', label: '3 derniers mois' },
      { value: 'LAST_6_MONTHS', label: '6 derniers mois' },
      { value: 'THIS_YEAR', label: 'Cette annee' },
      { value: 'LAST_YEAR', label: "L'annee derniere" },
    ];

    return [
      ...options,
      ...this.availableYears().map((year) => ({ value: `YEAR_${year}`, label: String(year) })),
    ];
  });

  readonly statusOptions = [
    { value: 'ALL' as const, label: 'Toutes' },
    { value: 'PAID' as const, label: 'Payees' },
    { value: 'PENDING' as const, label: 'En attente' },
    { value: 'CANCELLED' as const, label: 'Annulees' },
  ];

  ngOnInit(): void {
    this.loadSales();
  }

  loadSales(): void {
    this.loading.set(true);
    this.loadError.set('');

    this.orderService.getSellerOrders().subscribe({
      next: (sales) => {
        this.sales.set(sales);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set('Impossible de charger votre historique de ventes pour le moment.');
        this.loading.set(false);
      },
    });
  }

  countByStatus(status: SellerOrder['statut']): number {
    return this.sales().filter((sale) => sale.statut === status).length;
  }

  private matchesPeriod(sale: SellerOrder, period: string): boolean {
    if (period === 'ALL') {
      return true;
    }

    const saleDate = new Date(sale.dateCreation);
    if (Number.isNaN(saleDate.getTime())) {
      return false;
    }

    const now = new Date();
    const saleYear = saleDate.getFullYear();
    const saleMonthIndex = saleYear * 12 + saleDate.getMonth();
    const nowMonthIndex = now.getFullYear() * 12 + now.getMonth();

    if (period === 'LAST_3_MONTHS') {
      return saleMonthIndex >= nowMonthIndex - 2;
    }

    if (period === 'LAST_6_MONTHS') {
      return saleMonthIndex >= nowMonthIndex - 5;
    }

    if (period === 'THIS_YEAR') {
      return saleYear === now.getFullYear();
    }

    if (period === 'LAST_YEAR') {
      return saleYear === now.getFullYear() - 1;
    }

    if (period.startsWith('YEAR_')) {
      return saleYear === Number(period.replace('YEAR_', ''));
    }

    return true;
  }

  formatPrice(price: number): string {
    if (!Number.isFinite(price) || price < 0) {
      return 'Prix indisponible';
    }

    return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(price)} XOF`;
  }

  formatDate(dateValue: string): string {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) {
      return 'Date indisponible';
    }

    return new Intl.DateTimeFormat('fr-FR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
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

    const days = Math.max(1, Math.floor(diffMs / day));
    return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
  }

  statusLabel(status: SellerOrder['statut']): string {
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

  statusClasses(status: SellerOrder['statut']): string {
    switch (status) {
      case 'PAID':
        return 'border border-green-500/20 bg-green-500/10 text-green-300';
      case 'PENDING':
        return 'border border-yellow-500/20 bg-yellow-500/10 text-yellow-300';
      case 'CANCELLED':
        return 'border border-red-500/20 bg-red-500/10 text-red-300';
      default:
        return 'border border-white/10 bg-[#1a1a1a] text-gray-300';
    }
  }
}
