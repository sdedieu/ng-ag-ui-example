import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import {
  ApplicationConfig,
  DEFAULT_CURRENCY_CODE,
  LOCALE_ID,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';

import { provideChat } from 'ag-ui-chat';
import { routes } from './app.routes';
import { registerAppTools } from './features/chat-tools';

registerLocaleData(localeFr);

export const appConfig: ApplicationConfig = {
  providers: [
    // shortcut: hard-coded local backend URL (projects/chat-backend), move to an environment file when deploying
    provideChat({ apiUrl: 'http://localhost:3000' }),
    provideAppInitializer(registerAppTools),
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    { provide: LOCALE_ID, useValue: 'fr-FR' },
    { provide: DEFAULT_CURRENCY_CODE, useValue: 'EUR' },
  ],
};
