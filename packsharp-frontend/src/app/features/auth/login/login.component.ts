import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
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
          <h1 class="text-2xl font-bold text-white mb-1">Bon retour</h1>
          <p class="text-gray-500 text-sm">Connectez-vous à votre compte</p>
        </div>

        <div class="bg-[#141414] border border-white/8 rounded-2xl p-7">
          <form (ngSubmit)="onSubmit()" class="space-y-4">
            @if (error()) {
              <div class="bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                <p class="text-red-400 text-sm">{{ error() }}</p>
              </div>
            }
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
              <input type="email" [(ngModel)]="email" name="email" required placeholder="you@example.com"
                class="w-full bg-[#1a1a1a] border border-white/8 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-500 transition-colors text-sm"/>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-1.5">Mot de passe</label>
              <input type="password" [(ngModel)]="password" name="password" required placeholder="••••••••"
                class="w-full bg-[#1a1a1a] border border-white/8 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-500 transition-colors text-sm"/>
            </div>
            <button type="submit" [disabled]="loading()"
              class="w-full bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-semibold py-3.5 rounded-xl transition-colors text-sm mt-2">
              {{ loading() ? 'Connexion...' : 'Se connecter' }}
            </button>
          </form>
          <div class="mt-5 text-center">
            <p class="text-gray-500 text-sm">
              Pas de compte ?
              <a routerLink="/auth/register" class="text-red-400 hover:text-red-300 font-medium ml-1">Créer un compte</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  loading = signal(false);
  error = signal('');

  onSubmit(): void {
    this.loading.set(true);
    this.error.set('');
    this.auth.login({ email: this.email, motDePasse: this.password }).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err) => {
        this.error.set(err.error?.message || 'Email ou mot de passe invalide');
        this.loading.set(false);
      }
    });
  }
}
