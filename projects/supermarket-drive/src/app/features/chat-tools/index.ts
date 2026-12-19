import { ROUTER_NAVIGATE_TOOL } from './router-navigate';
import { SET_CART_QUANTITIES_TOOL } from './set-cart-quantities';

// Registered through provideChatTools() in app.config.ts.
export const APP_TOOLS = [ROUTER_NAVIGATE_TOOL, SET_CART_QUANTITIES_TOOL];
