import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Product, ProductApiResponse, ProductRequest, mapProductResponse, normalizeAssetUrl } from '../models/product.model';
import { AdminOrder, AdminOrderApiResponse, mapAdminOrderResponse } from '../models/order.model';
import { environment } from '../../../environments/environment';

export interface UserResponse {
  id: number;
  nom: string;
  email: string;
  role: 'USER' | 'SELLER' | 'ADMIN';
  dateCreation: string;
}

export interface ReferenceItem {
  id: number;
  code: string;
  label: string;
  commissionPercentage?: number | null;
}

export interface ReferenceRequest {
  code: string;
  label: string;
  commissionPercentage?: number | null;
}

export interface AdminUserUpdate {
  nom: string;
  email: string;
  role: 'USER' | 'SELLER' | 'ADMIN';
}

export interface FileUploadResponse {
  url: string;
  path: string;
  filename: string;
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Products
  getAllProducts(): Observable<Product[]> {
    return this.http
      .get<ProductApiResponse[]>(`${this.base}/admin/products`)
      .pipe(map((products) => products.map((product) => mapProductResponse(product, this.base))));
  }

  getPendingProducts(): Observable<Product[]> {
    return this.http
      .get<ProductApiResponse[]>(`${this.base}/admin/products/pending`)
      .pipe(map((products) => products.map((product) => mapProductResponse(product, this.base))));
  }

  updateProduct(id: number, data: ProductRequest): Observable<Product> {
    return this.http
      .put<ProductApiResponse>(`${this.base}/admin/products/${id}`, data)
      .pipe(map((product) => mapProductResponse(product, this.base)));
  }

  approveProduct(id: number): Observable<Product> {
    return this.http
      .put<ProductApiResponse>(`${this.base}/admin/products/${id}/approve`, {})
      .pipe(map((product) => mapProductResponse(product, this.base)));
  }

  rejectProduct(id: number): Observable<Product> {
    return this.http
      .put<ProductApiResponse>(`${this.base}/admin/products/${id}/reject`, {})
      .pipe(map((product) => mapProductResponse(product, this.base)));
  }

  activateProduct(id: number): Observable<Product> {
    return this.http
      .put<ProductApiResponse>(`${this.base}/admin/products/${id}/activate`, {})
      .pipe(map((product) => mapProductResponse(product, this.base)));
  }

  deactivateProduct(id: number): Observable<Product> {
    return this.http
      .put<ProductApiResponse>(`${this.base}/admin/products/${id}/deactivate`, {})
      .pipe(map((product) => mapProductResponse(product, this.base)));
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/admin/products/${id}`);
  }

  uploadPreviewImage(file: File): Observable<FileUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http
      .post<FileUploadResponse>(`${this.base}/seller/uploads/preview-image`, formData)
      .pipe(
        map((response) => ({
          ...response,
          url: normalizeAssetUrl(response.url, this.base) ?? '',
        }))
      );
  }

  // Users
  getAllUsers(): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(`${this.base}/admin/users`);
  }

  getAllOrders(): Observable<AdminOrder[]> {
    return this.http
      .get<AdminOrderApiResponse[]>(`${this.base}/admin/orders`)
      .pipe(map((orders) => orders.map((order) => mapAdminOrderResponse(order, this.base))));
  }

  updateUser(id: number, data: AdminUserUpdate): Observable<UserResponse> {
    return this.http.put<UserResponse>(`${this.base}/admin/users/${id}`, data);
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete(`${this.base}/admin/users/${id}`);
  }

  // Categories
  getCategories(): Observable<ReferenceItem[]> {
    return this.http.get<ReferenceItem[]>(`${this.base}/admin/references/categories`);
  }

  createCategory(data: ReferenceRequest): Observable<ReferenceItem> {
    return this.http.post<ReferenceItem>(`${this.base}/admin/references/categories`, data);
  }

  updateCategory(id: number, data: ReferenceRequest): Observable<ReferenceItem> {
    return this.http.put<ReferenceItem>(`${this.base}/admin/references/categories/${id}`, data);
  }

  deleteCategory(id: number): Observable<any> {
    return this.http.delete(`${this.base}/admin/references/categories/${id}`);
  }

  // Genres
  getGenres(): Observable<ReferenceItem[]> {
    return this.http.get<ReferenceItem[]>(`${this.base}/admin/references/genres`);
  }

  createGenre(data: ReferenceRequest): Observable<ReferenceItem> {
    return this.http.post<ReferenceItem>(`${this.base}/admin/references/genres`, data);
  }

  updateGenre(id: number, data: ReferenceRequest): Observable<ReferenceItem> {
    return this.http.put<ReferenceItem>(`${this.base}/admin/references/genres/${id}`, data);
  }

  deleteGenre(id: number): Observable<any> {
    return this.http.delete(`${this.base}/admin/references/genres/${id}`);
  }
}
