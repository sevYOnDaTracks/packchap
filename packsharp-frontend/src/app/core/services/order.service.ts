import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Order, OrderApiResponse, CreateOrderRequest, SellerOrder, SellerOrderApiResponse, DownloadResponse, mapOrderResponse, mapSellerOrderResponse } from '../models/order.model';
import { normalizeAssetUrl } from '../models/product.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OrderService {
  constructor(private http: HttpClient) {}

  create(data: CreateOrderRequest): Observable<Order> {
    return this.http
      .post<OrderApiResponse>(`${environment.apiUrl}/orders`, data)
      .pipe(map((order) => mapOrderResponse(order)));
  }

  getMyOrders(): Observable<Order[]> {
    return this.http
      .get<OrderApiResponse[]>(`${environment.apiUrl}/orders/my-orders`)
      .pipe(map((orders) => orders.map((order) => mapOrderResponse({ ...order, productPreviewUrl: normalizeAssetUrl(order.productPreviewUrl, environment.apiUrl) }))));
  }

  downloadInvoice(orderId: number): Observable<Blob> {
    return this.http.get(`${environment.apiUrl}/orders/${orderId}/invoice`, {
      responseType: 'blob',
    });
  }

  downloadPurchasedProduct(productId: number): Observable<DownloadResponse> {
    return this.http
      .get<DownloadResponse>(`${environment.apiUrl}/downloads/${productId}`)
      .pipe(
        map((response) => ({
          ...response,
          fileUrl: normalizeAssetUrl(response.fileUrl, environment.apiUrl) ?? response.fileUrl,
        }))
      );
  }

  getSellerOrders(): Observable<SellerOrder[]> {
    return this.http
      .get<SellerOrderApiResponse[]>(`${environment.apiUrl}/seller/orders`)
      .pipe(map((orders) => orders.map((order) => mapSellerOrderResponse(order, environment.apiUrl))));
  }
}
