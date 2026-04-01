import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, map, tap } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest, UpdateProfileRequest, UserProfile, UserProfileApiResponse, UsernameAvailabilityResponse, mapUserProfileResponse } from '../models/auth.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'packsharp_token';
  private readonly USER_KEY = 'packsharp_user';

  private _currentUser = signal<AuthResponse | null>(this.loadUser());

  currentUser = this._currentUser.asReadonly();
  isLoggedIn = computed(() => !!this._currentUser());
  isAdmin = computed(() => this._currentUser()?.role === 'ADMIN');
  isSeller = computed(() => ['SELLER', 'ADMIN'].includes(this._currentUser()?.role || ''));

  constructor(private http: HttpClient, private router: Router) {}

  login(data: LoginRequest): Observable<AuthResponse> {
    this.clearStoredAuth();
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, data).pipe(
      tap(res => this.saveAuth(res))
    );
  }

  register(data: RegisterRequest): Observable<AuthResponse> {
    this.clearStoredAuth();
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, data).pipe(
      tap(res => this.saveAuth(res))
    );
  }

  checkUsernameAvailability(nom: string): Observable<UsernameAvailabilityResponse> {
    return this.http.get<UsernameAvailabilityResponse>(`${environment.apiUrl}/auth/check-username`, {
      params: { nom }
    });
  }

  getMyProfile(): Observable<UserProfile> {
    return this.http
      .get<UserProfileApiResponse>(`${environment.apiUrl}/users/me`)
      .pipe(map((profile) => mapUserProfileResponse(profile, environment.apiUrl)));
  }

  checkMyUsernameAvailability(nom: string): Observable<UsernameAvailabilityResponse> {
    return this.http.get<UsernameAvailabilityResponse>(`${environment.apiUrl}/users/me/check-username`, {
      params: { nom }
    });
  }

  updateMyProfile(data: UpdateProfileRequest): Observable<UserProfile> {
    return this.http
      .put<UserProfileApiResponse>(`${environment.apiUrl}/users/me`, data)
      .pipe(
        map((profile) => mapUserProfileResponse(profile, environment.apiUrl)),
        tap(profile => this.updateStoredUser(profile))
      );
  }

  uploadMyProfileImage(file: File): Observable<UserProfile> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http
      .post<UserProfileApiResponse>(`${environment.apiUrl}/users/me/profile-image`, formData)
      .pipe(
        map((profile) => mapUserProfileResponse(profile, environment.apiUrl)),
        tap(profile => this.updateStoredUser(profile))
      );
  }

  uploadMyCoverImage(file: File): Observable<UserProfile> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http
      .post<UserProfileApiResponse>(`${environment.apiUrl}/users/me/cover-image`, formData)
      .pipe(
        map((profile) => mapUserProfileResponse(profile, environment.apiUrl)),
        tap(profile => this.updateStoredUser(profile))
      );
  }

  logout(): void {
    this.clearStoredAuth();
    this._currentUser.set(null);
    this.router.navigate(['/']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private saveAuth(res: AuthResponse): void {
    localStorage.setItem(this.TOKEN_KEY, res.token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(res));
    this._currentUser.set(res);
  }

  private clearStoredAuth(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this._currentUser.set(null);
  }

  private updateStoredUser(profile: UserProfile): void {
    const current = this._currentUser();
    if (!current) {
      return;
    }

    const nextUser: AuthResponse = {
      ...current,
      nom: profile.nom,
      role: profile.role
    };

    localStorage.setItem(this.USER_KEY, JSON.stringify(nextUser));
    this._currentUser.set(nextUser);
  }

  private loadUser(): AuthResponse | null {
    const raw = localStorage.getItem(this.USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }
}
