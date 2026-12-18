import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Button } from '../ui/button/button';
import { CartStateService } from '../../features/cart/cart.state';
import { Product } from '../../features/catalog/catalog.data';

@Component({
  selector: 'quantity-stepper',
  host: { class: 'flex items-center gap-2' },
  template: `
    @let quantity = cart.quantities()[product().id] ?? 0;
    @if (quantity === 0) {
      <button color="primary" class="w-full" (click)="cart.add(product().id)">Ajouter au panier</button>
    } @else {
      <button
        color="secondary"
        class="w-10"
        [attr.aria-label]="'Retirer un ' + product().name"
        (click)="cart.decrement(product().id)"
      >
        −
      </button>
      <span class="min-w-8 text-center font-semibold" aria-live="polite">{{ quantity }}</span>
      <button
        color="secondary"
        class="w-10"
        [attr.aria-label]="'Ajouter un ' + product().name"
        (click)="cart.add(product().id)"
      >
        +
      </button>
    }
  `,
  imports: [Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuantityStepper {
  readonly product = input.required<Product>();
  readonly cart = inject(CartStateService);
}
