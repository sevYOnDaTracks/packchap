import { Product, normalizeAssetUrl } from './product.model';

export interface Order {
  id: number;
  buyerId?: number;
  productId: number;
  productTitle: string;
  sellerId?: number;
  sellerName?: string;
  productPreviewUrl?: string;
  productCategoryLabel?: string;
  productGenreLabel?: string;
  product?: Product;
  montantTotal: number;
  commissionPlateforme: number;
  montantVendeur: number;
  statut: 'PENDING' | 'PAID' | 'CANCELLED';
  dateCreation: string;
}

export interface CreateOrderRequest {
  productId: number;
}

export interface OrderApiResponse {
  id: number;
  buyerId?: number;
  productId: number;
  productTitle: string;
  sellerId?: number | null;
  sellerName?: string | null;
  productPreviewUrl?: string | null;
  productCategoryLabel?: string | null;
  productGenreLabel?: string | null;
  montantTotal: number | string;
  commissionPlateforme: number | string;
  montantVendeur: number | string;
  statut: 'PENDING' | 'PAID' | 'CANCELLED' | string;
  dateCreation: string;
}

export interface SellerOrder {
  id: number;
  buyerId: number;
  buyerName: string;
  buyerEmail: string;
  productId: number;
  productTitle: string;
  productPreviewUrl?: string;
  productCategoryLabel: string;
  productGenreLabel: string;
  montantTotal: number;
  commissionPlateforme: number;
  montantVendeur: number;
  statut: 'PENDING' | 'PAID' | 'CANCELLED';
  dateCreation: string;
}

export interface SellerOrderApiResponse {
  id: number;
  buyerId: number;
  buyerName: string;
  buyerEmail: string;
  productId: number;
  productTitle: string;
  productPreviewUrl?: string | null;
  productCategoryLabel?: string | null;
  productGenreLabel?: string | null;
  montantTotal: number | string;
  commissionPlateforme: number | string;
  montantVendeur: number | string;
  statut: 'PENDING' | 'PAID' | 'CANCELLED' | string;
  dateCreation: string;
}

export interface AdminOrder {
  id: number;
  buyerId: number;
  buyerName: string;
  buyerEmail: string;
  sellerId: number;
  sellerName: string;
  sellerEmail: string;
  productId: number;
  productTitle: string;
  productPreviewUrl?: string;
  productCategoryLabel: string;
  productGenreLabel: string;
  montantTotal: number;
  commissionPlateforme: number;
  montantVendeur: number;
  statut: 'PENDING' | 'PAID' | 'CANCELLED';
  dateCreation: string;
}

export interface AdminOrderApiResponse {
  id: number;
  buyerId: number;
  buyerName: string;
  buyerEmail: string;
  sellerId: number;
  sellerName: string;
  sellerEmail: string;
  productId: number;
  productTitle: string;
  productPreviewUrl?: string | null;
  productCategoryLabel?: string | null;
  productGenreLabel?: string | null;
  montantTotal: number | string;
  commissionPlateforme: number | string;
  montantVendeur: number | string;
  statut: 'PENDING' | 'PAID' | 'CANCELLED' | string;
  dateCreation: string;
}

export interface DownloadResponse {
  productId: number;
  fileUrl: string;
}

export function mapOrderResponse(response: OrderApiResponse): Order {
  const normalizedStatus = (response.statut || 'PENDING').toString().toUpperCase();

  return {
    id: response.id,
    buyerId: response.buyerId,
    productId: response.productId,
    productTitle: response.productTitle,
    sellerId: response.sellerId ?? undefined,
    sellerName: response.sellerName ?? undefined,
    productPreviewUrl: normalizeAssetUrl(response.productPreviewUrl, ''),
    productCategoryLabel: response.productCategoryLabel ?? 'Categorie',
    productGenreLabel: response.productGenreLabel ?? 'Genre',
    product: {
      id: response.productId,
      titre: response.productTitle,
      description: '',
      prix: Number(response.montantTotal ?? 0),
      categorie: response.productCategoryLabel
        ? { id: 0, code: '', label: response.productCategoryLabel }
        : undefined,
      genre: response.productGenreLabel
        ? { id: 0, code: '', label: response.productGenreLabel }
        : undefined,
      fileUrl: '',
      previewUrl: normalizeAssetUrl(response.productPreviewUrl, ''),
      status: 'APPROVED',
      seller: response.sellerName
        ? { id: Number(response.sellerId ?? 0), nom: response.sellerName, email: '' }
        : undefined,
      dateCreation: response.dateCreation,
    },
    montantTotal: Number(response.montantTotal ?? 0),
    commissionPlateforme: Number(response.commissionPlateforme ?? 0),
    montantVendeur: Number(response.montantVendeur ?? 0),
    statut: (
      normalizedStatus === 'PAID'
      || normalizedStatus === 'CANCELLED'
      || normalizedStatus === 'PENDING'
        ? normalizedStatus
        : 'PENDING'
    ) as Order['statut'],
    dateCreation: response.dateCreation,
  };
}

export function mapSellerOrderResponse(response: SellerOrderApiResponse, apiBaseUrl = ''): SellerOrder {
  return {
    id: response.id,
    buyerId: response.buyerId,
    buyerName: response.buyerName,
    buyerEmail: response.buyerEmail,
    productId: response.productId,
    productTitle: response.productTitle,
    productPreviewUrl: normalizeAssetUrl(response.productPreviewUrl, apiBaseUrl),
    productCategoryLabel: response.productCategoryLabel ?? 'Categorie',
    productGenreLabel: response.productGenreLabel ?? 'Genre',
    montantTotal: Number(response.montantTotal ?? 0),
    commissionPlateforme: Number(response.commissionPlateforme ?? 0),
    montantVendeur: Number(response.montantVendeur ?? 0),
    statut: ((response.statut || 'PENDING').toString().toUpperCase() as SellerOrder['statut']),
    dateCreation: response.dateCreation,
  };
}

export function mapAdminOrderResponse(response: AdminOrderApiResponse, apiBaseUrl = ''): AdminOrder {
  return {
    id: response.id,
    buyerId: response.buyerId,
    buyerName: response.buyerName,
    buyerEmail: response.buyerEmail,
    sellerId: response.sellerId,
    sellerName: response.sellerName,
    sellerEmail: response.sellerEmail,
    productId: response.productId,
    productTitle: response.productTitle,
    productPreviewUrl: normalizeAssetUrl(response.productPreviewUrl, apiBaseUrl),
    productCategoryLabel: response.productCategoryLabel ?? 'Categorie',
    productGenreLabel: response.productGenreLabel ?? 'Genre',
    montantTotal: Number(response.montantTotal ?? 0),
    commissionPlateforme: Number(response.commissionPlateforme ?? 0),
    montantVendeur: Number(response.montantVendeur ?? 0),
    statut: ((response.statut || 'PENDING').toString().toUpperCase() as AdminOrder['statut']),
    dateCreation: response.dateCreation,
  };
}
