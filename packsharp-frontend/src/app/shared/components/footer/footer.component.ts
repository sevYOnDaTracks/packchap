import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterModule],
  template: `
    <footer class="bg-[#0d0d0d] border-t border-white/5">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          <div class="col-span-2">
            <div class="flex items-center gap-2 mb-4">
              <div class="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
                <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
                </svg>
              </div>
              <span class="text-base font-extrabold text-white tracking-tight">Pack<span class="text-red-500">Sharp</span></span>
            </div>
            <p class="text-gray-500 text-sm max-w-xs leading-relaxed">La marketplace pour les sample packs premium, presets VST et outils de production musicale.</p>
          </div>
          <div>
            <h4 class="text-white font-semibold text-xs uppercase tracking-widest mb-4">Catalogue</h4>
            <ul class="space-y-2.5">
              <li><a routerLink="/products" class="text-gray-500 hover:text-gray-300 text-sm transition-colors">Tous les produits</a></li>
              <li><a routerLink="/products" [queryParams]="{category: 'SAMPLE_PACK'}" class="text-gray-500 hover:text-gray-300 text-sm transition-colors">Sample Packs</a></li>
              <li><a routerLink="/products" [queryParams]="{category: 'VST_PRESET'}" class="text-gray-500 hover:text-gray-300 text-sm transition-colors">Presets VST</a></li>
            </ul>
          </div>
          <div>
            <h4 class="text-white font-semibold text-xs uppercase tracking-widest mb-4">Compte</h4>
            <ul class="space-y-2.5">
              <li><a routerLink="/auth/login" class="text-gray-500 hover:text-gray-300 text-sm transition-colors">Connexion</a></li>
              <li><a routerLink="/auth/register" class="text-gray-500 hover:text-gray-300 text-sm transition-colors">Inscription</a></li>
              <li><a routerLink="/cart" class="text-gray-500 hover:text-gray-300 text-sm transition-colors">Panier</a></li>
              <li><a routerLink="/dashboard" class="text-gray-500 hover:text-gray-300 text-sm transition-colors">Mes commandes</a></li>
            </ul>
          </div>
        </div>
        <div class="border-t border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p class="text-gray-600 text-xs">&copy; 2026 PackSharp. Tous droits réservés.</p>
          <div class="flex items-center gap-4">
            <a routerLink="/auth/register" class="text-xs text-gray-500 hover:text-gray-300 transition-colors">Vendre sur PackSharp</a>
            <span class="text-gray-700">·</span>
            <a routerLink="/products" class="text-xs text-gray-500 hover:text-gray-300 transition-colors">Explorer</a>
          </div>
        </div>
      </div>
    </footer>
  `
})
export class FooterComponent {}
