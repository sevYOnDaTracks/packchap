import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdminService, UserResponse, ReferenceItem } from '../../../core/services/admin.service';
import { Product } from '../../../core/models/product.model';
import { AdminOrder } from '../../../core/models/order.model';

type Tab = 'products' | 'pending' | 'sales' | 'users' | 'categories' | 'genres' | 'ecommerce';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-white mb-1">Admin Panel</h1>
        <p class="text-gray-500">Manage products, users and references</p>
      </div>

      <!-- Tabs -->
      <div class="flex gap-1 bg-gray-900 border border-gray-800 rounded-xl p-1 mb-8 w-fit">
        <button (click)="setTab('products')" [class]="tabClass('products')">All Products</button>
        <button (click)="setTab('pending')" [class]="tabClass('pending')">
          Pending
          @if (pendingProducts().length > 0) {
            <span class="ml-1.5 bg-yellow-500 text-black text-xs font-bold px-1.5 py-0.5 rounded-full">{{ pendingProducts().length }}</span>
          }
        </button>
        <button (click)="setTab('sales')" [class]="tabClass('sales')">Sales</button>
        <button (click)="setTab('users')" [class]="tabClass('users')">Users</button>
        <button (click)="setTab('categories')" [class]="tabClass('categories')">Categories</button>
        <button (click)="setTab('genres')" [class]="tabClass('genres')">Genres</button>
        <button (click)="setTab('ecommerce')" [class]="tabClass('ecommerce')">E-commerce</button>
      </div>

      @if (toastMessage()) {
        <div class="fixed right-6 top-24 z-50 max-w-sm rounded-2xl border border-green-500/20 bg-green-500/10 px-4 py-3 shadow-2xl shadow-black/30 backdrop-blur">
          <div class="flex items-start gap-3">
            <div class="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-green-500/20 text-green-300">
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
              </svg>
            </div>
            <div class="min-w-0">
              <p class="text-sm font-semibold text-green-200">Commission mise a jour</p>
              <p class="text-sm text-green-100/90">{{ toastMessage() }}</p>
            </div>
          </div>
        </div>
      }

      @if (showProductForm()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" (click)="closeProductForm()">
          <div class="w-full max-w-2xl rounded-2xl border border-gray-800 bg-gray-900 p-6 max-h-[90vh] overflow-y-auto" (click)="$event.stopPropagation()">
            <div class="mb-6 flex items-center justify-between gap-4">
              <h2 class="text-xl font-bold text-white">Edit Seller Product</h2>
              <button type="button" (click)="closeProductForm()" class="text-gray-500 hover:text-white transition-colors">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <form (ngSubmit)="submitProductUpdate()" class="space-y-4">
              <div>
                <label class="block text-sm text-gray-400 mb-1">Title</label>
                <input [(ngModel)]="productForm.titre" name="titre" required
                  class="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-2.5 text-white focus:outline-none focus:border-red-500"/>
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">Description</label>
                <textarea [(ngModel)]="productForm.description" name="description" rows="4" required
                  class="w-full resize-none rounded-xl border border-gray-700 bg-gray-800 px-4 py-2.5 text-white focus:outline-none focus:border-red-500"></textarea>
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">Price (XOF)</label>
                <input type="number" [(ngModel)]="productForm.prix" name="prix" required min="3500" max="30000" step="1"
                  class="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-2.5 text-white focus:outline-none focus:border-red-500"/>
                <p class="mt-2 text-xs text-gray-500">Price must be between 3500 and 30000 XOF.</p>
              </div>
              <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label class="block text-sm text-gray-400 mb-1">Category</label>
                  <select [(ngModel)]="productForm.categorieId" name="categorieId" required
                    class="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-2.5 text-white focus:outline-none focus:border-red-500">
                    <option [ngValue]="null">Select...</option>
                    @for (cat of categories(); track cat.id) {
                      <option [ngValue]="cat.id">{{ cat.label }}</option>
                    }
                  </select>
                </div>
                <div>
                  <label class="block text-sm text-gray-400 mb-1">Genre</label>
                  <select [(ngModel)]="productForm.genreId" name="genreId" required
                    class="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-2.5 text-white focus:outline-none focus:border-red-500">
                    <option [ngValue]="null">Select...</option>
                    @for (genre of genres(); track genre.id) {
                      <option [ngValue]="genre.id">{{ genre.label }}</option>
                    }
                  </select>
                </div>
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">File URL</label>
                <input [(ngModel)]="productForm.fileUrl" name="fileUrl" required type="url"
                  class="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-2.5 text-white focus:outline-none focus:border-red-500"/>
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">Preview Image</label>
                <input type="file" accept="image/*" (change)="onProductPreviewSelected($event)"
                  class="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-2.5 text-white file:mr-4 file:border-0 file:bg-red-600 file:px-3 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-red-500"/>
                <p class="mt-2 text-xs text-gray-500">Upload a JPG, PNG, WEBP or GIF image. Max size: 10 MB.</p>
                @if (uploadingPreview()) {
                  <p class="mt-2 text-xs text-red-300">Uploading image...</p>
                }
                @if (previewUploadError()) {
                  <p class="mt-2 text-xs text-red-400">{{ previewUploadError() }}</p>
                }
                @if (productForm.previewUrl) {
                  <div class="mt-3 overflow-hidden rounded-xl border border-gray-800 bg-gray-950">
                    <img [src]="productForm.previewUrl" [alt]="productForm.titre || 'Preview image'" class="h-48 w-full object-cover"/>
                  </div>
                }
              </div>

              @if (productFormError()) {
                <div class="rounded-xl border border-red-500/20 bg-red-500/10 p-3">
                  <p class="text-sm text-red-400">{{ productFormError() }}</p>
                </div>
              }

              <div class="flex gap-3 pt-2">
                <button type="button" (click)="closeProductForm()" class="flex-1 rounded-xl bg-gray-800 py-3 text-white transition-colors hover:bg-gray-700">Cancel</button>
                <button type="submit" [disabled]="submittingProduct() || uploadingPreview()" class="flex-1 rounded-xl bg-red-600 py-3 font-medium text-white transition-colors hover:bg-red-500 disabled:opacity-50">
                  {{ uploadingPreview() ? 'Uploading image...' : (submittingProduct() ? 'Saving...' : 'Save changes') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- ALL PRODUCTS TAB -->
      @if (activeTab() === 'products') {
        <div class="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div class="p-6 border-b border-gray-800 flex items-center justify-between">
            <h2 class="text-lg font-semibold text-white">All Products ({{ filteredAllProducts().length }} / {{ allProducts().length }})</h2>
            <button (click)="loadAllProducts()" class="text-xs text-gray-500 hover:text-white transition-colors">Refresh</button>
          </div>
          @if (loadingProducts()) {
            <div class="p-6 space-y-3">
              @for (i of [1,2,3,4,5]; track i) {
                <div class="animate-pulse h-14 bg-gray-800 rounded-xl"></div>
              }
            </div>
          } @else {
            <div class="border-b border-gray-800 px-6 py-4">
              <div class="relative max-w-xl">
                <div class="pointer-events-none absolute inset-y-0 left-4 flex items-center text-gray-500">
                  <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z"/>
                  </svg>
                </div>
                <input
                  [ngModel]="productSearchQuery"
                  (ngModelChange)="productSearchQuery = $event; setProductPage(1)"
                  type="text"
                  placeholder="Search by title, seller, category or genre..."
                  class="w-full rounded-xl border border-gray-700 bg-gray-800 py-3 pl-11 pr-20 text-sm text-white outline-none transition focus:border-red-500"
                />
                @if (productSearchQuery.trim()) {
                  <button
                    type="button"
                    (click)="productSearchQuery = ''"
                    class="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs text-gray-400 transition hover:bg-gray-700 hover:text-white"
                  >
                    Clear
                  </button>
                }
              </div>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="border-b border-gray-800">
                    <th class="text-left text-xs text-gray-500 uppercase tracking-wide px-6 py-3">Product</th>
                    <th class="text-left text-xs text-gray-500 uppercase tracking-wide px-6 py-3">Seller</th>
                    <th class="text-left text-xs text-gray-500 uppercase tracking-wide px-6 py-3">Price</th>
                    <th class="text-left text-xs text-gray-500 uppercase tracking-wide px-6 py-3">Status</th>
                    <th class="text-left text-xs text-gray-500 uppercase tracking-wide px-6 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-800">
                  @for (product of paginatedAllProducts(); track product.id) {
                    <tr class="hover:bg-gray-800/50 transition-colors">
                      <td class="px-6 py-4">
                        <div class="font-medium text-white text-sm">{{ product.titre }}</div>
                        <div class="text-xs text-gray-500">{{ product.categorie?.label }} · {{ product.genre?.label }}</div>
                      </td>
                      <td class="px-6 py-4 text-sm text-gray-400">{{ product.seller?.nom }}</td>
                      <td class="px-6 py-4 text-white font-medium text-sm">{{ formatProductPrice(product) }}</td>
                      <td class="px-6 py-4">
                        <span [class]="statusClass(product.status)" class="text-xs px-2.5 py-1 rounded-full font-medium">{{ product.status || 'PENDING' }}</span>
                      </td>
                      <td class="px-6 py-4">
                        <div class="flex items-center gap-2 flex-wrap">
                          @if (product.status === 'PENDING') {
                            <button (click)="approve(product.id)" class="text-xs text-green-400 hover:text-green-300 transition-colors font-medium">Approve</button>
                            <button (click)="reject(product.id)" class="text-xs text-red-400 hover:text-red-300 transition-colors font-medium">Reject</button>
                          }
                          @if (product.status === 'APPROVED') {
                            <button (click)="deactivate(product.id)" class="text-xs text-yellow-400 hover:text-yellow-300 transition-colors font-medium">Deactivate</button>
                          }
                          @if (product.status === 'INACTIVE' || product.status === 'REJECTED') {
                            <button (click)="activate(product.id)" class="text-xs text-red-400 hover:text-red-300 transition-colors font-medium">Activate</button>
                          }
                          <button
                            type="button"
                            (click)="editProduct(product)"
                            class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-yellow-500/20 bg-yellow-500/10 text-yellow-300 transition hover:border-yellow-400/40 hover:bg-yellow-500/20 hover:text-yellow-200"
                            title="Modifier"
                            aria-label="Modifier"
                          >
                            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5M16.5 3.5a2.121 2.121 0 013 3L12 14l-4 1 1-4 7.5-7.5z"/>
                            </svg>
                          </button>
                          <button
                            type="button"
                            (click)="deleteProduct(product.id)"
                            class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-300 transition hover:border-red-400/40 hover:bg-red-500/20 hover:text-red-200"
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
            @if (pageCount(filteredAllProducts().length) > 1) {
              <div class="flex flex-wrap items-center justify-between gap-3 border-t border-gray-800 px-6 py-4">
                <p class="text-xs text-gray-500">Page {{ productPage() }} / {{ pageCount(filteredAllProducts().length) }}</p>
                <div class="flex flex-wrap gap-2">
                  @for (page of pages(filteredAllProducts().length); track page) {
                    <button
                      type="button"
                      (click)="setProductPage(page)"
                      [class]="productPage() === page ? 'bg-red-600 text-white border-red-500' : 'bg-gray-800 text-gray-400 border-gray-700 hover:text-white'"
                      class="rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
                    >
                      {{ page }}
                    </button>
                  }
                </div>
              </div>
            }
            @if (filteredAllProducts().length === 0) {
              <div class="border-t border-gray-800 px-6 py-10 text-center">
                <p class="text-sm font-medium text-white">No products found</p>
                <p class="mt-1 text-sm text-gray-500">Try another keyword in the admin search bar.</p>
              </div>
            }
          }
        </div>
      }

      <!-- PENDING TAB -->
      @if (activeTab() === 'pending') {
        <div class="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div class="p-6 border-b border-gray-800">
            <h2 class="text-lg font-semibold text-white">Pending Approval ({{ pendingProducts().length }})</h2>
          </div>
          @if (loadingPending()) {
            <div class="p-6 space-y-3">
              @for (i of [1,2,3]; track i) {
                <div class="animate-pulse h-14 bg-gray-800 rounded-xl"></div>
              }
            </div>
          } @else if (pendingProducts().length === 0) {
            <div class="p-12 text-center">
              <div class="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg class="w-6 h-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                </svg>
              </div>
              <p class="text-gray-400 font-medium">All caught up!</p>
              <p class="text-gray-600 text-sm">No products pending review</p>
            </div>
          } @else {
            <div class="divide-y divide-gray-800">
              @for (product of pendingProducts(); track product.id) {
                <div class="p-6">
                  <div class="flex items-start gap-4">
                    <div class="w-16 h-16 rounded-xl flex-shrink-0 overflow-hidden bg-gradient-to-br from-red-900 to-red-900 flex items-center justify-center">
                      @if (product.previewUrl) {
                        <img [src]="product.previewUrl" [alt]="product.titre" class="w-full h-full object-cover"/>
                      } @else {
                        <svg class="w-7 h-7 text-white/30" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
                        </svg>
                      }
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="flex items-start justify-between gap-4">
                        <div>
                          <h3 class="font-semibold text-white mb-0.5">{{ product.titre }}</h3>
                          <p class="text-sm text-gray-500 mb-1">by {{ product.seller?.nom || 'Unknown seller' }}</p>
                          <div class="flex flex-wrap items-center gap-2 mb-2">
                            <span class="text-xs bg-red-500/10 text-red-300 px-2 py-1 rounded-full">{{ product.categorie?.label || 'No category' }}</span>
                            <span class="text-xs bg-gray-800 text-gray-400 px-2 py-1 rounded-full">{{ product.genre?.label || 'No genre' }}</span>
                            <span class="text-xs bg-gray-800 text-gray-400 px-2 py-1 rounded-full">{{ product.prix | currency:'XOF':'symbol':'1.0-0':'fr-FR' }}</span>
                          </div>
                        </div>
                      </div>
                      <p class="text-xs text-gray-600 line-clamp-2">{{ product.description }}</p>
                      <div class="mt-3 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          (click)="openPendingDetails(product)"
                          class="inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20"
                        >
                          Voir details
                        </button>
                        <button
                          type="button"
                          (click)="editProduct(product)"
                          class="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-yellow-500/20 bg-yellow-500/10 text-yellow-300 transition hover:border-yellow-400/40 hover:bg-yellow-500/20 hover:text-yellow-200"
                          title="Modifier"
                          aria-label="Modifier"
                        >
                          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5M16.5 3.5a2.121 2.121 0 013 3L12 14l-4 1 1-4 7.5-7.5z"/>
                          </svg>
                        </button>
                        @if (product.fileUrl) {
                          <a
                            [href]="product.fileUrl"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="inline-flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-xs font-medium text-gray-300 transition-colors hover:border-gray-600 hover:text-white"
                          >
                            Open product file
                          </a>
                        }
                      </div>
                    </div>
                    <div class="flex flex-col gap-2 flex-shrink-0">
                      <button (click)="approve(product.id, true)" class="bg-green-600 hover:bg-green-500 text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors">Approve</button>
                      <button (click)="reject(product.id, true)" class="bg-red-600/20 hover:bg-red-600/30 text-red-400 text-xs font-medium px-4 py-2 rounded-lg transition-colors">Reject</button>
                    </div>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      }

      @if (selectedPendingProduct()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" (click)="closePendingDetails()">
          <div class="w-full max-w-4xl rounded-2xl border border-gray-800 bg-gray-900 shadow-2xl" (click)="$event.stopPropagation()">
            <div class="flex items-center justify-between gap-4 border-b border-gray-800 px-6 py-5">
              <div>
                <p class="text-xs uppercase tracking-[0.2em] text-gray-500">Product review</p>
                <h3 class="text-2xl font-bold text-white">{{ selectedPendingProduct()!.titre || 'Untitled product' }}</h3>
              </div>
              <button
                type="button"
                (click)="closePendingDetails()"
                class="rounded-lg border border-gray-700 px-3 py-2 text-sm text-gray-300 transition-colors hover:border-gray-600 hover:text-white"
              >
                Fermer
              </button>
            </div>

            <div class="grid gap-6 p-6 lg:grid-cols-[280px_minmax(0,1fr)]">
              <div class="rounded-2xl overflow-hidden border border-gray-800 bg-gray-950 aspect-square flex items-center justify-center">
                @if (selectedPendingProduct()!.previewUrl) {
                  <img [src]="selectedPendingProduct()!.previewUrl" [alt]="selectedPendingProduct()!.titre" class="h-full w-full object-cover"/>
                } @else {
                  <div class="px-6 text-center">
                    <svg class="mx-auto mb-3 h-10 w-10 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
                    </svg>
                    <p class="text-sm text-gray-500">No preview image uploaded</p>
                  </div>
                }
              </div>

              <div class="min-w-0">
                <div class="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div class="rounded-xl border border-gray-800 bg-gray-950 p-4">
                    <p class="mb-2 text-xs uppercase tracking-wide text-gray-500">Seller</p>
                    <p class="text-base font-semibold text-white">{{ selectedPendingProduct()!.seller?.nom || 'Unknown seller' }}</p>
                  </div>
                  <div class="rounded-xl border border-gray-800 bg-gray-950 p-4">
                    <p class="mb-2 text-xs uppercase tracking-wide text-gray-500">Price</p>
                    <p class="text-base font-semibold text-white">{{ formatProductPrice(selectedPendingProduct()!) }}</p>
                  </div>
                  <div class="rounded-xl border border-gray-800 bg-gray-950 p-4">
                    <p class="mb-2 text-xs uppercase tracking-wide text-gray-500">Category</p>
                    <p class="text-base font-semibold text-white">{{ selectedPendingProduct()!.categorie?.label || 'No category' }}</p>
                  </div>
                  <div class="rounded-xl border border-gray-800 bg-gray-950 p-4">
                    <p class="mb-2 text-xs uppercase tracking-wide text-gray-500">Genre</p>
                    <p class="text-base font-semibold text-white">{{ selectedPendingProduct()!.genre?.label || 'No genre' }}</p>
                  </div>
                  <div class="rounded-xl border border-gray-800 bg-gray-950 p-4 md:col-span-2">
                    <p class="mb-2 text-xs uppercase tracking-wide text-gray-500">Submitted</p>
                    <p class="text-base font-semibold text-white">{{ formatProductDate(selectedPendingProduct()!.dateCreation) }}</p>
                  </div>
                </div>

                <div class="mb-5 rounded-xl border border-gray-800 bg-gray-950 p-5">
                  <p class="mb-2 text-xs uppercase tracking-wide text-gray-500">Description</p>
                  <p class="text-sm leading-relaxed text-gray-300 whitespace-pre-line">{{ selectedPendingProduct()!.description || 'No description provided.' }}</p>
                </div>

                <div class="rounded-xl border border-gray-800 bg-gray-950 p-5">
                  <div class="mb-3 flex items-center justify-between gap-3">
                    <p class="text-xs uppercase tracking-wide text-gray-500">Product file</p>
                    @if (selectedPendingProduct()!.fileUrl) {
                      <a [href]="selectedPendingProduct()!.fileUrl" target="_blank" rel="noopener noreferrer" class="text-sm font-medium text-red-400 hover:text-red-300 transition-colors">
                        Ouvrir le fichier
                      </a>
                    }
                  </div>
                  @if (selectedPendingProduct()!.fileUrl) {
                    <a [href]="selectedPendingProduct()!.fileUrl" target="_blank" rel="noopener noreferrer" class="break-all text-sm text-red-400 hover:text-red-300 transition-colors">
                      {{ selectedPendingProduct()!.fileUrl }}
                    </a>
                  } @else {
                    <p class="text-sm text-gray-500">No product file URL provided.</p>
                  }
                </div>
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 border-t border-gray-800 px-6 py-5">
              <button
                type="button"
                (click)="editProduct(selectedPendingProduct()!)"
                class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-yellow-500/20 bg-yellow-500/10 text-yellow-300 transition hover:border-yellow-400/40 hover:bg-yellow-500/20 hover:text-yellow-200"
                title="Modifier"
                aria-label="Modifier"
              >
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5M16.5 3.5a2.121 2.121 0 013 3L12 14l-4 1 1-4 7.5-7.5z"/>
                </svg>
              </button>
              <button
                type="button"
                (click)="closePendingDetails()"
                class="rounded-lg border border-gray-700 px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:border-gray-600 hover:text-white"
              >
                Fermer
              </button>
              <button
                type="button"
                (click)="reject(selectedPendingProduct()!.id, true)"
                class="rounded-lg bg-red-600/20 px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-600/30"
              >
                Reject
              </button>
              <button
                type="button"
                (click)="approve(selectedPendingProduct()!.id, true)"
                class="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-500"
              >
                Approve
              </button>
            </div>
          </div>
        </div>
      }

      <!-- SALES TAB -->
      @if (activeTab() === 'sales') {
        <div class="space-y-8">
          <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div class="rounded-2xl border border-gray-800 bg-gray-900 p-6">
              <p class="text-xs uppercase tracking-[0.18em] text-gray-500 mb-2">Ventes plateforme</p>
              <p class="text-3xl font-bold text-white">{{ adminOrders().length }}</p>
            </div>
            <div class="rounded-2xl border border-gray-800 bg-gray-900 p-6">
              <p class="text-xs uppercase tracking-[0.18em] text-gray-500 mb-2">Volume total</p>
              <p class="text-3xl font-bold text-white">{{ formatMoney(totalSalesAmount()) }}</p>
            </div>
            <div class="rounded-2xl border border-gray-800 bg-gray-900 p-6">
              <p class="text-xs uppercase tracking-[0.18em] text-gray-500 mb-2">Commission plateforme</p>
              <p class="text-3xl font-bold text-red-300">{{ formatMoney(totalPlatformFees()) }}</p>
            </div>
            <div class="rounded-2xl border border-gray-800 bg-gray-900 p-6">
              <p class="text-xs uppercase tracking-[0.18em] text-gray-500 mb-2">Reverse aux vendeurs</p>
              <p class="text-3xl font-bold text-green-400">{{ formatMoney(totalSellerPayout()) }}</p>
            </div>
          </div>

          <div class="mb-2 flex flex-wrap gap-2">
            @for (option of orderStatusOptions; track option.value) {
              <button
                type="button"
                (click)="selectedOrderStatus.set(option.value); setSalesPage(1)"
                [class]="selectedOrderStatus() === option.value ? 'bg-red-600 text-white border-red-500' : 'bg-gray-900 text-gray-400 border-gray-800 hover:text-white hover:border-gray-700'"
                class="rounded-full border px-4 py-2 text-sm font-medium transition-colors"
              >
                {{ option.label }}
                @if (option.value !== 'ALL') {
                  <span class="ml-2 text-xs opacity-80">{{ countOrdersByStatus(option.value) }}</span>
                }
              </button>
            }
          </div>

          <div class="relative max-w-2xl">
            <div class="pointer-events-none absolute inset-y-0 left-4 flex items-center text-gray-500">
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z"/>
              </svg>
            </div>
            <input
              [ngModel]="salesSearchQuery"
              (ngModelChange)="salesSearchQuery = $event; setSalesPage(1)"
              type="text"
              placeholder="Rechercher une vente par produit, acheteur, vendeur ou email..."
              class="w-full rounded-2xl border border-gray-800 bg-gray-900 py-3 pl-11 pr-4 text-sm text-white outline-none transition focus:border-red-500"
            />
          </div>

          <div class="rounded-2xl border border-gray-800 bg-gray-900 overflow-hidden">
            <div class="flex items-center justify-between border-b border-gray-800 px-6 py-4">
              <div>
                <h2 class="text-lg font-semibold text-white">Toutes les ventes</h2>
                <p class="text-sm text-gray-500">{{ filteredAdminOrders().length }} vente(s) affichee(s)</p>
              </div>
              <button (click)="loadAllOrders()" class="text-xs text-gray-500 hover:text-white transition-colors">Refresh</button>
            </div>

            @if (loadingOrders()) {
              <div class="p-8 space-y-4">
                @for (i of [1,2,3]; track i) {
                  <div class="h-24 animate-pulse rounded-2xl bg-gray-800"></div>
                }
              </div>
            } @else if (filteredAdminOrders().length === 0) {
              <div class="p-12 text-center">
                <h3 class="text-white font-semibold mb-2">Aucune vente pour le moment</h3>
                <p class="text-gray-500">L'historique global de la plateforme apparaitra ici.</p>
              </div>
            } @else {
              <div class="divide-y divide-gray-800">
                @for (order of paginatedAdminOrders(); track order.id) {
                  <div class="grid gap-5 px-6 py-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_220px]">
                    <div class="flex items-center gap-4 min-w-0">
                      @if (order.productPreviewUrl) {
                        <img [src]="order.productPreviewUrl" [alt]="order.productTitle" class="h-20 w-20 rounded-2xl border border-gray-800 object-cover bg-gray-950"/>
                      } @else {
                        <div class="flex h-20 w-20 items-center justify-center rounded-2xl border border-gray-800 bg-gray-950 text-gray-600">
                          <svg class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2 1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                          </svg>
                        </div>
                      }

                      <div class="min-w-0">
                        <a [routerLink]="['/products', order.productId]" class="block truncate text-lg font-semibold text-white transition hover:text-red-300">
                          {{ order.productTitle }}
                        </a>
                        <p class="mt-1 text-sm text-gray-500">{{ order.productCategoryLabel }} · {{ order.productGenreLabel }}</p>
                        <p class="mt-2 text-sm text-gray-400">Acheteur : <span class="text-gray-200">{{ order.buyerName }}</span></p>
                        <p class="text-xs text-gray-500 break-all">{{ order.buyerEmail }}</p>
                        <p class="mt-2 text-sm text-gray-400">Vendeur : <span class="text-gray-200">{{ order.sellerName }}</span></p>
                        <p class="text-xs text-gray-500 break-all">{{ order.sellerEmail }}</p>
                      </div>
                    </div>

                    <div class="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                      <div class="rounded-xl border border-gray-800 bg-gray-950/70 px-4 py-3">
                        <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500 mb-1">Total</p>
                        <p class="text-base font-semibold text-white">{{ formatMoney(order.montantTotal) }}</p>
                      </div>
                      <div class="rounded-xl border border-gray-800 bg-gray-950/70 px-4 py-3">
                        <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500 mb-1">Commission</p>
                        <p class="text-base font-semibold text-red-300">{{ formatMoney(order.commissionPlateforme) }}</p>
                      </div>
                      <div class="rounded-xl border border-gray-800 bg-gray-950/70 px-4 py-3">
                        <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500 mb-1">Vendeur recoit</p>
                        <p class="text-base font-semibold text-green-400">{{ formatMoney(order.montantVendeur) }}</p>
                      </div>
                    </div>

                    <div class="flex flex-col items-start gap-3 lg:items-end">
                      <span [class]="orderStatusClass(order.statut)" class="rounded-full px-3 py-1 text-xs font-semibold">
                        {{ orderStatusLabel(order.statut) }}
                      </span>
                      <div class="text-sm text-gray-400 lg:text-right">
                        <p>{{ formatProductDate(order.dateCreation) }}</p>
                      </div>
                      <button
                        type="button"
                        (click)="openOrderDetails(order)"
                        class="rounded-lg border border-gray-700 px-3 py-2 text-xs font-medium text-gray-300 transition hover:border-gray-600 hover:text-white"
                      >
                        Voir details
                      </button>
                    </div>
                  </div>
                }
              </div>
              @if (pageCount(filteredAdminOrders().length) > 1) {
                <div class="flex flex-wrap items-center justify-between gap-3 border-t border-gray-800 px-6 py-4">
                  <p class="text-xs text-gray-500">Page {{ salesPage() }} / {{ pageCount(filteredAdminOrders().length) }}</p>
                  <div class="flex flex-wrap gap-2">
                    @for (page of pages(filteredAdminOrders().length); track page) {
                      <button
                        type="button"
                        (click)="setSalesPage(page)"
                        [class]="salesPage() === page ? 'bg-red-600 text-white border-red-500' : 'bg-gray-800 text-gray-400 border-gray-700 hover:text-white'"
                        class="rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
                      >
                        {{ page }}
                      </button>
                    }
                  </div>
                </div>
              }
            }
          </div>
        </div>
      }

      @if (selectedAdminOrder()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" (click)="closeOrderDetails()">
          <div class="w-full max-w-3xl rounded-3xl border border-gray-800 bg-gray-900 shadow-2xl" (click)="$event.stopPropagation()">
            <div class="flex items-center justify-between border-b border-gray-800 px-6 py-5">
              <div>
                <p class="text-xs uppercase tracking-[0.2em] text-gray-500">Vente plateforme</p>
                <h3 class="mt-2 text-2xl font-bold text-white">{{ selectedAdminOrder()!.productTitle }}</h3>
              </div>
              <button type="button" (click)="closeOrderDetails()" class="rounded-lg border border-gray-700 px-3 py-2 text-sm text-gray-300 transition hover:border-gray-600 hover:text-white">
                Fermer
              </button>
            </div>

            <div class="grid gap-6 p-6 lg:grid-cols-[220px_minmax(0,1fr)]">
              <div class="overflow-hidden rounded-3xl border border-gray-800 bg-gray-950">
                @if (selectedAdminOrder()!.productPreviewUrl) {
                  <img [src]="selectedAdminOrder()!.productPreviewUrl" [alt]="selectedAdminOrder()!.productTitle" class="h-full w-full object-cover" />
                } @else {
                  <div class="flex min-h-[260px] items-center justify-center text-gray-600" [style.background]="getGradient(selectedAdminOrder()!.productId)">
                    <svg class="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2 1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                    </svg>
                  </div>
                }
              </div>

              <div class="grid gap-4 sm:grid-cols-2">
                <div class="rounded-2xl border border-gray-800 bg-gray-950/70 p-4">
                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Acheteur</p>
                  <p class="mt-2 text-sm font-semibold text-white">{{ selectedAdminOrder()!.buyerName }}</p>
                  <p class="mt-1 break-all text-xs text-gray-500">{{ selectedAdminOrder()!.buyerEmail }}</p>
                </div>
                <div class="rounded-2xl border border-gray-800 bg-gray-950/70 p-4">
                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Vendeur</p>
                  <p class="mt-2 text-sm font-semibold text-white">{{ selectedAdminOrder()!.sellerName }}</p>
                  <p class="mt-1 break-all text-xs text-gray-500">{{ selectedAdminOrder()!.sellerEmail }}</p>
                </div>
                <div class="rounded-2xl border border-gray-800 bg-gray-950/70 p-4">
                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Categorie</p>
                  <p class="mt-2 text-sm font-semibold text-white">{{ selectedAdminOrder()!.productCategoryLabel }}</p>
                </div>
                <div class="rounded-2xl border border-gray-800 bg-gray-950/70 p-4">
                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Genre</p>
                  <p class="mt-2 text-sm font-semibold text-white">{{ selectedAdminOrder()!.productGenreLabel }}</p>
                </div>
                <div class="rounded-2xl border border-gray-800 bg-gray-950/70 p-4">
                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Montant total</p>
                  <p class="mt-2 text-sm font-semibold text-white">{{ formatMoney(selectedAdminOrder()!.montantTotal) }}</p>
                </div>
                <div class="rounded-2xl border border-gray-800 bg-gray-950/70 p-4">
                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Commission</p>
                  <p class="mt-2 text-sm font-semibold text-red-300">{{ formatMoney(selectedAdminOrder()!.commissionPlateforme) }}</p>
                </div>
                <div class="rounded-2xl border border-gray-800 bg-gray-950/70 p-4">
                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Vendeur recoit</p>
                  <p class="mt-2 text-sm font-semibold text-green-400">{{ formatMoney(selectedAdminOrder()!.montantVendeur) }}</p>
                </div>
                <div class="rounded-2xl border border-gray-800 bg-gray-950/70 p-4">
                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Statut</p>
                  <span [class]="orderStatusClass(selectedAdminOrder()!.statut)" class="mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold">
                    {{ orderStatusLabel(selectedAdminOrder()!.statut) }}
                  </span>
                </div>
                <div class="rounded-2xl border border-gray-800 bg-gray-950/70 p-4 sm:col-span-2">
                  <p class="text-[11px] uppercase tracking-[0.18em] text-gray-500">Date de vente</p>
                  <p class="mt-2 text-sm font-semibold text-white">{{ formatProductDate(selectedAdminOrder()!.dateCreation) }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- USERS TAB -->
      @if (activeTab() === 'users') {
        <div class="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div class="p-6 border-b border-gray-800 space-y-4">
            <h2 class="text-lg font-semibold text-white">Users ({{ filteredUsers().length }} / {{ users().length }})</h2>
            <div class="relative max-w-xl">
              <div class="pointer-events-none absolute inset-y-0 left-4 flex items-center text-gray-500">
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z"/>
                </svg>
              </div>
              <input
                [ngModel]="userSearchQuery"
                (ngModelChange)="userSearchQuery = $event; setUsersPage(1)"
                type="text"
                placeholder="Rechercher un utilisateur par nom, email ou role..."
                class="w-full rounded-xl border border-gray-700 bg-gray-800 py-3 pl-11 pr-4 text-sm text-white outline-none transition focus:border-red-500"
              />
            </div>
          </div>
          @if (loadingUsers()) {
            <div class="p-6 space-y-3">
              @for (i of [1,2,3,4]; track i) {
                <div class="animate-pulse h-14 bg-gray-800 rounded-xl"></div>
              }
            </div>
          } @else {
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="border-b border-gray-800">
                    <th class="text-left text-xs text-gray-500 uppercase tracking-wide px-6 py-3">User</th>
                    <th class="text-left text-xs text-gray-500 uppercase tracking-wide px-6 py-3">Role</th>
                    <th class="text-left text-xs text-gray-500 uppercase tracking-wide px-6 py-3">Joined</th>
                    <th class="text-left text-xs text-gray-500 uppercase tracking-wide px-6 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-800">
                  @for (user of paginatedUsers(); track user.id) {
                    <tr class="hover:bg-gray-800/50 transition-colors">
                      <td class="px-6 py-4">
                        <div class="font-medium text-white text-sm">{{ user.nom }}</div>
                        <div class="text-xs text-gray-500">{{ user.email }}</div>
                      </td>
                      <td class="px-6 py-4">
                        <select [(ngModel)]="userRoles[user.id]" (change)="updateUserRole(user)"
                          class="bg-gray-800 border border-gray-700 text-white text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-red-500">
                          <option value="USER">USER</option>
                          <option value="SELLER">SELLER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>
                      <td class="px-6 py-4 text-xs text-gray-500">{{ user.dateCreation | date:'mediumDate' }}</td>
                      <td class="px-6 py-4">
                        <button
                          type="button"
                          (click)="deleteUser(user.id)"
                          class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-300 transition hover:border-red-400/40 hover:bg-red-500/20 hover:text-red-200"
                          title="Supprimer"
                          aria-label="Supprimer"
                        >
                          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3m-7 0h8"/>
                          </svg>
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            @if (pageCount(filteredUsers().length) > 1) {
              <div class="flex flex-wrap items-center justify-between gap-3 border-t border-gray-800 px-6 py-4">
                <p class="text-xs text-gray-500">Page {{ usersPage() }} / {{ pageCount(filteredUsers().length) }}</p>
                <div class="flex flex-wrap gap-2">
                  @for (page of pages(filteredUsers().length); track page) {
                    <button
                      type="button"
                      (click)="setUsersPage(page)"
                      [class]="usersPage() === page ? 'bg-red-600 text-white border-red-500' : 'bg-gray-800 text-gray-400 border-gray-700 hover:text-white'"
                      class="rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
                    >
                      {{ page }}
                    </button>
                  }
                </div>
              </div>
            }
          }
        </div>
      }

      <!-- CATEGORIES TAB -->
      @if (activeTab() === 'categories') {
        <div class="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div class="p-6 border-b border-gray-800">
            <h2 class="text-lg font-semibold text-white mb-4">Categories</h2>
            <!-- Add form -->
            <form (ngSubmit)="createCategory()" class="flex gap-3">
              <input [(ngModel)]="newCatCode" name="code" required placeholder="Code (ex: SAMPLE_PACK)"
                class="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-red-500 flex-1"/>
              <input [(ngModel)]="newCatLabel" name="label" required placeholder="Label (ex: Sample Pack)"
                class="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-red-500 flex-1"/>
              <button type="submit" class="bg-red-600 hover:bg-red-500 text-white text-sm font-medium px-5 py-2 rounded-xl transition-colors whitespace-nowrap">Add</button>
            </form>
            <div class="relative mt-4 max-w-xl">
              <div class="pointer-events-none absolute inset-y-0 left-4 flex items-center text-gray-500">
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z"/>
                </svg>
              </div>
              <input
                [ngModel]="categorySearchQuery"
                (ngModelChange)="categorySearchQuery = $event; setCategoriesPage(1)"
                name="categorySearch"
                type="text"
                placeholder="Rechercher une categorie par label ou code..."
                class="w-full rounded-xl border border-gray-700 bg-gray-800 py-3 pl-11 pr-4 text-sm text-white outline-none transition focus:border-red-500"
              />
            </div>
          </div>
          <div class="divide-y divide-gray-800">
            @for (cat of paginatedCategories(); track cat.id) {
              <div class="px-6 py-4 flex items-center justify-between">
                @if (editingCatId === cat.id) {
                  <div class="flex gap-3 flex-1 mr-4">
                    <input [(ngModel)]="editCatCode" class="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-red-500 flex-1"/>
                    <input [(ngModel)]="editCatLabel" class="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-red-500 flex-1"/>
                  </div>
                  <div class="flex gap-2">
                    <button (click)="saveCategory(cat.id)" class="text-xs text-green-400 hover:text-green-300 transition-colors font-medium">Save</button>
                    <button (click)="editingCatId = null" class="text-xs text-gray-500 hover:text-white transition-colors">Cancel</button>
                  </div>
                } @else {
                  <div>
                    <span class="text-white font-medium text-sm">{{ cat.label }}</span>
                    <span class="ml-2 text-xs text-gray-500 font-mono">{{ cat.code }}</span>
                  </div>
                  <div class="flex gap-3">
                    <button
                      type="button"
                      (click)="startEditCat(cat)"
                      class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-yellow-500/20 bg-yellow-500/10 text-yellow-300 transition hover:border-yellow-400/40 hover:bg-yellow-500/20 hover:text-yellow-200"
                      title="Modifier"
                      aria-label="Modifier"
                    >
                      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5M16.5 3.5a2.121 2.121 0 013 3L12 14l-4 1 1-4 7.5-7.5z"/>
                      </svg>
                    </button>
                    <button
                      type="button"
                      (click)="deleteCategory(cat.id)"
                      class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-300 transition hover:border-red-400/40 hover:bg-red-500/20 hover:text-red-200"
                      title="Supprimer"
                      aria-label="Supprimer"
                    >
                      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3m-7 0h8"/>
                      </svg>
                    </button>
                  </div>
                }
              </div>
            }
          </div>
          @if (pageCount(filteredCategories().length) > 1) {
            <div class="flex flex-wrap items-center justify-between gap-3 border-t border-gray-800 px-6 py-4">
              <p class="text-xs text-gray-500">Page {{ categoriesPage() }} / {{ pageCount(filteredCategories().length) }}</p>
              <div class="flex flex-wrap gap-2">
                @for (page of pages(filteredCategories().length); track page) {
                  <button
                    type="button"
                    (click)="setCategoriesPage(page)"
                    [class]="categoriesPage() === page ? 'bg-red-600 text-white border-red-500' : 'bg-gray-800 text-gray-400 border-gray-700 hover:text-white'"
                    class="rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
                  >
                    {{ page }}
                  </button>
                }
              </div>
            </div>
          }
        </div>
      }

      <!-- GENRES TAB -->
      @if (activeTab() === 'genres') {
        <div class="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div class="p-6 border-b border-gray-800">
            <h2 class="text-lg font-semibold text-white mb-4">Genres</h2>
            <form (ngSubmit)="createGenre()" class="flex gap-3">
              <input [(ngModel)]="newGenreCode" name="code" required placeholder="Code (ex: TRAP)"
                class="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-red-500 flex-1"/>
              <input [(ngModel)]="newGenreLabel" name="label" required placeholder="Label (ex: Trap)"
                class="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-red-500 flex-1"/>
              <button type="submit" class="bg-red-600 hover:bg-red-500 text-white text-sm font-medium px-5 py-2 rounded-xl transition-colors whitespace-nowrap">Add</button>
            </form>
            <div class="relative mt-4 max-w-xl">
              <div class="pointer-events-none absolute inset-y-0 left-4 flex items-center text-gray-500">
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z"/>
                </svg>
              </div>
              <input
                [ngModel]="genreSearchQuery"
                (ngModelChange)="genreSearchQuery = $event; setGenresPage(1)"
                name="genreSearch"
                type="text"
                placeholder="Rechercher un genre par label ou code..."
                class="w-full rounded-xl border border-gray-700 bg-gray-800 py-3 pl-11 pr-4 text-sm text-white outline-none transition focus:border-red-500"
              />
            </div>
          </div>
          <div class="divide-y divide-gray-800">
            @for (genre of paginatedGenres(); track genre.id) {
              <div class="px-6 py-4 flex items-center justify-between">
                @if (editingGenreId === genre.id) {
                  <div class="flex gap-3 flex-1 mr-4">
                    <input [(ngModel)]="editGenreCode" class="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-red-500 flex-1"/>
                    <input [(ngModel)]="editGenreLabel" class="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-red-500 flex-1"/>
                  </div>
                  <div class="flex gap-2">
                    <button (click)="saveGenre(genre.id)" class="text-xs text-green-400 hover:text-green-300 transition-colors font-medium">Save</button>
                    <button (click)="editingGenreId = null" class="text-xs text-gray-500 hover:text-white transition-colors">Cancel</button>
                  </div>
                } @else {
                  <div>
                    <span class="text-white font-medium text-sm">{{ genre.label }}</span>
                    <span class="ml-2 text-xs text-gray-500 font-mono">{{ genre.code }}</span>
                  </div>
                  <div class="flex gap-3">
                    <button
                      type="button"
                      (click)="startEditGenre(genre)"
                      class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-yellow-500/20 bg-yellow-500/10 text-yellow-300 transition hover:border-yellow-400/40 hover:bg-yellow-500/20 hover:text-yellow-200"
                      title="Modifier"
                      aria-label="Modifier"
                    >
                      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5M16.5 3.5a2.121 2.121 0 013 3L12 14l-4 1 1-4 7.5-7.5z"/>
                      </svg>
                    </button>
                    <button
                      type="button"
                      (click)="deleteGenre(genre.id)"
                      class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-300 transition hover:border-red-400/40 hover:bg-red-500/20 hover:text-red-200"
                      title="Supprimer"
                      aria-label="Supprimer"
                    >
                      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3m-7 0h8"/>
                      </svg>
                    </button>
                  </div>
                }
              </div>
            }
          </div>
          @if (pageCount(filteredGenres().length) > 1) {
            <div class="flex flex-wrap items-center justify-between gap-3 border-t border-gray-800 px-6 py-4">
              <p class="text-xs text-gray-500">Page {{ genresPage() }} / {{ pageCount(filteredGenres().length) }}</p>
              <div class="flex flex-wrap gap-2">
                @for (page of pages(filteredGenres().length); track page) {
                  <button
                    type="button"
                    (click)="setGenresPage(page)"
                    [class]="genresPage() === page ? 'bg-red-600 text-white border-red-500' : 'bg-gray-800 text-gray-400 border-gray-700 hover:text-white'"
                    class="rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
                  >
                    {{ page }}
                  </button>
                }
              </div>
            </div>
          }
        </div>
      }

      <!-- ECOMMERCE TAB -->
      @if (activeTab() === 'ecommerce') {
        <div class="rounded-2xl border border-gray-800 bg-gray-900 overflow-hidden">
          <div class="border-b border-gray-800 p-6">
            <h2 class="text-lg font-semibold text-white mb-2">Reglages e-commerce</h2>
            <p class="text-sm text-gray-500">Definissez le pourcentage de commission applique par categorie. Cette valeur est utilisee automatiquement pour calculer la commission lors d une commande.</p>
          </div>

          <div class="divide-y divide-gray-800">
            @for (cat of categories(); track cat.id) {
              <div class="grid gap-4 px-6 py-5 lg:grid-cols-[minmax(0,1fr)_220px_auto] lg:items-center">
                <div>
                  <p class="text-base font-semibold text-white">{{ cat.label }}</p>
                  <p class="text-xs font-mono text-gray-500">{{ cat.code }}</p>
                </div>

                <div>
                  <label class="mb-2 block text-xs uppercase tracking-[0.18em] text-gray-500">Commission plateforme</label>
                  <div class="relative">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      [(ngModel)]="commissionDrafts[cat.id]"
                      class="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 pr-10 text-white focus:outline-none focus:border-red-500"
                    />
                    <span class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-400">%</span>
                  </div>
                </div>

                <div class="flex items-center gap-3 lg:justify-end">
                  <div class="text-sm text-gray-500">
                    Vendeur : {{ sellerShare(cat.id) }}%
                  </div>
                  <button
                    type="button"
                    (click)="saveCommission(cat)"
                    [disabled]="savingCommissionId() === cat.id"
                    class="inline-flex min-w-[126px] items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    @if (savingCommissionId() === cat.id) {
                      <span class="inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                      Enregistrement...
                    } @else {
                      Enregistrer
                    }
                  </button>
                </div>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  private static readonly MAX_PREVIEW_SIZE_BYTES = 10 * 1024 * 1024;
  private static readonly ALLOWED_PREVIEW_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  private static readonly MIN_PRICE_XOF = 3500;
  private static readonly MAX_PRICE_XOF = 30000;
  private static readonly PAGE_SIZE = 8;

  private adminService = inject(AdminService);

  activeTab = signal<Tab>('pending');

  allProducts = signal<Product[]>([]);
  pendingProducts = signal<Product[]>([]);
  adminOrders = signal<AdminOrder[]>([]);
  users = signal<UserResponse[]>([]);
  categories = signal<ReferenceItem[]>([]);
  genres = signal<ReferenceItem[]>([]);

  loadingProducts = signal(false);
  loadingPending = signal(true);
  loadingOrders = signal(false);
  loadingUsers = signal(false);
  selectedPendingProduct = signal<Product | null>(null);
  selectedAdminOrder = signal<AdminOrder | null>(null);
  showProductForm = signal(false);
  submittingProduct = signal(false);
  uploadingPreview = signal(false);
  productFormError = signal('');
  previewUploadError = signal('');
  toastMessage = signal('');
  savingCommissionId = signal<number | null>(null);
  selectedOrderStatus = signal<'ALL' | AdminOrder['statut']>('ALL');

  userRoles: Record<number, string> = {};
  editingProduct: Product | null = null;

  // Category form
  newCatCode = '';
  newCatLabel = '';
  editingCatId: number | null = null;
  editCatCode = '';
  editCatLabel = '';
  commissionDrafts: Record<number, number> = {};
  private toastTimeoutId: ReturnType<typeof setTimeout> | null = null;

  // Genre form
  newGenreCode = '';
  newGenreLabel = '';
  editingGenreId: number | null = null;
  editGenreCode = '';
  editGenreLabel = '';
  productSearchQuery = '';
  salesSearchQuery = '';
  userSearchQuery = '';
  categorySearchQuery = '';
  genreSearchQuery = '';
  productPage = signal(1);
  salesPage = signal(1);
  usersPage = signal(1);
  categoriesPage = signal(1);
  genresPage = signal(1);
  readonly orderStatusOptions = [
    { value: 'ALL' as const, label: 'Toutes' },
    { value: 'PAID' as const, label: 'Payees' },
    { value: 'PENDING' as const, label: 'En attente' },
    { value: 'CANCELLED' as const, label: 'Annulees' },
  ];
  productForm: {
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
    prix: 3500,
    categorieId: null,
    genreId: null,
    fileUrl: '',
    previewUrl: '',
  };

  ngOnInit(): void {
    this.loadPending();
  }

  setTab(tab: Tab): void {
    this.activeTab.set(tab);
    if (tab === 'products' && this.allProducts().length === 0) this.loadAllProducts();
    if (tab === 'pending') this.loadPending();
    if (tab === 'sales' && this.adminOrders().length === 0) this.loadAllOrders();
    if (tab === 'users' && this.users().length === 0) this.loadUsers();
    if (tab === 'categories' && this.categories().length === 0) this.loadCategories();
    if (tab === 'genres' && this.genres().length === 0) this.loadGenres();
    if (tab === 'ecommerce' && this.categories().length === 0) this.loadCategories();
  }

  tabClass(tab: Tab): string {
    const base = 'px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1';
    return this.activeTab() === tab
      ? `${base} bg-red-600 text-white`
      : `${base} text-gray-400 hover:text-white`;
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      APPROVED: 'bg-green-500/10 text-green-400',
      PENDING: 'bg-yellow-500/10 text-yellow-400',
      REJECTED: 'bg-red-500/10 text-red-400',
      INACTIVE: 'bg-gray-500/10 text-gray-400',
    };
    return map[status] || 'bg-gray-500/10 text-gray-400';
  }

  formatProductPrice(product: Product): string {
    if (typeof product.prix !== 'number' || Number.isNaN(product.prix)) {
      return 'Price unavailable';
    }

    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      maximumFractionDigits: 0,
    }).format(product.prix);
  }

  formatProductDate(dateValue: string): string {
    if (!dateValue) {
      return 'Unknown date';
    }

    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) {
      return 'Unknown date';
    }

    return new Intl.DateTimeFormat('fr-FR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  }

  formatMoney(amount: number): string {
    if (!Number.isFinite(amount) || amount < 0) {
      return 'Prix indisponible';
    }

    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      maximumFractionDigits: 0,
    }).format(amount);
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

  orderStatusClass(status: AdminOrder['statut']): string {
    const map: Record<AdminOrder['statut'], string> = {
      PAID: 'bg-green-500/10 text-green-400',
      PENDING: 'bg-yellow-500/10 text-yellow-400',
      CANCELLED: 'bg-red-500/10 text-red-400',
    };

    return map[status] || 'bg-gray-500/10 text-gray-400';
  }

  orderStatusLabel(status: AdminOrder['statut']): string {
    const labels: Record<AdminOrder['statut'], string> = {
      PAID: 'Payee',
      PENDING: 'En attente',
      CANCELLED: 'Annulee',
    };

    return labels[status] || status;
  }

  filteredAdminOrders(): AdminOrder[] {
    const query = this.salesSearchQuery.trim().toLowerCase();
    const selected = this.selectedOrderStatus();
    return this.adminOrders().filter((order) => {
      const matchesStatus = selected === 'ALL' || order.statut === selected;
      if (!matchesStatus) {
        return false;
      }

      if (!query) {
        return true;
      }

      return [
        order.productTitle,
        order.buyerName,
        order.buyerEmail,
        order.sellerName,
        order.sellerEmail,
        order.productCategoryLabel,
        order.productGenreLabel,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }

  countOrdersByStatus(status: AdminOrder['statut']): number {
    return this.adminOrders().filter((order) => order.statut === status).length;
  }

  totalSalesAmount(): number {
    return this.adminOrders().reduce((sum, order) => sum + order.montantTotal, 0);
  }

  totalPlatformFees(): number {
    return this.adminOrders().reduce((sum, order) => sum + order.commissionPlateforme, 0);
  }

  totalSellerPayout(): number {
    return this.adminOrders().reduce((sum, order) => sum + order.montantVendeur, 0);
  }

  loadAllProducts(): void {
    this.loadingProducts.set(true);
    this.productSearchQuery = '';
    this.productPage.set(1);
    this.adminService.getAllProducts().subscribe({
      next: (data) => { this.allProducts.set(data); this.loadingProducts.set(false); },
      error: () => this.loadingProducts.set(false)
    });
  }

  loadPending(): void {
    this.loadingPending.set(true);
    this.adminService.getPendingProducts().subscribe({
      next: (data) => {
        this.pendingProducts.set(data);
        if (this.selectedPendingProduct() && !data.some((product) => product.id === this.selectedPendingProduct()!.id)) {
          this.selectedPendingProduct.set(null);
        }
        this.loadingPending.set(false);
      },
      error: () => this.loadingPending.set(false)
    });
  }

  loadAllOrders(): void {
    this.loadingOrders.set(true);
    this.salesPage.set(1);
    this.adminService.getAllOrders().subscribe({
      next: (orders) => {
        this.adminOrders.set(orders);
        this.loadingOrders.set(false);
      },
      error: () => this.loadingOrders.set(false)
    });
  }

  loadUsers(): void {
    this.loadingUsers.set(true);
    this.usersPage.set(1);
    this.adminService.getAllUsers().subscribe({
      next: (data) => {
        this.users.set(data);
        data.forEach(u => this.userRoles[u.id] = u.role);
        this.loadingUsers.set(false);
      },
      error: () => this.loadingUsers.set(false)
    });
  }

  loadCategories(): void {
    this.adminService.getCategories().subscribe(data => {
      this.categories.set(data);
      this.categoriesPage.set(1);
      data.forEach((category) => {
        this.commissionDrafts[category.id] = Number(category.commissionPercentage ?? 5);
      });
    });
  }

  loadGenres(): void {
    this.adminService.getGenres().subscribe(data => {
      this.genres.set(data);
      this.genresPage.set(1);
    });
  }

  editProduct(product: Product): void {
    this.editingProduct = product;
    this.productForm = {
      titre: product.titre,
      description: product.description,
      prix: product.prix,
      categorieId: product.categorie?.id ?? null,
      genreId: product.genre?.id ?? null,
      fileUrl: product.fileUrl,
      previewUrl: product.previewUrl ?? '',
    };
    this.productFormError.set('');
    this.previewUploadError.set('');
    this.showProductForm.set(true);
    this.closePendingDetails();

    if (this.categories().length === 0) this.loadCategories();
    if (this.genres().length === 0) this.loadGenres();
  }

  closeProductForm(): void {
    this.showProductForm.set(false);
    this.submittingProduct.set(false);
    this.uploadingPreview.set(false);
    this.productFormError.set('');
    this.previewUploadError.set('');
    this.editingProduct = null;
    this.productForm = {
      titre: '',
      description: '',
      prix: 3500,
      categorieId: null,
      genreId: null,
      fileUrl: '',
      previewUrl: '',
    };
  }

  openPendingDetails(product: Product): void {
    this.selectedPendingProduct.set(product);
  }

  closePendingDetails(): void {
    this.selectedPendingProduct.set(null);
  }

  submitProductUpdate(): void {
    if (!this.editingProduct) {
      return;
    }

    if (
      this.productForm.prix < AdminDashboardComponent.MIN_PRICE_XOF
      || this.productForm.prix > AdminDashboardComponent.MAX_PRICE_XOF
    ) {
      this.productFormError.set('Le prix doit etre compris entre 3500 et 30000 XOF');
      return;
    }

    if (this.productForm.categorieId == null || this.productForm.genreId == null) {
      this.productFormError.set('La categorie et le genre sont obligatoires');
      return;
    }

    this.submittingProduct.set(true);
    this.productFormError.set('');

    this.adminService.updateProduct(this.editingProduct.id, this.productForm as any).subscribe({
      next: () => {
        this.loadAllProducts();
        this.loadPending();
        this.closeProductForm();
      },
      error: (err: any) => {
        this.productFormError.set(err.error?.message || 'Error saving product');
        this.submittingProduct.set(false);
      }
    });
  }

  onProductPreviewSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.previewUploadError.set('');

    if (!AdminDashboardComponent.ALLOWED_PREVIEW_TYPES.includes(file.type)) {
      this.previewUploadError.set('Unsupported format. Use JPG, PNG, WEBP or GIF.');
      input.value = '';
      return;
    }

    if (file.size > AdminDashboardComponent.MAX_PREVIEW_SIZE_BYTES) {
      this.previewUploadError.set('Image too large. Maximum size is 10 MB.');
      input.value = '';
      return;
    }

    this.uploadingPreview.set(true);

    this.adminService.uploadPreviewImage(file).subscribe({
      next: (response) => {
        this.productForm.previewUrl = response.url;
        this.uploadingPreview.set(false);
        input.value = '';
      },
      error: (err: any) => {
        this.previewUploadError.set(err.error?.message || 'Error uploading preview image');
        this.uploadingPreview.set(false);
        input.value = '';
      }
    });
  }

  approve(id: number, fromPending = false): void {
    this.adminService.approveProduct(id).subscribe(() => {
      if (fromPending) this.closePendingDetails();
      this.loadAllProducts();
      this.loadPending();
    });
  }

  reject(id: number, fromPending = false): void {
    this.adminService.rejectProduct(id).subscribe(() => {
      if (fromPending) this.closePendingDetails();
      this.loadAllProducts();
      this.loadPending();
    });
  }

  activate(id: number): void {
    this.adminService.activateProduct(id).subscribe(() => this.loadAllProducts());
  }

  deactivate(id: number): void {
    this.adminService.deactivateProduct(id).subscribe(() => this.loadAllProducts());
  }

  deleteProduct(id: number): void {
    if (!confirm('Delete this product permanently?')) return;
    this.adminService.deleteProduct(id).subscribe(() => this.loadAllProducts());
  }

  updateUserRole(user: UserResponse): void {
    const newRole = this.userRoles[user.id] as 'USER' | 'SELLER' | 'ADMIN';
    this.adminService.updateUser(user.id, { nom: user.nom, email: user.email, role: newRole }).subscribe();
  }

  deleteUser(id: number): void {
    if (!confirm('Delete this user?')) return;
    this.adminService.deleteUser(id).subscribe(() => this.loadUsers());
  }

  createCategory(): void {
    if (!this.newCatCode || !this.newCatLabel) return;
    this.adminService.createCategory({ code: this.newCatCode.toUpperCase(), label: this.newCatLabel, commissionPercentage: 5 }).subscribe(() => {
      this.newCatCode = ''; this.newCatLabel = '';
      this.loadCategories();
    });
  }

  startEditCat(cat: ReferenceItem): void {
    this.editingCatId = cat.id; this.editCatCode = cat.code; this.editCatLabel = cat.label;
  }

  saveCategory(id: number): void {
    const existing = this.categories().find((category) => category.id === id);
    this.adminService.updateCategory(id, {
      code: this.editCatCode,
      label: this.editCatLabel,
      commissionPercentage: Number(existing?.commissionPercentage ?? this.commissionDrafts[id] ?? 5),
    }).subscribe(() => {
      this.editingCatId = null; this.loadCategories();
    });
  }

  saveCommission(category: ReferenceItem): void {
    if (this.savingCommissionId() === category.id) {
      return;
    }

    const commissionPercentage = Number(this.commissionDrafts[category.id] ?? category.commissionPercentage ?? 5);
    if (!Number.isFinite(commissionPercentage) || commissionPercentage < 0 || commissionPercentage > 100) {
      alert('La commission doit etre comprise entre 0 et 100%.');
      return;
    }

    this.savingCommissionId.set(category.id);

    this.adminService.updateCategory(category.id, {
      code: category.code,
      label: category.label,
      commissionPercentage,
    }).subscribe(() => {
      this.loadCategories();
      this.showToast(`La commission de ${category.label} est maintenant de ${commissionPercentage.toFixed(2)}%.`);
      this.savingCommissionId.set(null);
    }, () => {
      this.savingCommissionId.set(null);
    });
  }

  sellerShare(categoryId: number): string {
    const commission = Number(this.commissionDrafts[categoryId] ?? 0);
    if (!Number.isFinite(commission)) {
      return '0.00';
    }

    return Math.max(0, 100 - commission).toFixed(2);
  }

  private showToast(message: string): void {
    this.toastMessage.set(message);

    if (this.toastTimeoutId) {
      clearTimeout(this.toastTimeoutId);
    }

    this.toastTimeoutId = setTimeout(() => {
      this.toastMessage.set('');
      this.toastTimeoutId = null;
    }, 2800);
  }

  deleteCategory(id: number): void {
    if (!confirm('Delete this category?')) return;
    this.adminService.deleteCategory(id).subscribe(() => this.loadCategories());
  }

  createGenre(): void {
    if (!this.newGenreCode || !this.newGenreLabel) return;
    this.adminService.createGenre({ code: this.newGenreCode.toUpperCase(), label: this.newGenreLabel }).subscribe(() => {
      this.newGenreCode = ''; this.newGenreLabel = '';
      this.loadGenres();
    });
  }

  startEditGenre(genre: ReferenceItem): void {
    this.editingGenreId = genre.id; this.editGenreCode = genre.code; this.editGenreLabel = genre.label;
  }

  saveGenre(id: number): void {
    this.adminService.updateGenre(id, { code: this.editGenreCode, label: this.editGenreLabel }).subscribe(() => {
      this.editingGenreId = null; this.loadGenres();
    });
  }

  deleteGenre(id: number): void {
    if (!confirm('Delete this genre?')) return;
    this.adminService.deleteGenre(id).subscribe(() => this.loadGenres());
  }

  filteredUsers(): UserResponse[] {
    const query = this.userSearchQuery.trim().toLowerCase();
    if (!query) {
      return this.users();
    }

    return this.users().filter((user) => {
      return [user.nom, user.email, user.role]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }

  filteredCategories(): ReferenceItem[] {
    const query = this.categorySearchQuery.trim().toLowerCase();
    if (!query) {
      return this.categories();
    }

    return this.categories().filter((item) => [item.label, item.code]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(query));
  }

  filteredGenres(): ReferenceItem[] {
    const query = this.genreSearchQuery.trim().toLowerCase();
    if (!query) {
      return this.genres();
    }

    return this.genres().filter((item) => [item.label, item.code]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(query));
  }

  filteredAllProducts(): Product[] {
    const query = this.productSearchQuery.trim().toLowerCase();
    if (!query) {
      return this.allProducts();
    }

    return this.allProducts().filter((product) => {
      const haystack = [
        product.titre,
        product.seller?.nom,
        product.categorie?.label,
        product.genre?.label,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }

  paginatedAllProducts(): Product[] {
    return this.paginate(this.filteredAllProducts(), this.productPage());
  }

  paginatedAdminOrders(): AdminOrder[] {
    return this.paginate(this.filteredAdminOrders(), this.salesPage());
  }

  paginatedUsers(): UserResponse[] {
    return this.paginate(this.filteredUsers(), this.usersPage());
  }

  paginatedCategories(): ReferenceItem[] {
    return this.paginate(this.filteredCategories(), this.categoriesPage());
  }

  paginatedGenres(): ReferenceItem[] {
    return this.paginate(this.filteredGenres(), this.genresPage());
  }

  pageCount(totalItems: number): number {
    return Math.max(1, Math.ceil(totalItems / AdminDashboardComponent.PAGE_SIZE));
  }

  pages(totalItems: number): number[] {
    return Array.from({ length: this.pageCount(totalItems) }, (_, index) => index + 1);
  }

  setProductPage(page: number): void {
    this.productPage.set(this.normalizePage(page, this.filteredAllProducts().length));
  }

  setSalesPage(page: number): void {
    this.salesPage.set(this.normalizePage(page, this.filteredAdminOrders().length));
  }

  setUsersPage(page: number): void {
    this.usersPage.set(this.normalizePage(page, this.filteredUsers().length));
  }

  setCategoriesPage(page: number): void {
    this.categoriesPage.set(this.normalizePage(page, this.filteredCategories().length));
  }

  setGenresPage(page: number): void {
    this.genresPage.set(this.normalizePage(page, this.filteredGenres().length));
  }

  openOrderDetails(order: AdminOrder): void {
    this.selectedAdminOrder.set(order);
  }

  closeOrderDetails(): void {
    this.selectedAdminOrder.set(null);
  }

  private paginate<T>(items: T[], page: number): T[] {
    const currentPage = this.normalizePage(page, items.length);
    const startIndex = (currentPage - 1) * AdminDashboardComponent.PAGE_SIZE;
    return items.slice(startIndex, startIndex + AdminDashboardComponent.PAGE_SIZE);
  }

  private normalizePage(page: number, totalItems: number): number {
    const maxPage = this.pageCount(totalItems);
    return Math.min(Math.max(1, page), maxPage);
  }
}
