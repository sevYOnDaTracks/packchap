import { Product, ProductApiResponse, mapProductResponse } from './product.model';

export interface CartItem {
  id: number;
  product: Product;
  addedAt: string;
}

export interface CartItemApiResponse {
  id: number;
  addedAt: string;
  product: ProductApiResponse;
}

export interface AddToCartRequest {
  productId: number;
}

export function mapCartItemResponse(response: CartItemApiResponse, apiBaseUrl = ''): CartItem {
  return {
    id: response.id,
    addedAt: response.addedAt,
    product: mapProductResponse(response.product, apiBaseUrl),
  };
}
