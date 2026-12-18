import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { provideMarkdown } from 'ngx-markdown';
import { io } from 'socket.io-client';
import { ApiService } from './service/api.service';
import { CHAT_SOCKET } from './service/chat-socket';
import { ChatStateService } from './service/chat-state.service';
import { ToolService } from './service/tool.service';

export interface ChatConfig {
  // URL of the AG-UI socket.io backend.
  apiUrl: string;
}

export function provideChat({ apiUrl }: ChatConfig): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideMarkdown(),
    { provide: CHAT_SOCKET, useFactory: () => io(apiUrl) },
    ApiService,
    ToolService,
    ChatStateService,
  ]);
}
