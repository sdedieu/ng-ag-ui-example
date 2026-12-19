import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { ChatTool } from '../service/tool.service';

export interface NavigationToolOptions {
  // Business wording: which pages exist and when to go there.
  description: string;
  // Restrict the model to these urls when given.
  routes?: readonly string[];
  routeDescription?: string;
  name?: string;
  loadingMessage?: string;
}

// Generic router navigation; the consumer app describes its own pages.
export function navigationTool(options: NavigationToolOptions): ChatTool<{ route: string }> {
  return {
    name: options.name ?? 'router_navigate',
    description: options.description,
    parameters: {
      type: 'object',
      properties: {
        route: {
          type: 'string',
          ...(options.routes ? { enum: [...options.routes] } : {}),
          ...(options.routeDescription ? { description: options.routeDescription } : {}),
        },
      },
      required: ['route'],
      additionalProperties: false,
    },
    loadingMessage: options.loadingMessage,
    action: async ({ route }) => {
      const router = inject(Router);
      // Models drop or add the leading slash whatever the enum says: compare absolute urls.
      const url = absolute(route);
      if (options.routes && !options.routes.map(absolute).includes(url)) throw new Error(`Unknown route: ${route}`);
      if (!(await router.navigateByUrl(url)) && !router.isActive(url, {
        paths: 'exact', queryParams: 'exact', fragment: 'exact', matrixParams: 'exact',
      })) {
        throw new Error('Navigation did not complete');
      }
      return { status: 'success' };
    },
  };
}

function absolute(route: string): string {
  return route.startsWith('/') ? route : `/${route}`;
}
