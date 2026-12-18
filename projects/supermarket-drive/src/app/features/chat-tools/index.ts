import { inject } from '@angular/core';
import { ToolService } from 'ag-ui-chat';
import { ROUTER_NAVIGATE_TOOL } from './router-navigate';
import { SET_CART_QUANTITIES_TOOL } from './set-cart-quantities';

export function registerAppTools(): void {
  const tools = inject(ToolService);
  tools.register(ROUTER_NAVIGATE_TOOL);
  tools.register(SET_CART_QUANTITIES_TOOL);
}
