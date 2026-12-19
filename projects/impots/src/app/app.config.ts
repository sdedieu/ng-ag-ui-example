import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';

import { provideChat } from 'ag-ui-chat';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideChat({ apiUrl: 'http://localhost:3000' }),
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
  ],
};
