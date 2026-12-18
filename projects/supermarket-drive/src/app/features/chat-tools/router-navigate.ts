import { inject } from '@angular/core';
import { Router } from '@angular/router';

export const ROUTER_NAVIGATE_TOOL = {
  name: 'router_navigate',
  description:
    'Navigate to a page of the grocery drive app: "rayons" (product catalogue), "panier" (cart) or "retrait" (choose pickup store, day and time slot, then confirm the order). Only use when asked or when needed to show the result of an action.',
  parameters: {
    type: 'object',
    properties: {
      route: { type: 'string', enum: ['rayons', 'panier', 'retrait'] },
    },
    required: ['route'],
    additionalProperties: false,
  },
  loadingMessage: 'Navigation en cours',
  action: async (args: { route: string }) => {
    if (!(await inject(Router).navigateByUrl(args.route))) throw new Error('Navigation did not complete');
    return { status: 'success' };
  },
};
