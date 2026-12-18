import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartStateService } from './cart.state';
import { QuantityStepper } from '../../shared/components/quantity-stepper';
import { Button } from '../../shared/ui/button/button';

@Component({
  selector: 'cart-page',
  template: `
    <h1 class="mb-4 text-3xl font-bold">Mon panier</h1>

    @if (cart.lines().length === 0) {
      <p class="mb-4 text-stone-500">Votre panier est vide.</p>
      <a color="primary" routerLink="/rayons">Parcourir les rayons</a>
    } @else {
      <ul class="divide-y divide-stone-200 rounded-md bg-white shadow-sm">
        @for (line of cart.lines(); track line.product.id) {
          <li class="flex flex-wrap items-center gap-4 p-4">
            <span class="text-4xl" aria-hidden="true">{{ line.product.emoji }}</span>
            <div class="grow">
              <p class="font-semibold">{{ line.product.name }}</p>
              <p class="text-sm text-stone-500">
                {{ line.product.unit }} · {{ line.product.priceCents / 100 | currency }} l’unité
              </p>
            </div>
            <quantity-stepper [product]="line.product" />
            <p class="w-24 text-right font-bold">{{ (line.product.priceCents * line.quantity) / 100 | currency }}</p>
            <button
              type="button"
              class="text-sm text-red-700 underline"
              [attr.aria-label]="'Supprimer ' + line.product.name + ' du panier'"
              (click)="cart.remove(line.product.id)"
            >
              Supprimer
            </button>
          </li>
        }
      </ul>

      <div class="mt-6 flex items-center justify-end gap-6">
        <p class="text-xl">
          Total : <strong>{{ cart.totalCents() / 100 | currency }}</strong>
        </p>
        <a color="primary" routerLink="/retrait">Choisir mon créneau</a>
      </div>
    }
  `,
  imports: [CurrencyPipe, RouterLink, QuantityStepper, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartPage {
  readonly cart = inject(CartStateService);
}
