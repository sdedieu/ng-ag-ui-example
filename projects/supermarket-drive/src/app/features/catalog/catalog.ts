import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { categories, Category, products } from './catalog.data';
import { QuantityStepper } from '../../shared/components/quantity-stepper';

@Component({
  selector: 'catalog-page',
  template: `
    <h1 class="mb-4 text-3xl font-bold">Nos rayons</h1>

    <label class="mb-4 block">
      <span class="sr-only">Rechercher un produit</span>
      <input
        type="search"
        placeholder="Rechercher un produit…"
        class="w-full rounded-md border border-stone-300 bg-white p-2"
        [value]="search()"
        (input)="search.set($any($event.target).value)"
      />
    </label>

    <div class="mb-6 flex flex-wrap gap-2" role="group" aria-label="Rayons">
      @for (c of categoryFilters; track c) {
        <button
          type="button"
          class="rounded-full border px-3 py-1 text-sm"
          [class]="c === category() ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-stone-300 bg-white'"
          [attr.aria-pressed]="c === category()"
          (click)="category.set(c)"
        >
          {{ c }}
        </button>
      }
    </div>

    <ul class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      @for (product of visibleProducts(); track product.id) {
        <li class="flex flex-col gap-2 rounded-md bg-white p-4 shadow-sm">
          <span class="text-center text-6xl" aria-hidden="true">{{ product.emoji }}</span>
          <h2 class="font-semibold">{{ product.name }}</h2>
          <p class="text-sm text-stone-500">{{ product.unit }}</p>
          <p class="mt-auto text-lg font-bold">{{ product.priceCents / 100 | currency }}</p>
          <quantity-stepper [product]="product" />
        </li>
      } @empty {
        <li class="col-span-full text-stone-500">Aucun produit ne correspond à votre recherche.</li>
      }
    </ul>
  `,
  imports: [CurrencyPipe, QuantityStepper],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogPage {
  readonly categoryFilters = ['Tous', ...categories] as const;
  readonly category = signal<Category | 'Tous'>('Tous');
  readonly search = signal('');

  readonly visibleProducts = computed(() => {
    const query = this.search().trim().toLocaleLowerCase('fr');
    return products.filter(
      (p) =>
        (this.category() === 'Tous' || p.category === this.category()) &&
        p.name.toLocaleLowerCase('fr').includes(query),
    );
  });
}
