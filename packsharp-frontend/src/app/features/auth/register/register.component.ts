import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="min-h-[80vh] bg-[#0a0a0a] flex items-center justify-center px-4 py-12">
      <div class="w-full max-w-md">
        <div class="text-center mb-8">
          <a routerLink="/" class="inline-flex items-center gap-2 mb-6">
            <div class="w-9 h-9 bg-red-600 rounded-xl flex items-center justify-center">
              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
              </svg>
            </div>
            <span class="text-xl font-extrabold text-white tracking-tight">Pack<span class="text-red-500">Sharp</span></span>
          </a>
          <h1 class="text-2xl font-bold text-white mb-1">Créez votre compte</h1>
          <p class="text-gray-500 text-sm">Rejoignez la communauté PackSharp</p>
        </div>

        <div class="bg-[#141414] border border-white/8 rounded-2xl p-7">
          <form (ngSubmit)="onSubmit()" class="space-y-4">
            @if (error()) {
              <div class="bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                <p class="text-red-400 text-sm">{{ error() }}</p>
              </div>
            }
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-1.5">Nom d'utilisateur</label>
              <input type="text" [(ngModel)]="nom" (ngModelChange)="onNomChange($event)" name="nom" required
                placeholder="Votre nom d'utilisateur"
                class="w-full bg-[#1a1a1a] border border-white/8 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-500 transition-colors text-sm"/>
              @if (usernameChecking()) {
                <p class="mt-1.5 text-xs text-gray-400">Vérification...</p>
              } @else if (nom.trim().length > 0 && usernameAvailable() === true) {
                <p class="mt-1.5 text-xs text-green-400">Disponible</p>
              } @else if (nom.trim().length > 0 && usernameAvailable() === false) {
                <p class="mt-1.5 text-xs text-red-400">Déjà pris</p>
              }
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
              <input type="email" [(ngModel)]="email" name="email" required placeholder="you@example.com"
                class="w-full bg-[#1a1a1a] border border-white/8 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-500 transition-colors text-sm"/>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-1.5">Mot de passe</label>
              <input type="password" [(ngModel)]="password" name="password" required minlength="6"
                placeholder="Au moins 6 caractères"
                class="w-full bg-[#1a1a1a] border border-white/8 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-500 transition-colors text-sm"/>
            </div>
            <button type="submit" [disabled]="loading() || usernameChecking() || usernameAvailable() === false"
              class="w-full bg-red-600 hover:bg-red-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition-colors text-sm mt-2">
              {{ loading() ? 'Création...' : 'Créer mon compte' }}
            </button>
          </form>
          <div class="mt-5 text-center">
            <p class="text-gray-500 text-sm">
              Déjà un compte ?
              <a routerLink="/auth/login" class="text-red-400 hover:text-red-300 font-medium ml-1">Se connecter</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  nom = '';
  email = '';
  password = '';
  loading = signal(false);
  error = signal('');
  usernameChecking = signal(false);
  usernameAvailable = signal<boolean | null>(null);
  private usernameCheckTimeout: ReturnType<typeof setTimeout> | null = null;

  onNomChange(value: string): void {
    this.error.set('');

    if (this.usernameCheckTimeout) {
      clearTimeout(this.usernameCheckTimeout);
    }

    const normalizedValue = value.trim();
    if (normalizedValue.length < 3) {
      this.usernameChecking.set(false);
      this.usernameAvailable.set(null);
      return;
    }

    this.usernameChecking.set(true);
    this.usernameCheckTimeout = setTimeout(() => {
      this.auth.checkUsernameAvailability(normalizedValue).subscribe({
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

  onSubmit(): void {
    if (this.usernameChecking() || this.usernameAvailable() === false) {
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.auth.register({ nom: this.nom, email: this.email, motDePasse: this.password }).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err) => {
        this.error.set(err.error?.message || 'L inscription a echoue');
        this.loading.set(false);
      }
    });
  }
}
