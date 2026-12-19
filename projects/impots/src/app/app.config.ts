import {
  ApplicationConfig,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';

import { localDateContext, provideChat, provideChatContext, provideChatTools } from 'ag-ui-chat';
import { routes } from './app.routes';
import { APP_TOOLS, declarationContext, shareDeclarationState } from './features/chat-tools';

export const appConfig: ApplicationConfig = {
  providers: [
    provideChat({ apiUrl: 'http://localhost:3000' }),
    provideChatTools(...APP_TOOLS),
    provideChatContext(localDateContext, declarationContext),
    provideAppInitializer(shareDeclarationState),
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
  ],
};
