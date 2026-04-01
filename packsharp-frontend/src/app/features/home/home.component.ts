import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { ReferenceService } from '../../core/services/reference.service';
import { Product, ReferenceItem } from '../../core/models/product.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <!-- ===== HERO ===== -->
    <section class="relative bg-[#0a0a0a] overflow-hidden">
      <!-- Subtle noise texture overlay -->
      <div class="absolute inset-0 opacity-30"
        style="background-image: url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%224%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22 opacity=%220.4%22/%3E%3C/svg%3E');background-size:200px">
      </div>
      <!-- Glow blobs -->
      <div class="absolute -top-40 left-1/4 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div class="absolute top-20 right-1/4 w-80 h-80 bg-red-900/10 rounded-full blur-3xl pointer-events-none"></div>

      <div class="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
        <h1 class="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white mb-4 tracking-tight leading-tight">
          Trouve ton prochain<br>
          <span class="text-red-500">sample pack</span>
        </h1>
        <p class="text-gray-400 text-lg mb-10 max-w-xl mx-auto">
          Des ressources premium conçues par des producteurs professionnels.
        </p>

        <!-- Big search bar -->
        <div class="relative max-w-2xl mx-auto">
          <div class="flex items-center bg-[#1a1a1a] border border-gray-800 rounded-2xl overflow-hidden focus-within:border-red-500 transition-colors shadow-2xl">
            <div class="pl-5 pr-3 text-gray-500 flex-shrink-0">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z"/>
              </svg>
            </div>
            <div class="flex-1 min-w-0 border-x border-gray-800/80">
              <input
                [(ngModel)]="searchQuery"
                (keyup.enter)="goSearch()"
                placeholder="Rechercher par nom, genre, producteur…"
                class="packsharp-search-input flex w-full border-0 bg-transparent py-4 px-4 text-white placeholder-gray-500 outline-none text-sm"
              />
            </div>
            <button (click)="goSearch()" class="m-2 bg-red-600 hover:bg-red-500 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors text-sm flex-shrink-0">
              Rechercher
            </button>
          </div>
        </div>

        <!-- Quick genre tags under search -->
        <div class="flex flex-wrap justify-center gap-2 mt-5">
          @for (genre of genres().slice(0, 6); track genre.id) {
            <button (click)="goSearchGenre(genre.code)"
              class="text-xs text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-full transition-colors">
              {{ genre.label }}
            </button>
          }
        </div>
      </div>
    </section>

    <!-- ===== TABS + FILTERS ===== -->
    <section class="bg-[#0d0d0d] border-b border-gray-800/60">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between">
          <!-- Tabs -->
          <div class="flex -mb-px">
            @for (tab of tabs; track tab.id) {
              <button (click)="activeTab.set(tab.id)"
                class="px-5 py-4 text-sm font-medium border-b-2 transition-colors"
                [class]="activeTab() === tab.id
                  ? 'border-red-500 text-white'
                  : 'border-transparent text-gray-500 hover:text-gray-300'">
                {{ tab.label }}
              </button>
            }
          </div>
          <!-- Category filter (desktop) -->
          <div class="hidden md:flex items-center gap-2 py-3">
            <button (click)="selectedCategory.set(null)"
              class="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
              [class]="!selectedCategory() ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white'">
              Tout
            </button>
            @for (cat of categories(); track cat.id) {
              <button (click)="selectedCategory.set(cat.code)"
                class="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
                [class]="selectedCategory() === cat.code ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white'">
                {{ cat.label }}
              </button>
            }
          </div>
        </div>
      </div>
    </section>

    <!-- ===== PRODUCTS GRID ===== -->
    <section class="bg-[#0a0a0a] min-h-screen">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <!-- Mobile category filter pills -->
        <div class="flex md:hidden gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
          <button (click)="selectedCategory.set(null)"
            class="flex-shrink-0 px-4 py-2 rounded-full text-xs font-medium transition-colors"
            [class]="!selectedCategory() ? 'bg-red-600 text-white' : 'bg-gray-900 text-gray-400 border border-gray-800'">
            Tout
          </button>
          @for (cat of categories(); track cat.id) {
            <button (click)="selectedCategory.set(cat.code)"
              class="flex-shrink-0 px-4 py-2 rounded-full text-xs font-medium transition-colors"
              [class]="selectedCategory() === cat.code ? 'bg-red-600 text-white' : 'bg-gray-900 text-gray-400 border border-gray-800'">
              {{ cat.label }}
            </button>
          }
        </div>

        <!-- Results count -->
        <div class="flex items-center justify-between mb-6">
          <p class="text-gray-500 text-sm">
            @if (!loading()) {
              <span class="text-white font-medium">{{ displayedProducts().length }}</span> packs disponibles
            }
          </p>
          <a routerLink="/products" class="text-red-400 hover:text-red-300 text-sm font-medium transition-colors">
            Voir tout le catalogue →
          </a>
        </div>

        @if (loading()) {
          <!-- Skeleton grid -->
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            @for (i of [1,2,3,4,5,6,7,8,9,10,11,12]; track i) {
              <div class="animate-pulse">
                <div class="aspect-square bg-gray-800 rounded-xl mb-3"></div>
                <div class="h-3 bg-gray-800 rounded w-3/4 mb-2"></div>
                <div class="h-3 bg-gray-800 rounded w-1/2"></div>
              </div>
            }
          </div>
        } @else if (displayedProducts().length === 0) {
          <div class="py-32 text-center">
            <div class="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg class="w-8 h-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
              </svg>
            </div>
            <p class="text-gray-500 mb-2">Aucun pack trouvé</p>
            <button (click)="selectedCategory.set(null)" class="text-red-400 hover:text-red-300 text-sm">Effacer le filtre</button>
          </div>
        } @else {
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 items-start">
            @for (product of displayedProducts(); track product.id) {
              <a [routerLink]="['/products', product.id]" class="group block min-w-0 cursor-pointer">
                <div class="rounded-2xl border border-white/5 bg-[#111111]/80 p-3 transition-all duration-200 group-hover:border-red-500/20 group-hover:bg-[#151515]">
                  <!-- Cover art -->
                  <div class="w-full rounded-xl overflow-hidden relative mb-3 bg-[#151515]" style="aspect-ratio: 1 / 1;"
                    [style.background]="getGradient(product.id)">
                    @if (product.previewUrl) {
                      <img [src]="product.previewUrl" [alt]="product.titre" class="absolute inset-0 h-full w-full object-cover object-center"/>
                    } @else {
                      <div class="absolute inset-0 flex items-center justify-center text-white/20">
                        <svg class="h-10 w-10" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
                        </svg>
                      </div>
                    }
                    <div class="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-all duration-200"></div>
                    <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 scale-75 group-hover:scale-100">
                      <div class="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-xl">
                        <svg class="w-5 h-5 text-black ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z"/>
                        </svg>
                      </div>
                    </div>
                    <div class="absolute top-2 left-2">
                      <span class="bg-black/60 backdrop-blur-sm text-[10px] text-gray-300 px-2 py-0.5 rounded-full">
                        {{ product.categorie?.label }}
                      </span>
                    </div>
                  </div>

                  <!-- Meta -->
                  <div>
                    <h3 class="text-white text-xs font-semibold truncate leading-tight mb-0.5 group-hover:text-red-400 transition-colors">
                      {{ product.titre }}
                    </h3>
                    <p class="text-gray-500 text-[11px] truncate">
                      @if (product.seller?.nom) {
                        <button type="button" (click)="goToSellerProfile($event, product.seller!.id)"
                          class="hover:text-gray-300 transition-colors">
                          {{ product.seller!.nom }}
                        </button>
                        <span class="mx-1">·</span>
                      }
                      {{ product.genre?.label }}
                    </p>
                    <p class="text-white text-xs font-bold mt-1">
                      {{ product.prix | currency:'XOF':'symbol':'1.0-0':'fr-FR' }}
                    </p>
                  </div>
                </div>
              </a>
            }
          </div>
        }
      </div>
    </section>

    <!-- ===== GENRE BROWSE ===== -->
    <section class="bg-[#0d0d0d] border-t border-gray-800/60 py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between mb-8">
          <h2 class="text-2xl font-bold text-white">Parcourir par genre</h2>
          <a routerLink="/products" class="text-red-400 hover:text-red-300 text-sm transition-colors">Voir tout</a>
        </div>
        <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
          @for (genre of genres(); track genre.id) {
            <a [routerLink]="['/products']" [queryParams]="{genre: genre.code}"
              class="group relative bg-[#1a1a1a] border border-gray-800 hover:border-red-500/50 rounded-xl overflow-hidden cursor-pointer transition-all hover:-translate-y-0.5"
              [style.background]="getGradient(genre.id)">
              <div class="absolute inset-0 bg-black/50 group-hover:bg-black/40 transition-all"></div>
              <div class="relative p-4 text-center">
                <div class="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <svg class="w-4 h-4 text-white/70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
                  </svg>
                </div>
                <span class="text-white text-xs font-semibold">{{ genre.label }}</span>
              </div>
            </a>
          }
        </div>
      </div>
    </section>

    <!-- ===== SELL CTA ===== -->
    <section class="bg-[#0a0a0a] border-t border-gray-800/60 py-20">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="relative bg-gradient-to-br from-[#1a0a0a] via-[#1a0505] to-[#0a0a0a] border border-red-900/30 rounded-3xl p-12 text-center overflow-hidden">
          <div class="absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-80 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>
          <div class="relative">
            <div class="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-full px-4 py-1.5 text-xs text-red-400 mb-6">
              <span class="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse"></span>
              Pour les producteurs
            </div>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-white mb-4">
              Commence à vendre<br>tes packs aujourd'hui
            </h2>
            <p class="text-gray-400 mb-8 max-w-lg mx-auto text-sm">
              Rejoins des centaines de producteurs qui monétisent leurs sample packs, presets VST et loops sur Packsharp.
            </p>
            <div class="flex flex-col sm:flex-row gap-3 justify-center">
              <a routerLink="/auth/register"
                class="bg-red-600 hover:bg-red-500 text-white font-semibold px-8 py-3.5 rounded-xl transition-colors text-sm">
                Créer mon compte gratuit
              </a>
              <a routerLink="/products"
                class="bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold px-8 py-3.5 rounded-xl transition-colors text-sm">
                Explorer le catalogue
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `
})
export class HomeComponent implements OnInit {
  private productService = inject(ProductService);
  private referenceService = inject(ReferenceService);
  private router = inject(Router);

  products = signal<Product[]>([]);
  categories = signal<ReferenceItem[]>([]);
  genres = signal<ReferenceItem[]>([]);
  loading = signal(true);
  activeTab = signal<string>('trending');
  selectedCategory = signal<string | null>(null);
  searchQuery = '';

  tabs = [
    { id: 'trending', label: 'Tendances' },
    { id: 'new', label: 'Nouveaux' },
    { id: 'featured', label: 'Sélection' },
  ];

  displayedProducts = computed(() => {
    let list = [...this.products()];
    const cat = this.selectedCategory();
    if (cat) {
      list = list.filter(p => p.categorie?.code === cat);
    }
    const tab = this.activeTab();
    if (tab === 'new') {
      list = list.sort((a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime());
    } else if (tab === 'featured') {
      list = list.filter(p => p.status === 'APPROVED');
    }
    return list.slice(0, 24);
  });

  ngOnInit(): void {
    this.productService.getAll().subscribe({
      next: (data) => { this.products.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
    this.referenceService.getCategories().subscribe(data => this.categories.set(data));
    this.referenceService.getGenres().subscribe(data => this.genres.set(data));
  }

  goSearch(): void {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/products'], { queryParams: { q: this.searchQuery.trim() } });
    } else {
      this.router.navigate(['/products']);
    }
  }

  goSearchGenre(genreCode: string): void {
    this.router.navigate(['/products'], { queryParams: { genre: genreCode } });
  }

  goToSellerProfile(event: Event, sellerId: number): void {
    event.preventDefault();
    event.stopPropagation();
    this.router.navigate(['/sellers', sellerId]);
  }

  getGradient(id: number): string {
    const gradients = [
      'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
      'linear-gradient(135deg, #064e3b 0%, #047857 100%)',
      'linear-gradient(135deg, #7f1d1d 0%, #b91c1c 100%)',
      'linear-gradient(135deg, #1e3a5f 0%, #1d4ed8 100%)',
      'linear-gradient(135deg, #3b0764 0%, #7c3aed 100%)',
      'linear-gradient(135deg, #164e63 0%, #0891b2 100%)',
      'linear-gradient(135deg, #422006 0%, #d97706 100%)',
      'linear-gradient(135deg, #0c4a6e 0%, #0284c7 100%)',
    ];
    return gradients[id % gradients.length];
  }
}
