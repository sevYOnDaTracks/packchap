import { normalizeAssetUrl } from './product.model';

export interface LoginRequest {
  email: string;
  motDePasse: string;
}

export interface RegisterRequest {
  nom: string;
  email: string;
  motDePasse: string;
}

export interface AuthResponse {
  token: string;
  id: number;
  role: 'USER' | 'SELLER' | 'ADMIN';
  nom: string;
}

export interface UserProfile {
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
}

export interface UserProfileApiResponse {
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
}

export interface UpdateProfileRequest {
  nom: string;
  bio?: string;
  telephone?: string;
  adresse?: string;
  instagramUrl?: string;
  tiktokUrl?: string;
  youtubeUrl?: string;
  beatstarsUrl?: string;
  motDePasseActuel?: string;
  nouveauMotDePasse?: string;
}

export interface UsernameAvailabilityResponse {
  nom: string;
  available: boolean;
}

export function mapUserProfileResponse(response: UserProfileApiResponse, apiBaseUrl = ''): UserProfile {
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
  };
}
