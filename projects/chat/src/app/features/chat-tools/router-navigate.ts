import { navigationTool } from 'ag-ui-chat';
import { routes } from '../../app.routes';

export const ROUTER_NAVIGATE_TOOL = navigationTool({
  description: 'Navigate to another page of the application. Only use when asked.',
  // Read from the router config so a new page is offered without editing this tool.
  routes: routes.filter((route) => route.path && !route.redirectTo).map((route) => `/${route.path}`),
  routeDescription: 'The page url. Use /dashboard by default.',
  loadingMessage: 'Performing router navigation',
});
