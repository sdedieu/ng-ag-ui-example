import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { routes } from '../../../app.routes';

// Read from the router config so a new page is offered without editing this tool.
const PAGES = routes.filter((route) => route.path && !route.redirectTo).map((route) => `/${route.path}`);

export const ROUTER_NAVIGATE_TOOL = {
  name: 'router_navigate',
  description: 'Navigate to another page of the application. Only use when asked.',
  parameters: {
    type: 'object',
    properties: {
      route: {
        type: 'string',
        enum: PAGES,
        description: 'The page url. Use /dashboard by default.',
      },
    },
    required: ['route'],
  },
  loadingMessage: 'Performing router navigation',
  action: async (args: { route: string }) => {
    const router = inject(Router);
    if (!PAGES.includes(args.route)) throw new Error(`Unknown route: ${args.route}`);
    if (!(await router.navigateByUrl(args.route)) && !router.isActive(args.route, {
      paths: 'exact', queryParams: 'exact', fragment: 'exact', matrixParams: 'exact',
    })) {
      throw new Error('Navigation did not complete');
    }
    return { status: 'success' };
  },
};
