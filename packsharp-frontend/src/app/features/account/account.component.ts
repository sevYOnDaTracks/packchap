import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { UserProfile } from '../../core/models/auth.model';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-[#0a0a0a] min-h-screen">
    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-white mb-1">Mon profil</h1>
        <p class="text-gray-500">Modifiez vos informations personnelles sans toucher a votre email.</p>
      </div>

      <div class="bg-[#141414] border border-white/8 rounded-2xl p-6">
        <div class="mb-8 overflow-hidden rounded-3xl border border-white/8 bg-[#0d0d0d]">
          <div class="relative h-52 overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(239,68,68,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(244,63,94,0.12),transparent_30%)] sm:h-56">
            @if (profile()?.coverImageUrl) {
              <img [src]="profile()!.coverImageUrl" [alt]="profile()!.nom" class="h-full w-full object-cover" />
              <div class="absolute inset-0 bg-black/35"></div>
            }

            <div class="absolute right-4 top-4">
              <input #coverInput type="file" accept="image/png,image/jpeg,image/jpg,image/webp,image/gif" class="hidden" (change)="onCoverImageSelected($event)" />
              <button
                type="button"
                (click)="coverInput.click()"
                [disabled]="uploadingCoverImage()"
                class="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/50 px-4 py-2 text-sm font-medium text-white backdrop-blur transition hover:bg-black/60 disabled:cursor-not-allowed disabled:opacity-60"
              >
                @if (uploadingCoverImage()) {
                  <span class="inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                }
                {{ uploadingCoverImage() ? 'Upload...' : 'Changer la couverture' }}
              </button>
            </div>
          </div>

          <div class="bg-[#0d0d0d]/95 px-6 pb-6">
            <div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div class="flex flex-col gap-4 sm:flex-row sm:items-end">
                <div class="relative -mt-14 shrink-0 sm:-mt-16">
                  @if (profile()?.profileImageUrl) {
                    <img [src]="profile()!.profileImageUrl" [alt]="profile()!.nom" class="h-28 w-28 rounded-3xl border-4 border-gray-950 object-cover shadow-xl shadow-black/30 sm:h-32 sm:w-32" />
                  } @else {
                    <div class="flex h-28 w-28 items-center justify-center rounded-3xl border-4 border-gray-950 bg-red-500/10 text-3xl font-bold text-red-300 shadow-xl shadow-black/30 sm:h-32 sm:w-32">
                      {{ initials() }}
                    </div>
                  }

                  <input #profileInput type="file" accept="image/png,image/jpeg,image/jpg,image/webp,image/gif" class="hidden" (change)="onProfileImageSelected($event)" />
                  <button
                    type="button"
                    (click)="profileInput.click()"
                    [disabled]="uploadingProfileImage()"
                    class="absolute -bottom-2 -right-2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/8 bg-[#141414] text-gray-300 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                    aria-label="Changer la photo de profil"
                  >
                    @if (uploadingProfileImage()) {
                      <span class="inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                    } @else {
                      <svg class="h-4 w-4 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M15.232 5.232l3.536 3.536M9 13l6.232-6.232a2.5 2.5 0 113.536 3.536L12.536 16.536a4 4 0 01-1.79 1.036L7 18l.428-3.746A4 4 0 018.464 12.464L9 13z" />
                      </svg>
                    }
                  </button>
                </div>

                <div class="pt-4 sm:pt-0">
                  <h2 class="text-2xl font-bold text-white">{{ profile()?.nom || form.nom || 'Mon profil' }}</h2>
                  <p class="mt-1 text-sm text-gray-500">{{ profile()?.email || 'Email indisponible' }}</p>
                  <p class="mt-3 max-w-xl text-sm text-gray-500">Photo de profil et photo de couverture visibles sur votre profil public vendeur.</p>
                </div>
              </div>

              <div class="text-xs uppercase tracking-[0.18em] text-gray-600 sm:text-right">
                Profil public
              </div>
            </div>
          </div>
        </div>

        <div class="flex items-start justify-between gap-4 mb-6">
          <div>
            <h2 class="text-lg font-semibold text-white">Informations du compte</h2>
            <p class="text-sm text-gray-500">Vous pouvez modifier votre nom et votre mot de passe. L'email reste verrouille.</p>
          </div>
          @if (loading()) {
            <div class="w-5 h-5 border-2 border-white/10 border-t-red-500 rounded-full animate-spin flex-shrink-0"></div>
          }
        </div>

        @if (error()) {
          <div class="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {{ error() }}
          </div>
        }

        @if (success()) {
          <div class="mb-4 rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-300">
            {{ success() }}
          </div>
        }

        <form class="grid grid-cols-1 md:grid-cols-2 gap-4" (ngSubmit)="saveProfile()">
          <label class="block md:col-span-2">
            <span class="mb-2 block text-sm font-medium text-gray-300">Bio vendeur</span>
            <textarea
              name="bio"
              [(ngModel)]="form.bio"
              rows="4"
              class="w-full resize-none rounded-xl border border-white/10 bg-[#1a1a1a] px-4 py-3 text-white outline-none transition focus:border-red-500"
              placeholder="Parlez de votre univers, de vos styles et de ce que les acheteurs vont trouver sur votre profil."
            ></textarea>
          </label>

          <div class="md:col-span-2">
            <div class="inline-flex rounded-2xl border border-white/8 bg-[#101010] p-1">
              <button
                type="button"
                (click)="activeTab.set('personal')"
                class="rounded-xl px-4 py-2 text-sm font-medium transition-colors"
                [class]="activeTab() === 'personal' ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white'"
              >
                Infos personnelles
              </button>
              <button
                type="button"
                (click)="activeTab.set('social')"
                class="rounded-xl px-4 py-2 text-sm font-medium transition-colors"
                [class]="activeTab() === 'social' ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white'"
              >
                Reseaux sociaux
              </button>
            </div>
          </div>

          @if (activeTab() === 'personal') {
            <label class="block">
              <span class="mb-2 block text-sm font-medium text-gray-300">Nom d'utilisateur</span>
              <input
                type="text"
                name="nom"
                [(ngModel)]="form.nom"
                (ngModelChange)="onNomChange($event)"
                class="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-4 py-3 text-white outline-none transition focus:border-red-500"
                placeholder="Votre nom d'utilisateur"
                required
              />
              @if (usernameChecking()) {
                <p class="mt-2 text-xs text-gray-400">Verification du nom d'utilisateur...</p>
              } @else if (form.nom.trim().length > 0 && usernameAvailable() === true) {
                <p class="mt-2 text-xs text-green-400">Nom d'utilisateur disponible.</p>
              } @else if (form.nom.trim().length > 0 && usernameAvailable() === false) {
                <p class="mt-2 text-xs text-red-400">Ce nom d'utilisateur est deja pris.</p>
              }
            </label>

            <label class="block">
              <span class="mb-2 block text-sm font-medium text-gray-300">Email</span>
              <input
                type="email"
                [value]="profile()?.email || ''"
                class="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-4 py-3 text-gray-400 outline-none"
                readonly
              />
            </label>

            <label class="block">
              <span class="mb-2 block text-sm font-medium text-gray-300">Numero de telephone</span>
              <input
                type="text"
                name="telephone"
                [(ngModel)]="form.telephone"
                class="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-4 py-3 text-white outline-none transition focus:border-red-500"
                placeholder="+225 07 00 00 00 00"
              />
            </label>

            <label class="block">
              <span class="mb-2 block text-sm font-medium text-gray-300">Adresse</span>
              <input
                type="text"
                name="adresse"
                [(ngModel)]="form.adresse"
                class="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-4 py-3 text-white outline-none transition focus:border-red-500"
                placeholder="Abidjan, Cocody"
              />
            </label>

            <label class="block">
              <span class="mb-2 block text-sm font-medium text-gray-300">Mot de passe actuel</span>
              <input
                type="password"
                name="motDePasseActuel"
                [(ngModel)]="form.motDePasseActuel"
                class="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-4 py-3 text-white outline-none transition focus:border-red-500"
                placeholder="Laisser vide pour ne pas changer"
              />
            </label>

            <label class="block">
              <span class="mb-2 block text-sm font-medium text-gray-300">Nouveau mot de passe</span>
              <input
                type="password"
                name="nouveauMotDePasse"
                [(ngModel)]="form.nouveauMotDePasse"
                class="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-4 py-3 text-white outline-none transition focus:border-red-500"
                placeholder="Minimum 6 caracteres"
              />
            </label>
          } @else {
            <label class="block">
              <span class="mb-2 block text-sm font-medium text-gray-300">Instagram</span>
              <input
                type="url"
                name="instagramUrl"
                [(ngModel)]="form.instagramUrl"
                class="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-4 py-3 text-white outline-none transition focus:border-red-500"
                placeholder="https://instagram.com/votreprofil"
              />
            </label>

            <label class="block">
              <span class="mb-2 block text-sm font-medium text-gray-300">TikTok</span>
              <input
                type="url"
                name="tiktokUrl"
                [(ngModel)]="form.tiktokUrl"
                class="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-4 py-3 text-white outline-none transition focus:border-red-500"
                placeholder="https://tiktok.com/@votreprofil"
              />
            </label>

            <label class="block">
              <span class="mb-2 block text-sm font-medium text-gray-300">YouTube</span>
              <input
                type="url"
                name="youtubeUrl"
                [(ngModel)]="form.youtubeUrl"
                class="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-4 py-3 text-white outline-none transition focus:border-red-500"
                placeholder="https://youtube.com/@votrechaine"
              />
            </label>

            <label class="block">
              <span class="mb-2 block text-sm font-medium text-gray-300">BeatStars</span>
              <input
                type="url"
                name="beatstarsUrl"
                [(ngModel)]="form.beatstarsUrl"
                class="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-4 py-3 text-white outline-none transition focus:border-red-500"
                placeholder="https://beatstars.com/votreprofil"
              />
            </label>
          }

          <div class="md:col-span-2 flex items-center justify-end">
            <button
              type="submit"
              [disabled]="saving() || usernameChecking() || usernameAvailable() === false"
              class="inline-flex items-center justify-center rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              @if (saving()) {
                <span class="mr-2 inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
              }
              Enregistrer mes informations
            </button>
          </div>
        </form>
      </div>
    </div>
    </div>
  `
})
export class AccountComponent implements OnInit {
  readonly auth = inject(AuthService);

  profile = signal<UserProfile | null>(null);
  loading = signal(true);
  saving = signal(false);
  error = signal('');
  success = signal('');
  uploadingProfileImage = signal(false);
  uploadingCoverImage = signal(false);
  usernameChecking = signal(false);
  usernameAvailable = signal<boolean | null>(null);
  activeTab = signal<'personal' | 'social'>('personal');
  private usernameCheckTimeout: ReturnType<typeof setTimeout> | null = null;

  form = {
    nom: '',
    bio: '',
    telephone: '',
    adresse: '',
    instagramUrl: '',
    tiktokUrl: '',
    youtubeUrl: '',
    beatstarsUrl: '',
    motDePasseActuel: '',
    nouveauMotDePasse: ''
  };

  initials(): string {
    const name = this.profile()?.nom?.trim() || this.form.nom.trim();
    if (!name) {
      return 'P';
    }

    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');
  }

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.loading.set(true);
    this.error.set('');

    this.auth.getMyProfile().subscribe({
      next: (profile) => {
        this.profile.set(profile);
        this.form.nom = profile.nom;
        this.form.bio = profile.bio || '';
        this.form.telephone = profile.telephone || '';
        this.form.adresse = profile.adresse || '';
        this.form.instagramUrl = profile.instagramUrl || '';
        this.form.tiktokUrl = profile.tiktokUrl || '';
        this.form.youtubeUrl = profile.youtubeUrl || '';
        this.form.beatstarsUrl = profile.beatstarsUrl || '';
        this.usernameAvailable.set(true);
        this.loading.set(false);
      },
      error: () => {
        this.error.set("Impossible de charger votre profil pour le moment.");
        this.loading.set(false);
      }
    });
  }

  saveProfile(): void {
    this.error.set('');
    this.success.set('');

    if (!this.form.nom.trim()) {
      this.error.set("Le nom est obligatoire.");
      return;
    }

    if (this.usernameChecking() || this.usernameAvailable() === false) {
      this.error.set("Choisissez un nom d'utilisateur disponible.");
      return;
    }

    const wantsPasswordChange = !!this.form.motDePasseActuel || !!this.form.nouveauMotDePasse;
    if (wantsPasswordChange && (!this.form.motDePasseActuel || !this.form.nouveauMotDePasse)) {
      this.error.set("Renseignez le mot de passe actuel et le nouveau mot de passe.");
      return;
    }

    this.saving.set(true);
    this.auth.updateMyProfile({
      nom: this.form.nom.trim(),
      bio: this.form.bio.trim() || undefined,
      telephone: this.form.telephone.trim() || undefined,
      adresse: this.form.adresse.trim() || undefined,
      instagramUrl: this.form.instagramUrl.trim() || undefined,
      tiktokUrl: this.form.tiktokUrl.trim() || undefined,
      youtubeUrl: this.form.youtubeUrl.trim() || undefined,
      beatstarsUrl: this.form.beatstarsUrl.trim() || undefined,
      motDePasseActuel: this.form.motDePasseActuel || undefined,
      nouveauMotDePasse: this.form.nouveauMotDePasse || undefined
    }).subscribe({
      next: (profile) => {
        this.profile.set(profile);
        this.form.nom = profile.nom;
        this.form.bio = profile.bio || '';
        this.form.telephone = profile.telephone || '';
        this.form.adresse = profile.adresse || '';
        this.form.instagramUrl = profile.instagramUrl || '';
        this.form.tiktokUrl = profile.tiktokUrl || '';
        this.form.youtubeUrl = profile.youtubeUrl || '';
        this.form.beatstarsUrl = profile.beatstarsUrl || '';
        this.usernameAvailable.set(true);
        this.form.motDePasseActuel = '';
        this.form.nouveauMotDePasse = '';
        this.success.set("Vos informations ont ete mises a jour.");
        this.saving.set(false);
      },
      error: (error) => {
        this.error.set(error?.error?.message || "Impossible de mettre a jour votre profil.");
        this.saving.set(false);
      }
    });
  }

  onNomChange(value: string): void {
    this.error.set('');

    if (this.usernameCheckTimeout) {
      clearTimeout(this.usernameCheckTimeout);
    }

    const normalizedValue = value.trim();
    const currentProfileName = this.profile()?.nom?.trim() || '';

    if (normalizedValue.length < 3) {
      this.usernameChecking.set(false);
      this.usernameAvailable.set(null);
      return;
    }

    if (normalizedValue.toLowerCase() === currentProfileName.toLowerCase()) {
      this.usernameChecking.set(false);
      this.usernameAvailable.set(true);
      return;
    }

    this.usernameChecking.set(true);
    this.usernameCheckTimeout = setTimeout(() => {
      this.auth.checkMyUsernameAvailability(normalizedValue).subscribe({
        next: (response) => {
          this.usernameAvailable.set(response.available);
          this.usernameChecking.set(false);
        },
        error: () => {
          this.usernameAvailable.set(null);
          this.usernameChecking.set(false);
        }
      });
    }, 350);
  }

  onProfileImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    this.error.set('');
    this.success.set('');
    this.uploadingProfileImage.set(true);
    this.auth.uploadMyProfileImage(file).subscribe({
      next: (profile) => {
        this.profile.set(profile);
        this.success.set('Votre photo de profil a ete mise a jour.');
        this.uploadingProfileImage.set(false);
        input.value = '';
      },
      error: (error) => {
        this.error.set(error?.error?.message || 'Impossible d uploader votre photo de profil.');
        this.uploadingProfileImage.set(false);
        input.value = '';
      }
    });
  }

  onCoverImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    this.error.set('');
    this.success.set('');
    this.uploadingCoverImage.set(true);
    this.auth.uploadMyCoverImage(file).subscribe({
      next: (profile) => {
        this.profile.set(profile);
        this.success.set('Votre photo de couverture a ete mise a jour.');
        this.uploadingCoverImage.set(false);
        input.value = '';
      },
      error: (error) => {
        this.error.set(error?.error?.message || 'Impossible d uploader votre photo de couverture.');
        this.uploadingCoverImage.set(false);
        input.value = '';
      }
    });
  }
}
