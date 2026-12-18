import { TestBed } from '@angular/core/testing';
import { CartStateService } from './cart.state';

describe('CartStateService', () => {
  let cart: CartStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    cart = TestBed.inject(CartStateService);
  });

  it('sums quantities and totals in cents', () => {
    cart.add(1); // 1,99 €
    cart.add(1);
    cart.add(10); // 1,15 €
    expect(cart.itemCount()).toBe(3);
    expect(cart.totalCents()).toBe(199 * 2 + 115);
  });

  it('drops a line when its quantity reaches zero', () => {
    cart.add(1);
    cart.decrement(1);
    cart.decrement(1);
    expect(cart.lines()).toEqual([]);
    expect(cart.quantities()).toEqual({});
  });
});
