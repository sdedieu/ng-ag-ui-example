import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CartStateService } from '../../features/cart/cart.state';

@Component({
  selector: 'nav-bar',
  template: `
    <nav class="bg-emerald-800 text-emerald-50" aria-label="Navigation principale">
      <div class="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
        <a routerLink="/rayons" class="text-xl font-extrabold tracking-tight">🧺 Cabas Drive</a>
        <a routerLink="/rayons" routerLinkActive="underline" class="hover:underline">Rayons</a>
        <a
          routerLink="/panier"
          routerLinkActive="bg-emerald-900"
          class="ml-auto rounded-md bg-emerald-700 px-3 py-2 font-semibold hover:bg-emerald-600"
        >
          Panier · {{ cart.itemCount() }} article{{ cart.itemCount() > 1 ? 's' : '' }} ·
          {{ cart.totalCents() / 100 | currency }}
        </a>
      </div>
    </nav>
  `,
  imports: [RouterLink, RouterLinkActive, CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavBar {
  readonly cart = inject(CartStateService);
}
