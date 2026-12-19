import { EnvironmentProviders, inject, makeEnvironmentProviders, provideAppInitializer } from '@angular/core';
import { provideMarkdown } from 'ngx-markdown';
import { io } from 'socket.io-client';
import { ApiService } from './service/api.service';
import { CHAT_SOCKET } from './service/chat-socket';
import { ChatContext, ChatContextService } from './service/context.service';
import { ChatStateService } from './service/chat-state.service';
import { ChatTool, ToolService } from './service/tool.service';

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
    ChatContextService,
  ]);
}

// A tool, or a factory run in an injection context when it needs app services to build its description.
export type ChatToolSource = ChatTool<any> | (() => ChatTool<any>);

// Registers the consumer app's frontend tools at startup.
export function provideChatTools(...tools: ChatToolSource[]): EnvironmentProviders {
  return provideAppInitializer(() => {
    const service = inject(ToolService);
    tools.forEach((tool) => service.register(typeof tool === 'function' ? tool() : tool));
  });
}

// Registers the consumer app's context entries, sent as RunAgentInput.context on every run.
export function provideChatContext(...contexts: (ChatContext | (() => ChatContext))[]): EnvironmentProviders {
  return provideAppInitializer(() => {
    const service = inject(ChatContextService);
    contexts.forEach((context) => service.register(typeof context === 'function' ? context() : context));
  });
}
