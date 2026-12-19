import { navigationTool } from 'ag-ui-chat';

export const ROUTER_NAVIGATE_TOOL = navigationTool({
  description:
    'Navigate to a page of the grocery drive app: "rayons" (product catalogue), "panier" (cart) or "retrait" (choose pickup store, day and time slot, then confirm the order). Only use when asked or when needed to show the result of an action.',
  routes: ['rayons', 'panier', 'retrait'],
  loadingMessage: 'Navigation en cours',
});
