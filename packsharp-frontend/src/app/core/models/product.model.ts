export interface ReferenceItem {
  id: number;
  code: string;
  label: string;
  commissionPercentage?: number | null;
}

export interface SellerInfo {
  id: number;
  nom: string;
  email: string;
}

export interface Product {
  id: number;
  titre: string;
  description: string;
  prix: number;
  categorie?: ReferenceItem;
  genre?: ReferenceItem;
  fileUrl: string;
  previewUrl?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'INACTIVE';
  seller?: SellerInfo;
  dateCreation: string;
}

export interface ProductApiResponse {
  id: number;
  titre: string;
  description: string;
  prix: number | string | null;
  price?: number | string | null;
  categorieId?: number | null;
  categorieCode?: string | null;
  categorieLabel?: string | null;
  genreId?: number | null;
  genreCode?: string | null;
  genreLabel?: string | null;
  sellerId?: number | null;
  sellerName?: string | null;
  fileUrl: string | null;
  previewUrl?: string | null;
  status?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'INACTIVE' | string | null;
  statut?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'INACTIVE' | string | null;
  dateCreation: string;
  categorie?: ReferenceItem | null;
  genre?: ReferenceItem | null;
  seller?: Partial<SellerInfo> | null;
}

export interface ProductRequest {
  titre: string;
  description: string;
  prix: number;
  categorieId: number;
  genreId: number;
  fileUrl: string;
  previewUrl?: string;
}

export interface PublicSellerProfile {
  id: number;
  nom: string;
  email: string;
  profileImageUrl?: string;
  coverImageUrl?: string;
  bio?: string;
  telephone?: string;
  adresse?: string;
  instagramUrl?: string;
  tiktokUrl?: string;
  youtubeUrl?: string;
  beatstarsUrl?: string;
  role: 'USER' | 'SELLER' | 'ADMIN';
  dateCreation: string;
  totalApprovedProducts: number;
  totalSales: number;
  totalCategories: number;
  totalGenres: number;
  latestReleaseAt?: string;
  products: Product[];
}

export interface PublicSellerProfileApiResponse {
  id: number;
  nom: string;
  email: string;
  profileImageUrl?: string | null;
  coverImageUrl?: string | null;
  bio?: string | null;
  telephone?: string | null;
  adresse?: string | null;
  instagramUrl?: string | null;
  tiktokUrl?: string | null;
  youtubeUrl?: string | null;
  beatstarsUrl?: string | null;
  role: 'USER' | 'SELLER' | 'ADMIN';
  dateCreation: string;
  totalApprovedProducts: number | null;
  totalSales: number | null;
  totalCategories?: number | null;
  totalGenres?: number | null;
  latestReleaseAt?: string | null;
  products: ProductApiResponse[];
}

export function normalizeAssetUrl(url: string | null | undefined, apiBaseUrl: string): string | undefined {
  if (!url) {
    return undefined;
  }

  const value = url.trim();
  if (!value) {
    return undefined;
  }

  if (
    value.startsWith('http://')
    || value.startsWith('https://')
    || value.startsWith('data:')
    || value.startsWith('blob:')
  ) {
    try {
      const parsedUrl = new URL(value);
      const currentHostname =
        typeof globalThis !== 'undefined' && 'location' in globalThis
          ? globalThis.location.hostname
          : 'localhost';
      const isCurrentLocalHost = currentHostname === 'localhost' || currentHostname === '127.0.0.1';

      if (!isCurrentLocalHost && parsedUrl.hostname === 'localhost' && parsedUrl.pathname.startsWith('/uploads/')) {
        return parsedUrl.pathname;
      }
    } catch {
      return value;
    }

    return value;
  }

  if (value.startsWith('/uploads/')) {
    return value;
  }

  if (!apiBaseUrl) {
    return value;
  }

  if (value.startsWith('/')) {
    return `${apiBaseUrl}${value}`;
  }

  if (value.startsWith('uploads/')) {
    return `${apiBaseUrl}/${value}`;
  }

  return value;
}

export function mapProductResponse(response: ProductApiResponse, apiBaseUrl = ''): Product {
  const rawPrice = response.prix ?? response.price ?? 0;
  const parsedPrice = typeof rawPrice === 'number' ? rawPrice : Number(rawPrice ?? 0);
  const rawStatus = (response.status ?? response.statut ?? 'PENDING').toString().toUpperCase();
  const categorie = response.categorie ?? (
    response.categorieId != null || response.categorieCode || response.categorieLabel
      ? {
          id: response.categorieId ?? 0,
          code: response.categorieCode ?? '',
          label: response.categorieLabel ?? '',
        }
      : undefined
  );

  const genre = response.genre ?? (
    response.genreId != null || response.genreCode || response.genreLabel
      ? {
          id: response.genreId ?? 0,
          code: response.genreCode ?? '',
          label: response.genreLabel ?? '',
        }
      : undefined
  );

  const seller = response.seller ?? (
    response.sellerId != null || response.sellerName
      ? {
          id: response.sellerId ?? 0,
          nom: response.sellerName ?? '',
          email: '',
        }
      : undefined
  );

  return {
    id: response.id,
    titre: response.titre,
    description: response.description,
    prix: Number.isFinite(parsedPrice) ? parsedPrice : 0,
    categorie,
    genre,
    fileUrl: normalizeAssetUrl(response.fileUrl, apiBaseUrl) ?? '',
    previewUrl: normalizeAssetUrl(response.previewUrl, apiBaseUrl),
    status: (
      rawStatus === 'APPROVED'
      || rawStatus === 'REJECTED'
      || rawStatus === 'INACTIVE'
      || rawStatus === 'PENDING'
        ? rawStatus
        : 'PENDING'
    ) as Product['status'],
    seller: seller && seller.nom ? { id: seller.id ?? 0, nom: seller.nom, email: seller.email ?? '' } : undefined,
    dateCreation: response.dateCreation,
  };
}

export function mapPublicSellerProfileResponse(response: PublicSellerProfileApiResponse, apiBaseUrl = ''): PublicSellerProfile {
  return {
    id: response.id,
    nom: response.nom,
    email: response.email,
    profileImageUrl: normalizeAssetUrl(response.profileImageUrl, apiBaseUrl),
    coverImageUrl: normalizeAssetUrl(response.coverImageUrl, apiBaseUrl),
    bio: response.bio?.trim() || undefined,
    telephone: response.telephone?.trim() || undefined,
    adresse: response.adresse?.trim() || undefined,
    instagramUrl: response.instagramUrl?.trim() || undefined,
    tiktokUrl: response.tiktokUrl?.trim() || undefined,
    youtubeUrl: response.youtubeUrl?.trim() || undefined,
    beatstarsUrl: response.beatstarsUrl?.trim() || undefined,
    role: response.role,
    dateCreation: response.dateCreation,
    totalApprovedProducts: Number(response.totalApprovedProducts ?? response.products?.length ?? 0),
    totalSales: Number(response.totalSales ?? 0),
    totalCategories: Number(response.totalCategories ?? 0),
    totalGenres: Number(response.totalGenres ?? 0),
    latestReleaseAt: response.latestReleaseAt || undefined,
    products: (response.products ?? []).map((product) => mapProductResponse(product, apiBaseUrl)),
  };
}
