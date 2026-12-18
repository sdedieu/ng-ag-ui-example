import { Injectable, signal } from '@angular/core';
import { CartLine } from '../cart/cart.state';

export interface Order {
  number: string;
  store: string;
  day: Date;
  slot: string;
  lines: CartLine[];
  totalCents: number;
}

@Injectable({ providedIn: 'root' })
export class OrderStateService {
  private readonly _lastOrder = signal<Order | null>(null);

  readonly lastOrder = this._lastOrder.asReadonly();

  // shortcut: order lives in memory only, send it to a backend when one exists
  place(order: Omit<Order, 'number'>): void {
    this._lastOrder.set({ ...order, number: `CD-${Date.now().toString().slice(-6)}` });
  }
}
