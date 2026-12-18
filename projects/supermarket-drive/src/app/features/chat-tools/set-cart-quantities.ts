import { inject } from '@angular/core';
import { CartStateService } from '../cart/cart.state';
import { products } from '../catalog/catalog.data';

const catalogue = products.map(({ id, name, category, priceCents, unit }) => ({
  id,
  name,
  category,
  price: `${(priceCents / 100).toFixed(2)} EUR`,
  unit,
}));

export const SET_CART_QUANTITIES_TOOL = {
  name: 'set_cart_quantities',
  description: `Set the quantity of one or more products in the user's grocery cart. A quantity of 0 removes the product.
Quantities are absolute, not increments: read the current cart from frontendState.cart before adding to an existing line.
Only use products from this catalogue; if the user asks for something that is not in it, say so and suggest the closest products.
Catalogue: ${JSON.stringify(catalogue)}`,
  parameters: {
    type: 'object',
    properties: {
      items: {
        type: 'array',
        minItems: 1,
        items: {
          type: 'object',
          properties: {
            productId: { type: 'integer', enum: products.map((p) => p.id) },
            quantity: { type: 'integer', minimum: 0, maximum: 99 },
          },
          required: ['productId', 'quantity'],
          additionalProperties: false,
        },
      },
    },
    required: ['items'],
    additionalProperties: false,
  },
  loadingMessage: 'Mise à jour du panier',
  action: (args: { items: { productId: number; quantity: number }[] }) => {
    const cart = inject(CartStateService);
    // validate the whole call before changing anything
    for (const { productId, quantity } of args.items) {
      if (!products.some((p) => p.id === productId)) throw new Error(`Unknown product id: ${productId}`);
      if (!Number.isInteger(quantity) || quantity < 0 || quantity > 99)
        throw new Error(`Invalid quantity: ${quantity}`);
    }
    args.items.forEach(({ productId, quantity }) => cart.setQuantity(productId, quantity));
    return { status: 'success', cart: cart.lines().map((l) => ({ productId: l.product.id, quantity: l.quantity })) };
  },
};
