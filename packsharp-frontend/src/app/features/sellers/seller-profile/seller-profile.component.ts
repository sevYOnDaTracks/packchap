import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { Product, PublicSellerProfile } from '../../../core/models/product.model';

type CatalogSort = 'recent' | 'priceAsc' | 'priceDesc' | 'title';

interface SellerCategorySection {
  label: string;
  code: string;
  products: Product[];
}

@Component({
  selector: 'app-seller-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="bg-[#0a0a0a] min-h-screen">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      @if (loading()) {
        <div class="flex min-h-[420px] items-center justify-center">
          <div class="flex flex-col items-center gap-4">
            <div class="h-12 w-12 animate-spin rounded-full border-4 border-white/8 border-t-red-500"></div>
            <p class="text-sm text-gray-500">Chargement du profil vendeur...</p>
          </div>
        </div>
      } @else if (seller()) {
        <nav class="mb-8 flex items-center gap-2 text-sm text-gray-500">
          <a routerLink="/" class="transition hover:text-white">Accueil</a>
          <span>/</span>
          <a routerLink="/products" class="transition hover:text-white">Catalogue</a>
          <span>/</span>
          <span class="text-gray-300">{{ seller()!.nom }}</span>
        </nav>

        <section class="overflow-hidden rounded-3xl border border-white/8 bg-[#141414]">
          <div class="h-52 sm:h-64">
            @if (seller()!.coverImageUrl) {
              <img [src]="seller()!.coverImageUrl" [alt]="seller()!.nom" class="h-full w-full object-cover" />
            } @else {
              <div class="h-full w-full bg-[radial-gradient(circle_at_top_left,rgba(239,68,68,0.18),transparent_32%),linear-gradient(180deg,#1f2937_0%,#111827_100%)]"></div>
            }
          </div>

          <div class="border-t border-white/8 px-6 py-6 sm:px-8">
            <div class="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div class="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div class="shrink-0">
                  @if (seller()!.profileImageUrl) {
                    <img [src]="seller()!.profileImageUrl" [alt]="seller()!.nom" class="h-24 w-24 rounded-3xl border border-white/8 object-cover shadow-xl shadow-black/20 sm:h-28 sm:w-28" />
                  } @else {
                    <div class="flex h-24 w-24 items-center justify-center rounded-3xl border border-white/8 bg-red-500/10 text-4xl font-bold text-red-300 shadow-xl shadow-black/20 sm:h-28 sm:w-28">
                      {{ initials() }}
                    </div>
                  }
                </div>

                <div>
                  <p class="mb-2 text-xs uppercase tracking-[0.2em] text-red-300">Profil vendeur</p>
                  <h1 class="text-3xl font-bold text-white sm:text-4xl">{{ seller()!.nom }}</h1>
                  <p class="mt-2 text-sm text-gray-400">{{ memberSince() }}</p>
                  <p class="mt-4 max-w-3xl text-sm leading-7 text-gray-300">
                    {{ seller()!.bio || defaultBio() }}
                  </p>

                  @if (socialLinks().length > 0) {
                    <div class="mt-4 flex flex-wrap gap-3">
                      @for (link of socialLinks(); track link.label) {
                        <a
                          [href]="link.url"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm font-medium text-gray-200 transition hover:border-red-500 hover:text-white"
                        >
                          <span class="h-2 w-2 rounded-full bg-red-400"></span>
                          {{ link.label }}
                        </a>
                      }
                    </div>
                  }
                </div>
              </div>

              <div class="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:w-[420px]">
                <div class="rounded-2xl border border-white/8 bg-[#0d0d0d]/70 px-4 py-4 text-center">
                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Produits</p>
                  <p class="mt-1 text-xl font-semibold text-white">{{ seller()!.totalApprovedProducts }}</p>
                </div>
                <div class="rounded-2xl border border-white/8 bg-[#0d0d0d]/70 px-4 py-4 text-center">
                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Ventes</p>
                  <p class="mt-1 text-xl font-semibold text-white">{{ seller()!.totalSales }}</p>
                </div>
                <div class="rounded-2xl border border-white/8 bg-[#0d0d0d]/70 px-4 py-4 text-center">
                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Categories</p>
                  <p class="mt-1 text-xl font-semibold text-white">{{ seller()!.totalCategories }}</p>
                </div>
                <div class="rounded-2xl border border-white/8 bg-[#0d0d0d]/70 px-4 py-4 text-center">
                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Genres</p>
                  <p class="mt-1 text-xl font-semibold text-white">{{ seller()!.totalGenres }}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="mt-8 grid gap-8 xl:grid-cols-[280px_minmax(0,1fr)]">
          <aside class="space-y-6">
            <div class="rounded-3xl border border-white/8 bg-[#141414] p-5">
              <h2 class="text-lg font-semibold text-white">Contact</h2>
              <div class="mt-4 space-y-4">
                <div>
                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Email</p>
                  <p class="mt-1 break-all text-sm text-gray-200">{{ seller()!.email }}</p>
                </div>
                <div>
                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Telephone</p>
                  <p class="mt-1 text-sm text-gray-200">{{ seller()!.telephone || 'Non renseigne' }}</p>
                </div>
                <div>
                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Adresse</p>
                  <p class="mt-1 text-sm text-gray-200">{{ seller()!.adresse || 'Non renseignee' }}</p>
                </div>
                <div>
                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Derniere sortie</p>
                  <p class="mt-1 text-sm text-gray-200">{{ latestReleaseLabel() }}</p>
                </div>
                <div>
                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Role</p>
                  <p class="mt-1 text-sm text-gray-200">{{ roleLabel() }}</p>
                </div>
              </div>
            </div>
          </aside>

          <div>
            <div class="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p class="mb-2 text-xs uppercase tracking-[0.18em] text-gray-500">Catalogue public</p>
                <h2 class="text-3xl font-bold text-white">Produits de {{ seller()!.nom }}</h2>
                <p class="mt-2 text-sm text-gray-500">{{ filteredProducts().length }} produit(s) affiche(s) sur {{ seller()!.products.length }}</p>
              </div>

              <div class="grid gap-3 sm:grid-cols-[minmax(280px,1fr)_220px]">
                <div class="relative">
                  <div class="pointer-events-none absolute inset-y-0 left-4 flex items-center text-gray-500">
                    <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z"/>
                    </svg>
                  </div>
                  <input
                    [ngModel]="catalogSearch()"
                    (ngModelChange)="catalogSearch.set($event)"
                    type="text"
                    placeholder="Rechercher un titre, genre ou categorie..."
                    class="w-full rounded-2xl border border-white/8 bg-[#141414] py-3 pl-11 pr-4 text-sm text-white outline-none transition focus:border-red-500"
                  />
                </div>

                <select
                  [ngModel]="catalogSort()"
                  (ngModelChange)="catalogSort.set($event)"
                  class="rounded-2xl border border-white/8 bg-[#141414] px-4 py-3 text-sm text-white outline-none transition focus:border-red-500"
                >
                  <option value="recent">Plus recents</option>
                  <option value="priceAsc">Prix croissant</option>
                  <option value="priceDesc">Prix decroissant</option>
                  <option value="title">Titre A-Z</option>
                </select>
              </div>
            </div>

            @if (categorySections().length === 0) {
              <div class="rounded-3xl border border-white/8 bg-[#141414] p-10 text-center">
                <h3 class="text-xl font-semibold text-white">Aucun produit ne correspond</h3>
                <p class="mt-2 text-gray-500">Essayez un autre mot-cle ou changez le tri du catalogue.</p>
              </div>
            } @else {
              <div class="space-y-10">
                @for (section of categorySections(); track section.code) {
                  <section>
                    <div class="mb-5 flex items-end justify-between gap-4">
                      <div>
                        <h3 class="text-2xl font-bold text-white">{{ section.label }}</h3>
                        <p class="mt-1 text-sm text-gray-500">{{ section.products.length }} produit(s)</p>
                      </div>
                    </div>

                    <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
                      @for (product of section.products; track product.id) {
                        <a [routerLink]="['/products', product.id]" class="group overflow-hidden rounded-3xl border border-white/8 bg-[#141414] transition hover:-translate-y-1 hover:border-red-500/30 hover:shadow-2xl hover:shadow-red-500/10">
                          <div class="grid md:grid-cols-[220px_minmax(0,1fr)]">
                            <div class="relative overflow-hidden" [style.background]="getGradient(product.id)">
                              @if (product.previewUrl) {
                                <img [src]="product.previewUrl" [alt]="product.titre" class="h-full w-full object-cover transition duration-300 group-hover:scale-[1.04]" />
                              } @else {
                                <div class="flex min-h-[220px] items-center justify-center text-white/20">
                                  <svg class="h-16 w-16" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
                                  </svg>
                                </div>
                              }
                            </div>

                            <div class="flex flex-col justify-between p-5">
                              <div>
                                <div class="flex flex-wrap gap-2">
                                  <span class="rounded-full bg-red-500/10 px-3 py-1 text-xs text-red-300">{{ product.genre?.label || 'Genre' }}</span>
                                  <span class="rounded-full bg-[#1a1a1a] px-3 py-1 text-xs text-gray-300">{{ product.categorie?.label || 'Categorie' }}</span>
                                </div>
                                <h4 class="mt-4 text-2xl font-bold text-white">{{ product.titre }}</h4>
                                <p class="mt-3 line-clamp-3 text-sm leading-6 text-gray-400">{{ product.description || 'Aucune description disponible.' }}</p>
                              </div>

                              <div class="mt-6 flex items-end justify-between gap-4">
                                <div>
                                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Publie</p>
                                  <p class="mt-2 text-sm font-medium text-gray-200">{{ formatRelativeTime(product.dateCreation) }}</p>
                                </div>
                                <div class="rounded-2xl border border-white/8 bg-[#0d0d0d] px-4 py-3 text-right">
                                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Prix</p>
                                  <p class="mt-1 text-lg font-semibold text-white">{{ formatPrice(product.prix) }}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </a>
                      }
                    </div>
                  </section>
                }
              </div>
            }
          </div>
        </section>
      } @else {
        <div class="rounded-2xl border border-white/8 bg-[#141414] p-12 text-center">
          <h2 class="text-2xl font-bold text-white">Profil introuvable</h2>
          <p class="mt-2 text-gray-500">Ce vendeur n existe pas ou n a pas encore de profil public.</p>
          <a routerLink="/products" class="mt-6 inline-flex rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-500">
            Retour au catalogue
          </a>
        </div>
      }
    </div>
  `,
})
export class SellerProfileComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);

  seller = signal<PublicSellerProfile | null>(null);
  loading = signal(true);
  catalogSearch = signal('');
  catalogSort = signal<CatalogSort>('recent');

  readonly initials = computed(() => {
    const name = this.seller()?.nom?.trim() || '';
    if (!name) {
      return 'P';
    }

    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');
  });

  readonly socialLinks = computed(() => {
    const seller = this.seller();
    if (!seller) {
      return [];
    }

    return [
      { label: 'Instagram', url: seller.instagramUrl },
      { label: 'TikTok', url: seller.tiktokUrl },
      { label: 'YouTube', url: seller.youtubeUrl },
      { label: 'BeatStars', url: seller.beatstarsUrl },
    ].filter((link): link is { label: string; url: string } => !!link.url);
  });

  readonly filteredProducts = computed(() => {
    const seller = this.seller();
    if (!seller) {
      return [];
    }

    const query = this.catalogSearch().trim().toLowerCase();
    const sort = this.catalogSort();
    const filtered = seller.products.filter((product) => {
      if (!query) {
        return true;
      }

      return [
        product.titre,
        product.description,
        product.genre?.label,
        product.categorie?.label,
      ].some((value) => value?.toLowerCase().includes(query));
    });

    return [...filtered].sort((left, right) => {
      switch (sort) {
        case 'priceAsc':
          return left.prix - right.prix;
        case 'priceDesc':
          return right.prix - left.prix;
        case 'title':
          return left.titre.localeCompare(right.titre, 'fr');
        case 'recent':
        default:
          return new Date(right.dateCreation).getTime() - new Date(left.dateCreation).getTime();
      }
    });
  });

  readonly categorySections = computed<SellerCategorySection[]>(() => {
    const groups = new Map<string, SellerCategorySection>();

    for (const product of this.filteredProducts()) {
      const label = product.categorie?.label || 'Autres produits';
      const code = product.categorie?.code || label;
      const existing = groups.get(code);

      if (existing) {
        existing.products.push(product);
      } else {
        groups.set(code, {
          label,
          code,
          products: [product],
        });
      }
    }

    return Array.from(groups.values());
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isFinite(id) || id <= 0) {
      this.loading.set(false);
      return;
    }

    this.productService.getSellerProfile(id).subscribe({
      next: (seller) => {
        this.seller.set(seller);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  roleLabel(): string {
    return this.seller()?.role === 'ADMIN' ? 'Administrateur vendeur' : 'Vendeur';
  }

  defaultBio(): string {
    const name = this.seller()?.nom || 'Ce vendeur';
    return `${name} partage ses packs, presets et releases dans un catalogue public. Explorez ses univers sonores et ses sorties les plus recentes.`;
  }

  latestReleaseLabel(): string {
    const dateValue = this.seller()?.latestReleaseAt;
    if (!dateValue) {
      return 'Aucune sortie recente';
    }

    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) {
      return 'Aucune sortie recente';
    }

    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  memberSince(): string {
    const createdAt = this.seller()?.dateCreation;
    if (!createdAt) {
      return 'Membre Packsharp';
    }

    const date = new Date(createdAt);
    if (Number.isNaN(date.getTime())) {
      return 'Membre Packsharp';
    }

    return `Membre depuis ${date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`;
  }

  formatPrice(price: number): string {
    if (!Number.isFinite(price) || price <= 0) {
      return 'Prix indisponible';
    }

    return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(price)} XOF`;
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
    ];

    return gradients[id % gradients.length];
  }
}
