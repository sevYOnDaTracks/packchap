import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Product, ProductApiResponse, ProductRequest, PublicSellerProfile, PublicSellerProfileApiResponse, mapProductResponse, mapPublicSellerProfileResponse, normalizeAssetUrl } from '../models/product.model';
import { environment } from '../../../environments/environment';

export interface FileUploadResponse {
  url: string;
  path: string;
  filename: string;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  constructor(private http: HttpClient) {}

  getAll(): Observable<Product[]> {
    return this.http
      .get<ProductApiResponse[]>(`${environment.apiUrl}/products`)
      .pipe(map((products) => products.map((product) => mapProductResponse(product, environment.apiUrl))));
  }

  getById(id: number): Observable<Product> {
    return this.http
      .get<ProductApiResponse>(`${environment.apiUrl}/products/${id}`)
      .pipe(map((product) => mapProductResponse(product, environment.apiUrl)));
  }

  getByCategory(category: string): Observable<Product[]> {
    return this.http
      .get<ProductApiResponse[]>(`${environment.apiUrl}/products/category/${category}`)
      .pipe(map((products) => products.map((product) => mapProductResponse(product, environment.apiUrl))));
  }

  getByGenre(genre: string): Observable<Product[]> {
    return this.http
      .get<ProductApiResponse[]>(`${environment.apiUrl}/products/genre/${genre}`)
      .pipe(map((products) => products.map((product) => mapProductResponse(product, environment.apiUrl))));
  }

  getSellerProfile(id: number): Observable<PublicSellerProfile> {
    return this.http
      .get<PublicSellerProfileApiResponse>(`${environment.apiUrl}/sellers/${id}`)
      .pipe(map((seller) => mapPublicSellerProfileResponse(seller, environment.apiUrl)));
  }

  // Seller endpoints
  getMyProducts(): Observable<Product[]> {
    return this.http
      .get<ProductApiResponse[]>(`${environment.apiUrl}/seller/products`)
      .pipe(map((products) => products.map((product) => mapProductResponse(product, environment.apiUrl))));
  }

  create(data: ProductRequest): Observable<Product> {
    return this.http
      .post<ProductApiResponse>(`${environment.apiUrl}/seller/products`, data)
      .pipe(map((product) => mapProductResponse(product, environment.apiUrl)));
  }

  update(id: number, data: ProductRequest): Observable<Product> {
    return this.http
      .put<ProductApiResponse>(`${environment.apiUrl}/seller/products/${id}`, data)
      .pipe(map((product) => mapProductResponse(product, environment.apiUrl)));
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${environment.apiUrl}/seller/products/${id}`);
  }

  uploadPreviewImage(file: File): Observable<FileUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http
      .post<FileUploadResponse>(`${environment.apiUrl}/seller/uploads/preview-image`, formData)
      .pipe(
        map((response) => ({
          ...response,
          url: normalizeAssetUrl(response.url, environment.apiUrl) ?? '',
        }))
      );
  }
}
