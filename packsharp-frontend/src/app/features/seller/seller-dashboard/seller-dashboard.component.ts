import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { ReferenceService } from '../../../core/services/reference.service';
import { Product, ReferenceItem } from '../../../core/models/product.model';

@Component({
  selector: 'app-seller-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="bg-[#0a0a0a] min-h-screen">
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-3xl font-bold text-white mb-1">Tableau de bord vendeur</h1>
          <p class="text-gray-500">Gerez vos produits et accedez a votre espace ventes</p>
        </div>
        <div class="flex items-center gap-3">
          <a routerLink="/seller/sales" class="inline-flex items-center gap-2 rounded-xl border border-white/8 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-white/10 hover:text-white">
            Voir mes ventes
          </a>
          <button (click)="showForm.set(true)" class="bg-red-600 hover:bg-red-500 text-white font-medium px-5 py-2.5 rounded-xl transition-colors flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
            </svg>
            Ajouter un produit
          </button>
        </div>
      </div>

      <!-- Create/Edit Product Modal -->
      @if (showForm()) {
        <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div class="bg-[#141414] border border-white/8 rounded-2xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-bold text-white">{{ editingProduct ? 'Modifier le produit' : 'Nouveau produit' }}</h2>
              <button (click)="closeForm()" class="text-gray-500 hover:text-white">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <form (ngSubmit)="submitProduct()" class="space-y-4">
              <div>
                <label class="block text-sm text-gray-400 mb-1">Titre</label>
                <input [(ngModel)]="form.titre" name="titre" required
                  class="w-full bg-[#1a1a1a] border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-red-500"/>
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">Description</label>
                <textarea [(ngModel)]="form.description" name="description" required rows="3"
                  class="w-full bg-[#1a1a1a] border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-red-500 resize-none"></textarea>
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">Prix (XOF)</label>
                <input type="number" [(ngModel)]="form.prix" name="prix" required min="3500" max="30000" step="1"
                  class="w-full bg-[#1a1a1a] border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-red-500"/>
                <p class="text-xs text-gray-500 mt-2">Le prix doit etre compris entre 3500 et 30000 XOF.</p>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm text-gray-400 mb-1">Categorie</label>
                  <select [(ngModel)]="form.categorieId" name="categorieId" required
                    class="w-full bg-[#1a1a1a] border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-red-500">
                    <option [ngValue]="null">Selectionner...</option>
                    @for (cat of categories(); track cat.id) {
                      <option [ngValue]="cat.id">{{ cat.label }}</option>
                    }
                  </select>
                </div>
                <div>
                  <label class="block text-sm text-gray-400 mb-1">Genre</label>
                  <select [(ngModel)]="form.genreId" name="genreId" required
                    class="w-full bg-[#1a1a1a] border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-red-500">
                    <option [ngValue]="null">Selectionner...</option>
                    @for (genre of genres(); track genre.id) {
                      <option [ngValue]="genre.id">{{ genre.label }}</option>
                    }
                  </select>
                </div>
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">URL du fichier</label>
                <input [(ngModel)]="form.fileUrl" name="fileUrl" required type="url"
                  placeholder="https://..."
                  class="w-full bg-[#1a1a1a] border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-red-500"/>
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">Image de couverture</label>
                <input type="file" accept="image/*" (change)="onPreviewImageSelected($event)"
                  class="w-full bg-[#1a1a1a] border border-white/10 rounded-xl px-4 py-2.5 text-white file:mr-4 file:border-0 file:bg-red-600 file:px-3 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-red-500"/>
                <p class="text-xs text-gray-500 mt-2">Televersez une image JPG, PNG, WEBP ou GIF. Taille max : 10 MB.</p>
                @if (uploadingPreview()) {
                  <p class="text-xs text-red-300 mt-2">Televersement de l image...</p>
                }
                @if (previewUploadError()) {
                  <p class="text-xs text-red-400 mt-2">{{ previewUploadError() }}</p>
                }
                @if (form.previewUrl) {
                  <div class="mt-3 border border-white/8 rounded-xl overflow-hidden bg-[#0d0d0d]">
                    <img [src]="form.previewUrl" [alt]="form.titre || 'Preview image'" class="w-full h-48 object-cover"/>
                  </div>
                }
              </div>

              @if (formError()) {
                <div class="bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                  <p class="text-red-400 text-sm">{{ formError() }}</p>
                </div>
              }

              <div class="flex gap-3 pt-2">
                <button type="button" (click)="closeForm()" class="flex-1 bg-[#1a1a1a] hover:bg-white/8 text-white py-3 rounded-xl transition-colors">Annuler</button>
                <button type="submit" [disabled]="submitting() || uploadingPreview()" class="flex-1 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white py-3 rounded-xl transition-colors font-medium">
                  {{ uploadingPreview() ? 'Televersement...' : (submitting() ? 'Enregistrement...' : (editingProduct ? 'Mettre a jour' : 'Creer')) }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Products Table -->
      <div class="bg-[#141414] border border-white/8 rounded-2xl overflow-hidden">
        <div class="p-6 border-b border-white/8">
          <h2 class="text-lg font-semibold text-white">Vos produits</h2>
        </div>

        @if (loading()) {
          <div class="p-6 space-y-3">
            @for (i of [1,2,3]; track i) {
              <div class="animate-pulse h-16 bg-[#1a1a1a] rounded-xl"></div>
            }
          </div>
        } @else if (products().length === 0) {
          <div class="p-12 text-center">
            <p class="text-gray-500 mb-4">Vous n avez encore ajoute aucun produit</p>
            <button (click)="showForm.set(true)" class="bg-red-600 hover:bg-red-500 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-colors">Ajouter votre premier produit</button>
          </div>
        } @else {
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="border-b border-white/8">
                  <th class="text-left text-xs text-gray-500 uppercase tracking-wide px-6 py-3">Produit</th>
                  <th class="text-left text-xs text-gray-500 uppercase tracking-wide px-6 py-3">Prix</th>
                  <th class="text-left text-xs text-gray-500 uppercase tracking-wide px-6 py-3">Statut</th>
                  <th class="text-left text-xs text-gray-500 uppercase tracking-wide px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-white/8">
                @for (product of products(); track product.id) {
                  <tr class="hover:bg-[#1a1a1a]/50 transition-colors">
                    <td class="px-6 py-4">
                      <div class="flex items-center gap-4 min-w-[280px]">
                        @if (product.previewUrl) {
                          <img [src]="product.previewUrl" [alt]="product.titre" class="h-16 w-16 rounded-xl object-cover border border-white/8 bg-[#0d0d0d]"/>
                        } @else {
                          <div class="h-16 w-16 rounded-xl border border-white/8 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center text-gray-500">
                            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2 1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                            </svg>
                          </div>
                        }
                        <div class="min-w-0">
                          <div class="font-medium text-white truncate">{{ product.titre }}</div>
                          <div class="text-xs text-gray-500">{{ product.categorie?.label || 'Categorie inconnue' }} · {{ product.genre?.label || 'Genre inconnu' }}</div>
                        </div>
                      </div>
                    </td>
                    <td class="px-6 py-4 text-white font-medium whitespace-nowrap">{{ formatProductPrice(product.prix) }}</td>
                    <td class="px-6 py-4">
                      <span [class]="statusClasses(product.status)" class="text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap">
                        {{ statusLabel(product.status) }}
                      </span>
                    </td>
                    <td class="px-6 py-4">
                      <div class="flex items-center gap-2">
                        <button
                          (click)="editProduct(product)"
                          class="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-yellow-500/20 bg-yellow-500/10 text-yellow-300 transition hover:border-yellow-400/40 hover:bg-yellow-500/20 hover:text-yellow-200"
                          title="Modifier"
                          aria-label="Modifier"
                        >
                          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5M16.5 3.5a2.121 2.121 0 013 3L12 14l-4 1 1-4 7.5-7.5z"/>
                          </svg>
                        </button>
                        <button
                          (click)="deleteProduct(product.id)"
                          class="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-300 transition hover:border-red-400/40 hover:bg-red-500/20 hover:text-red-200"
                          title="Supprimer"
                          aria-label="Supprimer"
                        >
                          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3m-7 0h8"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
  `
})
export class SellerDashboardComponent implements OnInit {
  private static readonly MAX_PREVIEW_SIZE_BYTES = 10 * 1024 * 1024;
  private static readonly ALLOWED_PREVIEW_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  private static readonly MIN_PRICE_XOF = 3500;
  private static readonly MAX_PRICE_XOF = 30000;

  private productService = inject(ProductService);
  private referenceService = inject(ReferenceService);

  products = signal<Product[]>([]);
  categories = signal<ReferenceItem[]>([]);
  genres = signal<ReferenceItem[]>([]);
  loading = signal(true);
  showForm = signal(false);
  submitting = signal(false);
  uploadingPreview = signal(false);
  formError = signal('');
  previewUploadError = signal('');
  editingProduct: Product | null = null;

  form: {
    titre: string;
    description: string;
    prix: number;
    categorieId: number | null;
    genreId: number | null;
    fileUrl: string;
    previewUrl: string;
  } = {
    titre: '',
    description: '',
    prix: 0,
    categorieId: null,
    genreId: null,
    fileUrl: '',
    previewUrl: ''
  };

  ngOnInit(): void {
    this.loadProducts();
    this.referenceService.getCategories().subscribe(d => this.categories.set(d));
    this.referenceService.getGenres().subscribe(d => this.genres.set(d));
  }

  loadProducts(): void {
    this.productService.getMyProducts().subscribe({
      next: (data) => { this.products.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  editProduct(product: Product): void {
    this.editingProduct = product;
    this.form = {
      titre: product.titre,
      description: product.description,
      prix: product.prix,
      categorieId: product.categorie?.id ?? null,
      genreId: product.genre?.id ?? null,
      fileUrl: product.fileUrl,
      previewUrl: product.previewUrl || ''
    };
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingProduct = null;
    this.formError.set('');
    this.previewUploadError.set('');
    this.form = { titre: '', description: '', prix: 0, categorieId: null, genreId: null, fileUrl: '', previewUrl: '' };
  }

  submitProduct(): void {
    if (this.form.prix < SellerDashboardComponent.MIN_PRICE_XOF || this.form.prix > SellerDashboardComponent.MAX_PRICE_XOF) {
      this.formError.set('Le prix doit etre compris entre 3500 et 30000 XOF');
      return;
    }

    this.submitting.set(true);
    this.formError.set('');
    const obs = this.editingProduct
      ? this.productService.update(this.editingProduct.id, this.form as any)
      : this.productService.create(this.form as any);

    obs.subscribe({
      next: () => { this.loadProducts(); this.closeForm(); this.submitting.set(false); },
      error: (err: any) => { this.formError.set(err.error?.message || 'Erreur lors de l enregistrement du produit'); this.submitting.set(false); }
    });
  }

  deleteProduct(id: number): void {
    if (!confirm('Supprimer ce produit ?')) return;
    this.productService.delete(id).subscribe(() => this.loadProducts());
  }

  onPreviewImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.previewUploadError.set('');
    if (!SellerDashboardComponent.ALLOWED_PREVIEW_TYPES.includes(file.type)) {
      this.previewUploadError.set('Format non pris en charge. Utilisez JPG, PNG, WEBP ou GIF.');
      input.value = '';
      return;
    }

    if (file.size > SellerDashboardComponent.MAX_PREVIEW_SIZE_BYTES) {
      this.previewUploadError.set('Image trop lourde. Taille maximale : 10 MB.');
      input.value = '';
      return;
    }

    this.uploadingPreview.set(true);

    this.productService.uploadPreviewImage(file).subscribe({
      next: (response) => {
        this.form.previewUrl = response.url;
        this.uploadingPreview.set(false);
        input.value = '';
      },
      error: (err: any) => {
        this.previewUploadError.set(err.error?.message || 'Erreur lors du televersement de l image');
        this.uploadingPreview.set(false);
        input.value = '';
      }
    });
  }

  formatProductPrice(price: number | null | undefined): string {
    const numericPrice = typeof price === 'number' ? price : Number(price ?? NaN);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return 'Prix indisponible';
    }

    return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(numericPrice)} XOF`;
  }

  statusLabel(status: Product['status'] | string | undefined): string {
    switch ((status || '').toUpperCase()) {
      case 'APPROVED':
        return 'Approuve';
      case 'REJECTED':
        return 'Rejete';
      case 'INACTIVE':
        return 'Inactif';
      case 'PENDING':
      default:
        return 'En attente';
    }
  }

  statusClasses(status: Product['status'] | string | undefined): string {
    switch ((status || '').toUpperCase()) {
      case 'APPROVED':
        return 'bg-green-500/10 text-green-400';
      case 'REJECTED':
        return 'bg-red-500/10 text-red-400';
      case 'INACTIVE':
        return 'bg-gray-500/10 text-gray-400';
      case 'PENDING':
      default:
        return 'bg-yellow-500/10 text-yellow-400';
    }
  }
}
