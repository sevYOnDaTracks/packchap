import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { ReferenceService } from '../../../core/services/reference.service';
import { Product, ReferenceItem } from '../../../core/models/product.model';

@Component({
  selector: 'app-products-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="bg-[#0a0a0a] min-h-screen">
      <!-- Top bar -->
      <div class="border-b border-white/5 bg-[#0d0d0d]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 class="text-2xl font-bold text-white mb-1">Catalogue</h1>
          <p class="text-gray-500 text-sm">Ressources premium pour la production musicale</p>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Genre pills -->
        <div class="mb-6 flex flex-wrap gap-2">
          <button
            (click)="selectGenre(null)"
            [class]="!selectedGenre ? 'bg-red-600 text-white border-red-500' : 'bg-transparent text-gray-400 border-white/8 hover:text-white hover:border-white/15'"
            class="rounded-full border px-4 py-2 text-sm font-medium transition-colors"
          >Tous les genres</button>
          @for (genre of sortedGenres(); track genre.id) {
            <button
              (click)="selectGenre(genre.code)"
              [class]="selectedGenre === genre.code ? 'bg-red-600 text-white border-red-500' : 'bg-transparent text-gray-400 border-white/8 hover:text-white hover:border-white/15'"
              class="rounded-full border px-4 py-2 text-sm font-medium transition-colors"
            >{{ genre.label }}</button>
          }
        </div>

        <!-- Search -->
        <div class="mb-8">
          <div class="relative max-w-2xl">
            <div class="pointer-events-none absolute inset-y-0 left-4 flex items-center text-gray-500">
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z"/>
              </svg>
            </div>
            <input
              [(ngModel)]="searchQuery"
              (ngModelChange)="filterProducts()"
              placeholder="Rechercher un pack, un style ou un mot-clé..."
              class="packsharp-search-input w-full rounded-xl border border-white/8 bg-[#141414] px-12 py-3 text-sm text-white placeholder-gray-500 outline-none transition focus:border-red-500"
            />
            @if (searchQuery) {
              <button type="button" (click)="searchQuery = ''; filterProducts()"
                class="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs text-gray-400 transition hover:bg-white/5 hover:text-white">
                Effacer
              </button>
            }
          </div>
        </div>

        <div class="flex gap-8">
          <!-- Sidebar -->
          <aside class="w-56 flex-shrink-0 hidden lg:block">
            <div class="bg-[#141414] border border-white/8 rounded-2xl p-5 sticky top-24">
              <h2 class="text-white font-semibold mb-4 text-sm">Filtres</h2>
              <div class="mb-5">
                <label class="block text-[10px] text-gray-500 uppercase tracking-widest mb-2">Catégorie</label>
                <div class="space-y-0.5">
                  <button (click)="selectCategory(null)"
                    [class]="!selectedCategory ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'"
                    class="w-full text-left px-3 py-2 rounded-lg text-sm transition-colors">Tous</button>
                  @for (cat of categories(); track cat.id) {
                    <button (click)="selectCategory(cat.code)"
                      [class]="selectedCategory === cat.code ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'"
                      class="w-full text-left px-3 py-2 rounded-lg text-sm transition-colors">{{ cat.label }}</button>
                  }
                </div>
              </div>
              <div>
                <label class="block text-[10px] text-gray-500 uppercase tracking-widest mb-2">Trier par</label>
                <select [(ngModel)]="sortBy" (ngModelChange)="filterProducts()"
                  class="w-full bg-[#1a1a1a] border border-white/8 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500">
                  <option value="newest">Plus récents</option>
                  <option value="price_asc">Prix croissant</option>
                  <option value="price_desc">Prix décroissant</option>
                </select>
              </div>
            </div>
          </aside>

          <!-- Grid -->
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between mb-5">
              <p class="text-gray-500 text-sm"><span class="text-white font-medium">{{ visibleProducts().length }}</span> / {{ filteredProducts().length }} produits</p>
            </div>

            @if (loading()) {
              <div class="flex min-h-[320px] items-center justify-center">
                <div class="flex flex-col items-center gap-4">
                  <div class="h-10 w-10 animate-spin rounded-full border-4 border-white/5 border-t-red-500"></div>
                  <p class="text-sm text-gray-500">Chargement...</p>
                </div>
              </div>
            } @else if (filteredProducts().length === 0) {
              <div class="text-center py-20">
                <div class="w-14 h-14 bg-[#1a1a1a] border border-white/8 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <svg class="w-7 h-7 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                </div>
                <h3 class="text-white font-semibold mb-2">Aucun produit trouvé</h3>
                <p class="text-gray-500 text-sm">Essayez d'ajuster vos filtres</p>
              </div>
            } @else {
              <div class="grid [grid-template-columns:repeat(auto-fill,minmax(260px,1fr))] gap-8 items-start">
                @for (product of visibleProducts(); track product.id) {
                  <a [routerLink]="['/products', product.id]"
                    class="group block max-w-[360px]">
                    <div class="relative mb-4">
                      <div class="relative z-10 w-full overflow-hidden rounded-[24px] border border-white/10 bg-[#161616]" style="aspect-ratio: 1 / 1;" [style.background]="getGradient(product.id)">
                        @if (product.previewUrl) {
                          <img [src]="product.previewUrl" [alt]="product.titre" class="absolute inset-0 h-full w-full object-cover object-center"/>
                        } @else {
                          <div class="absolute inset-0 flex items-center justify-center text-white/20">
                            <svg class="w-14 h-14" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
                            </svg>
                          </div>
                        }

                        <div class="absolute inset-0 bg-black/0 transition-all duration-200 group-hover:bg-black/20"></div>

                        <div class="absolute inset-0 flex items-center justify-center opacity-0 transition-all duration-200 group-hover:opacity-100">
                          <div class="flex h-14 w-14 items-center justify-center rounded-full bg-black/45 backdrop-blur-sm">
                            <svg class="h-6 w-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M8 5v14l11-7z"/>
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div class="min-w-0 px-1">
                      <h3 class="mb-1 truncate text-2xl font-semibold leading-tight text-white transition-colors group-hover:text-red-300">
                        {{ product.titre }}
                      </h3>
                      <div class="mb-4 flex min-w-0 items-center gap-2 text-sm text-gray-400">
                        @if (product.seller?.nom) {
                          <button type="button" (click)="goToSellerProfile($event, product.seller!.id)"
                            class="truncate transition-colors hover:text-white">
                            {{ product.seller!.nom }}
                          </button>
                        } @else {
                          <span class="truncate">Vendeur inconnu</span>
                        }
                        <span class="text-gray-600">•</span>
                        <span class="truncate text-gray-500">{{ product.genre?.label || 'Pack premium' }}</span>
                      </div>

                      <div class="mb-4 flex items-center justify-between gap-3">
                        <div class="flex flex-wrap items-center gap-1.5">
                          <span class="rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-medium text-gray-300">{{ product.categorie?.label }}</span>
                          <span class="rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-medium text-gray-400">{{ product.genre?.label }}</span>
                        </div>
                        @if (product.seller?.id) {
                          <button type="button" (click)="goToSellerProfile($event, product.seller!.id)"
                            class="flex-shrink-0 rounded-full border border-white/10 px-3 py-1 text-[11px] font-medium text-gray-300 transition hover:border-white/20 hover:text-white">
                              Vendeur
                          </button>
                        }
                      </div>
                    </div>

                    <div class="px-1">
                      <div class="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-500/70 px-4 py-3 text-center text-xl font-semibold text-white transition-colors group-hover:border-red-400">
                        <svg class="h-5 w-5 text-white/90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m1.6 8L5.4 5M7 13l-1 5h12m-8 0a1 1 0 100 2 1 1 0 000-2zm8 0a1 1 0 100 2 1 1 0 000-2z"/>
                        </svg>
                        <span>{{ formatProductPrice(product.prix) }}</span>
                      </div>
                    </div>
                  </a>
                }
              </div>

              @if (hasMoreProducts()) {
                <div class="flex items-center justify-center py-10">
                  <div class="inline-flex items-center gap-3 rounded-full border border-white/8 px-4 py-2 text-sm text-gray-400">
                    <span class="inline-block h-4 w-4 rounded-full border-2 border-white/10 border-t-red-500 animate-spin"></span>
                    Chargement…
                  </div>
                </div>
              }
            }
          </div>
        </div>
      </div>
    </div>
  `
})
export class ProductsListComponent implements OnInit {
  private static readonly PRODUCTS_BATCH_SIZE = 8;
  private productService = inject(ProductService);
  private referenceService = inject(ReferenceService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  allProducts = signal<Product[]>([]);
  filteredProducts = signal<Product[]>([]);
  visibleCount = signal(ProductsListComponent.PRODUCTS_BATCH_SIZE);
  categories = signal<ReferenceItem[]>([]);
  genres = signal<ReferenceItem[]>([]);
  loading = signal(true);

  visibleProducts = computed(() => this.filteredProducts().slice(0, this.visibleCount()));
  hasMoreProducts = computed(() => this.visibleCount() < this.filteredProducts().length);

  searchQuery = '';
  selectedCategory: string | null = null;
  selectedGenre: string | null = null;
  sortBy = 'newest';

  ngOnInit(): void {
    this.referenceService.getCategories().subscribe(data => this.categories.set(data));
    this.referenceService.getGenres().subscribe(data => this.genres.set(data));

    this.route.queryParams.subscribe(params => {
      this.searchQuery = params['q'] || '';
      this.selectedCategory = params['category'] || null;
      this.selectedGenre = params['genre'] || null;
      this.loadProducts();
    });
  }

  loadProducts(): void {
    this.loading.set(true);
    this.productService.getAll().subscribe({
      next: (data) => {
        this.allProducts.set(data);
        this.filterProducts();
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  filterProducts(): void {
    let result = [...this.allProducts()];

    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter((p) =>
        p.titre.toLowerCase().includes(q)
        || p.description.toLowerCase().includes(q)
        || p.seller?.nom?.toLowerCase().includes(q)
        || p.categorie?.label?.toLowerCase().includes(q)
        || p.genre?.label?.toLowerCase().includes(q)
      );
    }

    if (this.selectedCategory) {
      result = result.filter(p => p.categorie?.code === this.selectedCategory);
    }

    if (this.selectedGenre) {
      result = result.filter(p => p.genre?.code === this.selectedGenre);
    }

    if (this.sortBy === 'price_asc') result.sort((a, b) => a.prix - b.prix);
    if (this.sortBy === 'price_desc') result.sort((a, b) => b.prix - a.prix);
    if (this.sortBy === 'newest') result.sort((a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime());

    this.visibleCount.set(ProductsListComponent.PRODUCTS_BATCH_SIZE);
    this.filteredProducts.set(result);
    this.fillViewportIfNeeded();
  }

  selectCategory(code: string | null): void {
    this.selectedCategory = code;
    this.filterProducts();
  }

  selectGenre(code: string | null): void {
    this.selectedGenre = code;
    this.filterProducts();
  }

  sortedGenres(): ReferenceItem[] {
    return [...this.genres()].sort((a, b) => a.label.localeCompare(b.label));
  }

  goToSellerProfile(event: Event, sellerId: number): void {
    event.preventDefault();
    event.stopPropagation();
    this.router.navigate(['/sellers', sellerId]);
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

  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (this.loading() || !this.hasMoreProducts() || typeof window === 'undefined') {
      return;
    }

    const isNearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 260;
    if (isNearBottom) {
      this.loadMoreProducts();
    }
  }

  private loadMoreProducts(): void {
    this.visibleCount.update((count) => Math.min(
      count + ProductsListComponent.PRODUCTS_BATCH_SIZE,
      this.filteredProducts().length
    ));
  }

  private fillViewportIfNeeded(): void {
    if (typeof window === 'undefined') {
      return;
    }

    setTimeout(() => {
      while (
        this.visibleCount() < this.filteredProducts().length
        && document.documentElement.scrollHeight <= window.innerHeight + 160
      ) {
        this.loadMoreProducts();
      }
    }, 0);
  }
}
