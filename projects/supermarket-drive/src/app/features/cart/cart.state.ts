import { computed, inject, Injectable, signal } from '@angular/core';
import { ChatStateService } from 'ag-ui-chat';
import { Product, products } from '../catalog/catalog.data';

export interface CartLine {
  product: Product;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CartStateService {
  // product id -> quantity
  private readonly _quantities = signal<Partial<Record<number, number>>>({});

  readonly quantities = this._quantities.asReadonly();

  readonly lines = computed<CartLine[]>(() =>
    products
      .filter((p) => this._quantities()[p.id])
      .map((product) => ({ product, quantity: this._quantities()[product.id]! })),
  );

  readonly itemCount = computed(() => this.lines().reduce((sum, line) => sum + line.quantity, 0));

  readonly totalCents = computed(() => this.lines().reduce((sum, l) => sum + l.product.priceCents * l.quantity, 0));

  constructor() {
    inject(ChatStateService, { optional: true })?.registerStateSource('cart', () =>
      this.lines().map(({ product, quantity }) => ({ productId: product.id, name: product.name, quantity })),
    );
  }

  add(productId: number): void {
    this.setQuantity(productId, (this._quantities()[productId] ?? 0) + 1);
  }

  decrement(productId: number): void {
    this.setQuantity(productId, (this._quantities()[productId] ?? 0) - 1);
  }

  remove(productId: number): void {
    this.setQuantity(productId, 0);
  }

  clear(): void {
    this._quantities.set({});
  }

  setQuantity(productId: number, quantity: number): void {
    this._quantities.update(({ [productId]: _, ...rest }) =>
      quantity > 0 ? { ...rest, [productId]: quantity } : rest,
    );
  }
}
