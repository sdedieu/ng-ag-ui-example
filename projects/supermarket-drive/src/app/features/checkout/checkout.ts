import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CartStateService } from '../cart/cart.state';
import { OrderStateService } from './order.state';
import { Button } from '../../shared/ui/button/button';

const stores = ['Cabas Drive Lyon Part-Dieu', 'Cabas Drive Villeurbanne', 'Cabas Drive Grenoble Centre'];
const slots = ['08:00 – 10:00', '10:00 – 12:00', '12:00 – 14:00', '14:00 – 16:00', '16:00 – 18:00', '18:00 – 20:00'];

@Component({
  selector: 'checkout-page',
  template: `
    <h1 class="mb-4 text-3xl font-bold">Retrait de ma commande</h1>

    @if (cart.lines().length === 0) {
      <p class="mb-4 text-stone-500">Votre panier est vide.</p>
      <a color="primary" routerLink="/rayons">Parcourir les rayons</a>
    } @else {
      <div class="flex flex-col gap-6 rounded-md bg-white p-6 shadow-sm">
        <label class="flex flex-col gap-1">
          <span class="font-semibold">Point de retrait</span>
          <select
            class="rounded-md border border-stone-300 p-2"
            [value]="store()"
            (change)="store.set($any($event.target).value)"
          >
            @for (s of stores; track s) {
              <option [value]="s">{{ s }}</option>
            }
          </select>
        </label>

        <fieldset>
          <legend class="mb-2 font-semibold">Jour</legend>
          <div class="flex flex-wrap gap-2">
            @for (d of days; track d.getTime(); let i = $index) {
              <button
                type="button"
                class="rounded-md border px-3 py-2"
                [class]="i === dayIndex() ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-stone-300'"
                [attr.aria-pressed]="i === dayIndex()"
                (click)="dayIndex.set(i)"
              >
                {{ d | date: 'EEEE d MMMM' }}
              </button>
            }
          </div>
        </fieldset>

        <fieldset>
          <legend class="mb-2 font-semibold">Créneau</legend>
          <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
            @for (s of slots; track s) {
              <button
                type="button"
                class="rounded-md border px-3 py-2"
                [class]="s === slot() ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-stone-300'"
                [attr.aria-pressed]="s === slot()"
                (click)="slot.set(s)"
              >
                {{ s }}
              </button>
            }
          </div>
        </fieldset>

        <div class="flex items-center justify-end gap-6 border-t border-stone-200 pt-4">
          <p class="text-xl">
            {{ cart.itemCount() }} article(s) · <strong>{{ cart.totalCents() / 100 | currency }}</strong>
          </p>
          <button color="primary" [disabled]="!slot()" (click)="confirm()">Valider ma commande</button>
        </div>
      </div>
    }
  `,
  imports: [CurrencyPipe, DatePipe, RouterLink, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckoutPage {
  readonly cart = inject(CartStateService);
  private readonly orders = inject(OrderStateService);
  private readonly router = inject(Router);

  readonly stores = stores;
  readonly slots = slots;
  // the next 3 days, starting tomorrow
  readonly days = [1, 2, 3].map((offset) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + offset);
    return d;
  });

  readonly store = signal(stores[0]);
  readonly dayIndex = signal(0);
  readonly slot = signal<string | null>(null);
  readonly day = computed(() => this.days[this.dayIndex()]);

  confirm(): void {
    const slot = this.slot();
    if (!slot) return;
    this.orders.place({
      store: this.store(),
      day: this.day(),
      slot,
      lines: this.cart.lines(),
      totalCents: this.cart.totalCents(),
    });
    this.cart.clear();
    this.router.navigateByUrl('/confirmation');
  }
}
