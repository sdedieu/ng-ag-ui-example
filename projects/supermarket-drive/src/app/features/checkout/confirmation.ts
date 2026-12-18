import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderStateService } from './order.state';
import { Button } from '../../shared/ui/button/button';

@Component({
  selector: 'confirmation-page',
  template: `
    @if (orders.lastOrder(); as order) {
      <div class="mx-auto max-w-xl rounded-md bg-white p-8 text-center shadow-sm">
        <p class="text-6xl" aria-hidden="true">✅</p>
        <h1 class="my-4 text-3xl font-bold">Merci, votre commande est validée !</h1>
        <p class="mb-2">
          Commande n° <strong>{{ order.number }}</strong>
        </p>
        <p class="mb-2">
          À retirer le <strong>{{ order.day | date: 'EEEE d MMMM' }}</strong>, entre <strong>{{ order.slot }}</strong>
        </p>
        <p class="mb-6">{{ order.store }}</p>
        <p class="mb-6 text-xl">
          Total : <strong>{{ order.totalCents / 100 | currency }}</strong>
        </p>
        <a color="primary" routerLink="/rayons">Faire de nouvelles courses</a>
      </div>
    } @else {
      <p class="mb-4 text-stone-500">Aucune commande en cours.</p>
      <a color="primary" routerLink="/rayons">Parcourir les rayons</a>
    }
  `,
  imports: [CurrencyPipe, DatePipe, RouterLink, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmationPage {
  readonly orders = inject(OrderStateService);
}
